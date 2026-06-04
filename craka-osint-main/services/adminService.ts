import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  increment,
  setDoc,
  updateDoc,
  query,
  getDoc,
} from "firebase/firestore";
import { db } from "./firebase";
import { OSINT_MODULES, OsintModule } from "./osint";

export interface FirestoreModule extends OsintModule {
  enabled: boolean;
  updatedAt?: string;
}

export async function seedModulesIfEmpty(): Promise<void> {
  const snap = await getDocs(collection(db, "modules"));
  if (!snap.empty) return;
  await Promise.all(
    OSINT_MODULES.map((m) =>
      setDoc(doc(db, "modules", m.id), {
        ...m,
        enabled: true,
        updatedAt: new Date().toISOString(),
      })
    )
  );
}

export async function getAllModules(): Promise<FirestoreModule[]> {
  const snap = await getDocs(collection(db, "modules"));
  return snap.docs.map((d) => d.data() as FirestoreModule);
}

export async function updateModule(id: string, data: Partial<FirestoreModule>): Promise<void> {
  await updateDoc(doc(db, "modules", id), {
    ...data,
    updatedAt: new Date().toISOString(),
  });
}

export async function addModule(module: Omit<FirestoreModule, "updatedAt">): Promise<void> {
  await setDoc(doc(db, "modules", module.id), {
    ...module,
    enabled: true,
    updatedAt: new Date().toISOString(),
  });
}

export async function deleteModule(id: string): Promise<void> {
  await deleteDoc(doc(db, "modules", id));
}

export async function getAllUsers(): Promise<any[]> {
  const snap = await getDocs(collection(db, "users"));
  return snap.docs.map((d) => ({ uid: d.id, ...d.data() }));
}

export async function getUserCredits(uid: string): Promise<number> {
  const snap = await getDoc(doc(db, "users", uid));
  return snap.exists() ? (snap.data().credits ?? 0) : 0;
}

export async function grantCreditsToUser(uid: string, amount: number): Promise<void> {
  await updateDoc(doc(db, "users", uid), { credits: increment(amount) });
}

export async function deleteUser(uid: string): Promise<void> {
  const q = query(collection(db, "users", uid, "history"));
  const snap = await getDocs(q);
  await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)));
  await deleteDoc(doc(db, "users", uid));
}
