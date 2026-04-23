import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDK5H7teUf4VxAbMP2Tl2RbQBe_thwH5U0",
  authDomain: "women-e253b.firebaseapp.com",
  projectId: "women-e253b",
  storageBucket: "women-e253b.firebasestorage.app",
  messagingSenderId: "673139227948",
  appId: "1:673139227948:android:1824f5bd4ae732f12b4089"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
