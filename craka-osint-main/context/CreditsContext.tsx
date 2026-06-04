import {
  doc,
  getDoc,
  increment,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { db } from "@/services/firebase";
import { useAuth } from "./AuthContext";

interface CreditsContextType {
  credits: number;
  deductCredits: (amount: number) => Promise<boolean>;
  addCredits: (amount: number) => Promise<void>;
  refundCredits: (amount: number) => Promise<void>;
  isLoading: boolean;
}

const CreditsContext = createContext<CreditsContextType | undefined>(undefined);

export function CreditsProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [credits, setCredits] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user?.uid) {
      loadCredits(user.uid);
    } else {
      setCredits(0);
      setIsLoading(false);
    }
  }, [user?.uid]);

  async function loadCredits(uid: string) {
    setIsLoading(true);
    try {
      const ref = doc(db, "users", uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        const balance = data.credits ?? 100;
        setCredits(balance);
        if (data.credits === undefined) {
          await updateDoc(ref, { credits: 100 });
        }
      } else {
        await setDoc(ref, { credits: 100 }, { merge: true });
        setCredits(100);
      }
    } catch {
      setCredits(0);
    } finally {
      setIsLoading(false);
    }
  }

  const deductCredits = useCallback(async (amount: number): Promise<boolean> => {
    if (!user?.uid) return false;
    if (user.role === "admin") return true;
    if (credits < amount) return false;
    try {
      await updateDoc(doc(db, "users", user.uid), {
        credits: increment(-amount),
      });
      setCredits((c) => c - amount);
      return true;
    } catch {
      return false;
    }
  }, [user, credits]);

  const addCredits = useCallback(async (amount: number) => {
    if (!user?.uid) return;
    await updateDoc(doc(db, "users", user.uid), {
      credits: increment(amount),
    });
    setCredits((c) => c + amount);
  }, [user]);

  const refundCredits = useCallback(async (amount: number) => {
    await addCredits(amount);
  }, [addCredits]);

  return (
    <CreditsContext.Provider value={{ credits, deductCredits, addCredits, refundCredits, isLoading }}>
      {children}
    </CreditsContext.Provider>
  );
}

export function useCredits() {
  const ctx = useContext(CreditsContext);
  if (!ctx) throw new Error("useCredits must be used within CreditsProvider");
  return ctx;
}
