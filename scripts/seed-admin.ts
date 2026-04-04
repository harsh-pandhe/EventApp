/**
 * Seed Script — Run once to create the admin user in Firestore.
 * Usage: npx ts-node scripts/seed-admin.ts
 * Or just manually add this document in the Firebase Console:
 *   Collection: users → Document: admin
 *   Fields: { password: "admin123", role: "admin", dept: "all" }
 */

import { initializeApp } from "firebase/app";
import { doc, getFirestore, setDoc } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyAJ_TwJoCnWzJLJa6cbnXbtEM-ofwxapdk",
    authDomain: "project-morpheus-7666e.firebaseapp.com",
    projectId: "project-morpheus-7666e",
    storageBucket: "project-morpheus-7666e.firebasestorage.app",
    messagingSenderId: "865471722620",
    appId: "1:865471722620:web:c1e417ca62fffe8ed285f9",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function seedAdmin() {
    try {
        await setDoc(doc(db, "users", "admin"), {
            password: "admin123",
            role: "admin",
            dept: "all",
        });
        console.log("✅ Admin user created! Username: admin, Password: admin123");
        process.exit(0);
    } catch (error) {
        console.error("❌ Error seeding admin:", error);
        process.exit(1);
    }
}

seedAdmin();
