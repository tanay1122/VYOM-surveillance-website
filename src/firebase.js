import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyB8mnj8PJPfiB5ug1dH7z2Sk_ovmEoooZA",
  authDomain: "vyom-bot-8dd12.firebaseapp.com",
  databaseURL: "https://vyom-bot-8dd12-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "vyom-bot-8dd12",
  storageBucket: "vyom-bot-8dd12.firebasestorage.app",
  messagingSenderId: "249253763575",
  appId: "1:249253763575:web:59aa412aaa1ac4e1c1b6f2",
  measurementId: "G-KWRMTFKECT"
};

const app = initializeApp(firebaseConfig);

export const db = getDatabase(app);
