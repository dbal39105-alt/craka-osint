import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  getDoc,
  updateDoc,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { db } from "@/services/firebase";
import { useAuth } from "./AuthContext";

export interface HistoryEntry {
  id: string;
  moduleId: string;
  moduleLabel: string;
  query: string;
  result: unknown;
  timestamp: string;
  success: boolean;
  creditsUsed: number;
}

interface HistoryContextType {
  history: HistoryEntry[];
  addEntry: (entry: Omit<HistoryEntry, "id" | "timestamp">) => Promise<string>;
  clearHistory: () => Promise<void>;
  savedIds: string[];
  toggleSaved: (entryId: string) => Promise<void>;
  savedResults: HistoryEntry[];
}

const HistoryContext = createContext<HistoryContextType | undefined>(undefined);

export function HistoryProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);

  useEffect(() => {
    if (user?.uid) {
      loadHistory(user.uid);
      loadSaved(user.uid);
    } else {
      setHistory([]);
      setSavedIds([]);
    }
  }, [user?.uid]);

  async function loadHistory(uid: string) {
    try {
      const q = query(
        collection(db, "users", uid, "history"),
        orderBy("timestamp", "desc"),
        limit(100)
      );
      const snap = await getDocs(q);
      const entries = snap.docs.map((d) => ({ id: d.id, ...d.data() } as HistoryEntry));
      setHistory(entries);
    } catch {
      setHistory([]);
    }
  }

  async function loadSaved(uid: string) {
    try {
      const ref = doc(db, "users", uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setSavedIds(snap.data().savedIds ?? []);
      }
    } catch {
      setSavedIds([]);
    }
  }

  const addEntry = useCallback(async (entry: Omit<HistoryEntry, "id" | "timestamp">): Promise<string> => {
    if (!user?.uid) return "";
    const newEntry = {
      ...entry,
      timestamp: new Date().toISOString(),
    };
    try {
      const ref = await addDoc(
        collection(db, "users", user.uid, "history"),
        newEntry
      );
      const withId = { ...newEntry, id: ref.id };
      setHistory((prev) => [withId, ...prev].slice(0, 100));
      return ref.id;
    } catch {
      return "";
    }
  }, [user?.uid]);

  const clearHistory = useCallback(async () => {
    if (!user?.uid) return;
    try {
      const q = query(collection(db, "users", user.uid, "history"));
      const snap = await getDocs(q);
      await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
      setHistory([]);
    } catch {}
  }, [user?.uid]);

  const toggleSaved = useCallback(async (entryId: string) => {
    if (!user?.uid) return;
    const ref = doc(db, "users", user.uid);
    const isAlreadySaved = savedIds.includes(entryId);
    try {
      await updateDoc(ref, {
        savedIds: isAlreadySaved ? arrayRemove(entryId) : arrayUnion(entryId),
      });
      setSavedIds((prev) =>
        isAlreadySaved ? prev.filter((id) => id !== entryId) : [...prev, entryId]
      );
    } catch {}
  }, [user?.uid, savedIds]);

  const savedResults = history.filter((h) => savedIds.includes(h.id));

  return (
    <HistoryContext.Provider value={{ history, addEntry, clearHistory, savedIds, toggleSaved, savedResults }}>
      {children}
    </HistoryContext.Provider>
  );
}

export function useHistory() {
  const ctx = useContext(HistoryContext);
  if (!ctx) throw new Error("useHistory must be used within HistoryProvider");
  return ctx;
}
