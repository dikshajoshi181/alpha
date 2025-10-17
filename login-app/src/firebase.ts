import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyArSRjrujhJbmUUYx6Ytx17oU0R97UsnZQ",
    authDomain: "algographi-ka.firebaseapp.com",
    projectId: "algographi-ka",
    storageBucket: "algographi-ka.firebasestorage.app",
    messagingSenderId: "513423083501",
    appId: "1:513423083501:web:4c88b93fc6f9df024b49e4",
    measurementId: "G-SGB4B60PLM"
  };

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);

// Initialize Google Auth Provider
export const googleProvider = new GoogleAuthProvider();

// Initialize Cloud Firestore and get a reference to the service
export const db = getFirestore(app);

export default app;
