import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User as FirebaseUser,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { auth, db } from "@/services/firebase";

export interface User {
  uid: string;
  username: string;
  email: string;
  role: "user" | "admin";
  createdAt: string;
}

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isAdmin: boolean;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ADMIN_EMAILS = ["admin@craka.io"];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        await loadUserProfile(fbUser);
      } else {
        setUser(null);
        setIsLoading(false);
      }
    });
    return unsub;
  }, []);

  async function loadUserProfile(fbUser: FirebaseUser) {
    try {
      const ref = doc(db, "users", fbUser.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setUser(snap.data() as User);
      } else {
        const isAdmin = ADMIN_EMAILS.includes(fbUser.email ?? "");
        const profile: User = {
          uid: fbUser.uid,
          username: fbUser.displayName ?? fbUser.email?.split("@")[0] ?? "Operator",
          email: fbUser.email ?? "",
          role: isAdmin ? "admin" : "user",
          createdAt: new Date().toISOString(),
        };
        await setDoc(ref, profile);
        setUser(profile);
      }
    } catch (e) {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }

  const refreshUser = useCallback(async () => {
    if (firebaseUser) await loadUserProfile(firebaseUser);
  }, [firebaseUser]);

  const login = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  }, []);

  const register = useCallback(async (username: string, email: string, password: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    const isAdmin = ADMIN_EMAILS.includes(email);
    const profile: User = {
      uid: cred.user.uid,
      username,
      email,
      role: isAdmin ? "admin" : "user",
      createdAt: new Date().toISOString(),
    };
    await setDoc(doc(db, "users", cred.user.uid), {
      ...profile,
      credits: 100,
      createdAt: serverTimestamp(),
    });
    setUser(profile);
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setUser(null);
    setFirebaseUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        isLoading,
        login,
        register,
        logout,
        isAdmin: user?.role === "admin",
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
