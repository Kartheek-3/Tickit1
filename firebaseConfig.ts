import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// This config is populated from index.html
const firebaseConfig = (window as any).process.env.firebaseConfig;

// Initialize Firebase
// Fix: Export the 'app' instance to be used in other modules like Firebase Messaging.
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Initialize Storage and increase the upload retry time to 5 minutes (300000ms)
// This helps prevent timeouts on slower network connections.
const storageInstance = getStorage(app);
storageInstance.maxUploadRetryTime = 300000;
export const storage = storageInstance;