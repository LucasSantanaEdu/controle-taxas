import { collection, addDoc, getDocs, deleteDoc, doc, query, where } from "firebase/firestore";
import { db } from "./firebase";
import type { WorkSession, Payment } from "../types";

const SESSIONS_COLLECTION = "work_sessions";
const PAYMENTS_COLLECTION = "payments";

// --- TURNOS (SESSIONS) ---

export const addSession = async (session: Omit<WorkSession, "id">) => {
  const docRef = await addDoc(collection(db, SESSIONS_COLLECTION), session);
  return docRef.id;
};

export const getSessions = async (): Promise<WorkSession[]> => {
  const q = query(collection(db, SESSIONS_COLLECTION));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WorkSession));
};

export const deleteSession = async (id: string) => {
  const docRef = doc(db, SESSIONS_COLLECTION, id);
  await deleteDoc(docRef);
};

export const cleanOldRecords = async () => {
  const limitDate = new Date();
  limitDate.setDate(limitDate.getDate() - 100);
  
  const q = query(collection(db, SESSIONS_COLLECTION), where("entryDate", "<", limitDate.toISOString()));
  const snapshot = await getDocs(q);
  
  const deletePromises = snapshot.docs.map(document => deleteDoc(doc(db, SESSIONS_COLLECTION, document.id)));
  await Promise.all(deletePromises);
};

// --- PAGAMENTOS (PAYMENTS) ---

export const addPayment = async (payment: Omit<Payment, "id">) => {
  const docRef = await addDoc(collection(db, PAYMENTS_COLLECTION), payment);
  return docRef.id;
};

export const getPayments = async (): Promise<Payment[]> => {
  const q = query(collection(db, PAYMENTS_COLLECTION));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Payment));
};

export const deletePayment = async (id: string) => {
  const docRef = doc(db, PAYMENTS_COLLECTION, id);
  await deleteDoc(docRef);
};