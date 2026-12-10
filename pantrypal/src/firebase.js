import { initializeApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "firebase/app-check";
import { getAuth } from "firebase/auth";
import { initializeFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCLU7djHCpXkUEOBonhpMk0JK66Jh7SLB0",
  authDomain: "pantrypal-22931.firebaseapp.com",
  projectId: "pantrypal-22931",
  storageBucket: "pantrypal-22931.firebasestorage.app",
  messagingSenderId: "1006942185514",
  appId: "1:1006942185514:web:1cc132a51f49d65953bb53",
};

export const app = initializeApp(firebaseConfig);

if (import.meta.env.DEV) {
  self.FIREBASE_APPCHECK_DEBUG_TOKEN = import.meta.env.VITE_APPCHECK_DEBUG_TOKEN || true;
}

initializeAppCheck(app, {
  provider: new ReCaptchaEnterpriseProvider("6LcFuBsuAAAAAEdCluSPCxXnM0Qu8ExbGfRagW0H"),
  isTokenAutoRefreshEnabled: true,
});

export const auth = getAuth(app);
export const db = initializeFirestore(app, { ignoreUndefinedProperties: true });