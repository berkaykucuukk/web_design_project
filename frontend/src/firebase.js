// Firebase setup for login and register
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDwXQS3ejfHGkw7Hw9CteD-rqGvc7zFrag",
  authDomain: "leather-atelier-3f07d.firebaseapp.com",
  projectId: "leather-atelier-3f07d",
  storageBucket: "leather-atelier-3f07d.firebasestorage.app",
  messagingSenderId: "466745234737",
  appId: "1:466745234737:web:44acf3ec96b10e72098c10",
  measurementId: "G-XQ4F74409J"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);