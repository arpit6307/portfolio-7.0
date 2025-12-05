import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Replace with your actual configuration from Firebase Console
// For security in a real project, use environment variables (.env)
const firebaseConfig = {
  apiKey: "AIzaSyAaZo1-tcvHC8_g8vDPfambUyWXcCihdHM",
  authDomain: "fuelxpress1-9fd26.firebaseapp.com",
  projectId: "fuelxpress1-9fd26",
  storageBucket: "fuelxpress1-9fd26.firebasestorage.app",
  messagingSenderId: "453670693325",
  appId: "1:453670693325:web:76cc03c24e5ad9429a3c84"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const auth = getAuth(app);       // For Admin Login/Authentication
export const db = getFirestore(app);   // For Storing Content (Bio, Skills, Projects)
export const storage = getStorage(app); // For Storing Images/Files

console.log("Firebase initialized successfully.");

// आपको इन exports को अपने कॉम्पोनेंट्स में इस्तेमाल करना होगा