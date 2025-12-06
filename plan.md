# Smart Agri – plan.md

## 1. Project overview

**Description:**  
The Smart Agri app is a React Native mobile application designed to display real-time agricultural sensor data (Nitrogen, Phosphorus, Potassium, Humidity, pH) received from a drone-mounted ESP32 system via Firebase Realtime Database. The app functions as a dashboard for a single farmer user, highlighting critical values in RED if they exceed defined safety thresholds.

**Technology Stack:**
- **Framework:** React Native (via Expo)
- **Language:** JavaScript (ES6+)
- **Backend:** Firebase Realtime Database
- **Navigation:** React Navigation
- **Auth:** None (Open access)

## 2. Step-by-step project creation

Run the following commands in your terminal to initialize the project using the blank JavaScript template.

```bash
# Navigate to your desired workspace folder
cd Desktop

# Initialize new Expo project (JavaScript only)
npx create-expo-app SmartAgri --template blank

# Navigate into the project directory
cd SmartAgri

# Create project directory structure
mkdir -p src/firebase src/services src/screens src/navigation
```

**Directory Structure Overview:**
- `src/firebase/` - Firebase configuration
- `src/services/` - Data fetching logic
- `src/screens/` - UI Components (Dashboard)
- `src/navigation/` - Navigation configuration

## 3. Dependency installation

Install the required packages for Navigation and Firebase.

```bash
# Install React Navigation and dependencies
npm install @react-navigation/native @react-navigation/native-stack

# Install dependencies required by Expo for navigation
npx expo install react-native-screens react-native-safe-area-context

# Install Firebase SDK
npm install firebase
```

## 4. Firebase setup

> **STOP & ASK:** You must now ask the user for their Firebase Web Configuration keys.

**Instructions for User:**
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Create a new project or select an existing one.
3. In "Project Settings", scroll to "Your apps" and select the Web icon (`</>`) to register an app.
4. Copy the `firebaseConfig` object provided.

Create a file named `src/firebase/config.js` and paste the following code. **Replace the placeholder strings with the real keys provided by the user.**

### src/firebase/config.js
```javascript
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

// REPLACE THESE VALUES WITH YOUR REAL FIREBASE KEYS
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Realtime Database
const database = getDatabase(app);

export { database };
```

## 5. Data access service

Create a service to handle real-time data subscription.

### src/services/farmService.js
```javascript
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
```

## 6. Main UI screen

This screen displays the sensor values and handles the threshold logic.

### src/screens/DashboardScreen.js
```javascript
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { subscribeToFarmData } from '../services/farmService';

// THRESHOLD CONSTANTS
const NITROGEN_HIGH = 80;
const PHOSPHORUS_HIGH = 50;
const POTASSIUM_HIGH = 60;
const HUMIDITY_HIGH = 80;
const PH_HIGH = 7.5;

const DashboardScreen = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Subscribe to real-time updates
    const unsubscribe = subscribeToFarmData(
      (newData) => {
        setData(newData);
        setLoading(false);
      },
      (err) => {
        setError(err);
        setLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  // Helper to determine color based on threshold
  const getValueColor = (value, threshold) => {
    if (value === undefined || value === null) return 'black';
    return value > threshold ? 'red' : 'black';
  };

  // Helper to format timestamp
  const formatTime = (ts) => {
    if (!ts) return '';
    return new Date(ts).toLocaleTimeString();
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Connecting to Farm...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>Error connecting to database.</Text>
      </View>
    );
  }

  if (!data) {
    return (
      <View style={styles.centerContainer}>
        <Text>No sensor data available.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>Smart Agri</Text>
      <Text style={styles.subHeader}>Live Sensor Readings</Text>
      
      <View style={styles.card}>
        <Text style={styles.label}>Nitrogen (N)</Text>
        <Text style={[styles.value, { color: getValueColor(data.nitrogen, NITROGEN_HIGH) }]}>
          {data.nitrogen}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Phosphorus (P)</Text>
        <Text style={[styles.value, { color: getValueColor(data.phosphorus, PHOSPHORUS_HIGH) }]}>
          {data.phosphorus}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Potassium (K)</Text>
        <Text style={[styles.value, { color: getValueColor(data.potassium, POTASSIUM_HIGH) }]}>
          {data.potassium}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Humidity (%)</Text>
        <Text style={[styles.value, { color: getValueColor(data.humidity, HUMIDITY_HIGH) }]}>
          {data.humidity}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>pH Level</Text>
        <Text style={[styles.value, { color: getValueColor(data.ph, PH_HIGH) }]}>
          {data.ph}
        </Text>
      </View>

      <Text style={styles.timestamp}>Last Updated: {formatTime(data.timestamp)}</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingBottom: 40,
    backgroundColor: '#f5f5f5',
    flexGrow: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    color: 'red',
    fontSize: 18,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333',
    marginTop: 20,
  },
  subHeader: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
  },
  card: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    marginBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2, // Android shadow
    shadowColor: '#000', // iOS shadow
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  label: {
    fontSize: 20,
    fontWeight: '500',
    color: '#333',
  },
  value: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  timestamp: {
    textAlign: 'center',
    marginTop: 20,
    color: '#888',
    fontStyle: 'italic',
  },
});

export default DashboardScreen;
```

