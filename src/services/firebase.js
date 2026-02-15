/**
 * Firebase Backend Service
 */

import { initializeApp } from "firebase/app";
import { getDatabase, ref, set, push, onValue, remove, update } from "firebase/database";

// TODO: Replace with your specific Firebase configuration
const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Initialize Firebase
let app;
let db;

try {
    app = initializeApp(firebaseConfig);
    db = getDatabase(app);
    console.log("✅ Firebase initialized successfully");
} catch (error) {
    console.error("❌ Firebase initialization failed:", error.message);
}

export { db };

// Helper functions
export const addIncident = (incidentData) => {
    const closureRef = ref(db, 'closures/' + Date.now());
    return set(closureRef, {
        ...incidentData,
        active: true,
        timestamp: Date.now()
    });
};

export const deleteIncident = (incidentId) => {
    const incidentRef = ref(db, `closures/${incidentId}`);
    return remove(incidentRef);
};

export const updateIncident = (incidentId, newData) => {
    const incidentRef = ref(db, `closures/${incidentId}`);
    return update(incidentRef, newData);
};

export const subscribeToIncidents = (callback) => {
    const incidentsRef = ref(db, 'closures');
    return onValue(incidentsRef, (snapshot) => {
        const data = snapshot.val();
        const loadedIncidents = [];
        if (data) {
            for (const key in data) {
                if (data[key].active) {
                    loadedIncidents.push({
                        id: key,
                        ...data[key]
                    });
                }
            }
        }
        callback(loadedIncidents);
    });
};

// Bus Stop Functions
export const addBusStop = (busStopData) => {
    const busStopRef = ref(db, 'busstops/' + Date.now());
    return set(busStopRef, {
        ...busStopData,
        timestamp: Date.now()
    });
};

export const deleteBusStop = (busStopId) => {
    const busStopRef = ref(db, `busstops/${busStopId}`);
    return remove(busStopRef);
};

export const subscribeToBusStops = (callback) => {
    const busStopsRef = ref(db, 'busstops');
    return onValue(busStopsRef, (snapshot) => {
        const data = snapshot.val();
        const loadedBusStops = [];
        if (data) {
            for (const key in data) {
                loadedBusStops.push({
                    id: key,
                    ...data[key]
                });
            }
        }
        callback(loadedBusStops);
    });
};

