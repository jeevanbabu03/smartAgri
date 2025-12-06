import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
    apiKey: "AIzaSyCEdCbW0Cqq45sOKo4suLm4sE_pooA4is0",
    authDomain: "smart-agriculture-5b397.firebaseapp.com",
    databaseURL: "https://smart-agriculture-5b397-default-rtdb.firebaseio.com",
    projectId: "smart-agriculture-5b397",
    storageBucket: "smart-agriculture-5b397.firebasestorage.app",
    messagingSenderId: "341685890236",
    appId: "1:341685890236:web:8b241dd73931395b6af4b9",
    measurementId: "G-DVMDR1ZHM5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Realtime Database
const database = getDatabase(app);

export { database };
