
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { getStorage } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyDMVUApodedpS7GNS8F2a73ZiGtRGmT4iQ",
  authDomain: "website-membership-f844a.firebaseapp.com",
  projectId: "website-membership-f844a",
  storageBucket: "website-membership-f844a.firebasestorage.app",
  messagingSenderId: "415704973089",
  appId: "1:415704973089:web:0250b07ed9bb7749814860",
  measurementId: "G-EGBEDG7JZ0"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
