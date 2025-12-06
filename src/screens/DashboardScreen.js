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
