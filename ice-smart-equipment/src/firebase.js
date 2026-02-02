import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// ----------------------------------------------------------------------------------
// 🔴 จุดที่ต้องแก้ไข: ลบของเก่าออก แล้ววาง Config ของคุณลงไปแทนที่ทั้งก้อนนี้เลยครับ
// ----------------------------------------------------------------------------------
const firebaseConfig = {
  apiKey: "AIzaSyA5rV3tq7rxZlUWmuqYPdcpJipYFGwLtaQ",
  authDomain: "ice-smart-equipment.firebaseapp.com",
  projectId: "ice-smart-equipment",
  storageBucket: "ice-smart-equipment.firebasestorage.app",
  messagingSenderId: "436062645571",
  appId: "1:436062645571:web:b8361a54fbe557db3013f6"
};
// ----------------------------------------------------------------------------------

// Initialize Firebase
let app;
try {
  app = initializeApp(firebaseConfig);
} catch (error) {
  if (!/already exists/.test(error.message)) {
    console.error('Firebase config error:', error);
  }
}

export const auth = getAuth(app);
export const db = getFirestore(app);