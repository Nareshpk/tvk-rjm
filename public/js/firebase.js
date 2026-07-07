import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

import {
    getStorage
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-storage.js";

const firebaseConfig = {
  apiKey: "AIzaSyB5LwcGF8AodUIptOZ5elC2uD0oosfEy0c",
  authDomain: "tvk-rjm.firebaseapp.com",
  projectId: "tvk-rjm",
  storageBucket: "tvk-rjm.firebasestorage.app",
  messagingSenderId: "42957499815",
  appId: "1:42957499815:web:68b6fbefc11a2f1ec7da82",
  measurementId: "G-EGD6TJEM53"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const storage = getStorage(app);