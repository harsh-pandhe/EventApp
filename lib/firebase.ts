import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAJ_TwJoCnWzJLJa6cbnXbtEM-ofwxapdk",
  authDomain: "project-morpheus-7666e.firebaseapp.com",
  projectId: "project-morpheus-7666e",
  storageBucket: "project-morpheus-7666e.firebasestorage.app",
  messagingSenderId: "865471722620",
  appId: "1:865471722620:web:c1e417ca62fffe8ed285f9",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
