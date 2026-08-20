// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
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

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
