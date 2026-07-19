import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyA1Tb5_FotiacWdvypPpvY1m7pcBHlt4Xo",
  authDomain: "smart-pr-f6dc5.firebaseapp.com",
  projectId: "smart-pr-f6dc5",
  storageBucket: "smart-pr-f6dc5.firebasestorage.app",
  messagingSenderId: "494357835339",
  appId: "1:494357835339:web:0f41096d8ad39189aa67ce",
  measurementId: "G-K0M6YT9JRN"
};

// Initialize Firebase only if it hasn't been initialized already
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// Setup Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"
});

export { signInWithPopup, signInWithRedirect, getRedirectResult, signOut };