## 7. Navigation setup

Set up the React Navigation stack to show the Dashboard.

### src/navigation/AppNavigator.js
```javascript
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import DashboardScreen from '../screens/DashboardScreen';

const Stack = createNativeStackNavigator();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen 
          name="Dashboard" 
          component={DashboardScreen} 
          options={{ title: 'Farm Status' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
```

## 8. App entry

Wire everything together in the main entry file.

### App.js
```javascript
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <AppNavigator />
    </SafeAreaProvider>
  );
}
```

## 9. Running the app on a real phone

1.  **Install Expo Go:**
    - Download "Expo Go" from the Google Play Store (Android) or App Store (iOS) on your physical device.

2.  **Start the Development Server:**
    Run the following command in your terminal:
    ```bash
    npx expo start
    ```

3.  **Scan QR Code:**
    - The terminal will display a QR code.
    - Open the Expo Go app on your phone.
    - **Android:** Tap "Scan QR Code".
    - **iOS:** Open the standard Camera app and scan the QR code.

The app will bundle and load on your phone.

## 10. Building APK

To generate a standalone Android APK file for distribution/demo:

1.  **Install EAS CLI:**
    ```bash
    npm install -g eas-cli
    ```

2.  **Login to Expo:**
    ```bash
    eas login
    ```

3.  **Configure Build:**
    ```bash
    eas build:configure
    ```
    - Select `Android` as the platform.

4.  **Edit `eas.json`:**
    Ensure `eas.json` has a `preview` or `production` profile configured for APK generation (buildType: "apk").
    
    Example `eas.json` snippet:
    ```json
    {
      "build": {
        "preview": {
          "android": {
            "buildType": "apk"
          }
        },
        "production": {}
      }
    }
    ```

5.  **Run Build Command:**
    ```bash
    eas build -p android --profile preview
    ```

6.  **Install APK:**
    - Once the build is complete, EAS will provide a download link.
    - Download the `.apk` file to your phone.
    - Tap to install (you may need to allow installation from unknown sources).

## 11. Demo instructions

**How to Simulate Live Data:**

1.  Keep the app open on your phone.
2.  Open the [Firebase Console](https://console.firebase.google.com/) in your computer browser.
3.  Navigate to **Realtime Database** > **Data**.
4.  Expand the node `/farm/latestReading`.
5.  Manually edit the values to trigger the RED alert thresholds:
    - Change `nitrogen` to `85` (Above 80) -> App should turn it RED immediately.
    - Change `humidity` to `85` (Above 80) -> App should turn it RED immediately.
    - Change `ph` to `6.0` (Below 7.5) -> App should stay BLACK.
6.  The app updates instantly without refreshing.

## 12. LLM behavior rules

**Instructions for the Coding Assistant:**
- **Follow Section 2 strictly:** Use the provided commands to create the project.
- **Copy-Paste Code:** When creating files, you must copy the provided code blocks EXACTLY as written.
- **Do NOT improvise:** Do not add authentication, login screens, or TypeScript.
- **Ask for Keys:** When you reach **Section 4**, you MUST pause and ask the user to provide their Firebase configuration object before proceeding to create `src/firebase/config.js`.
- **Verify:** Ensure all file paths match the directory structure defined in the plan.
