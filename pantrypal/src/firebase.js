// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCLU7djHCpXkUEOBonhpMk0JK66Jh7SLB0",
  authDomain: "pantrypal-22931.firebaseapp.com",
  projectId: "pantrypal-22931",
  storageBucket: "pantrypal-22931.firebasestorage.app",
  messagingSenderId: "1006942185514",
  appId: "1:1006942185514:web:1cc132a51f49d65953bb53"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);