import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBREJobFXpZchbl98fHFiuhQncno3D1ZGA",
  authDomain: "craka-osint-461d5.firebaseapp.com",
  projectId: "craka-osint-461d5",
  storageBucket: "craka-osint-461d5.firebasestorage.app",
  messagingSenderId: "649645022813",
  appId: "1:649645022813:web:bfcccfeceffa47185bf7b4",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
