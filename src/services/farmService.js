import { ref, onValue, off } from "firebase/database";
import { database } from "../firebase/config";

const FARM_DATA_PATH = "/farm/latestReading";

/**
 * Subscribe to the farm data stream.
 * @param {function} onDataUpdate - Callback when data is received
 * @param {function} onError - Callback when an error occurs
 * @returns {function} - Unsubscribe function
 */
export const subscribeToFarmData = (onDataUpdate, onError) => {
    const dataRef = ref(database, FARM_DATA_PATH);

    const listener = onValue(
        dataRef,
        (snapshot) => {
            const data = snapshot.val();
            if (data) {
                onDataUpdate(data);
            } else {
                // Handle case where path exists but data is null
                onDataUpdate(null);
            }
        },
        (error) => {
            console.error("Firebase Read Error:", error);
            if (onError) onError(error);
        }
    );

    // Return a function to unsubscribe
    return () => off(dataRef, "value", listener);
};
