import { StyleSheet, Text, View, TouchableOpacity, Alert, Animated } from 'react-native';
import React, { useState, useRef, useEffect } from 'react';
import { Colors } from '@/constants/theme';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import { auth, db } from '../../firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function SosScreen() {
  const [loading, setLoading] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setCurrentUser(user);
    });

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    return unsubscribe;
  }, []);

  const triggerSOS = async () => {
    if (!currentUser) {
      Alert.alert("Error", "Please log in first");
      return;
    }

    setLoading(true);
    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert("Permission Denied", "We need location access to send your GPS coordinates.");
        setLoading(false);
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;
      const mapLink = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

      const docRef = doc(db, "users", currentUser.uid);
      const docSnap = await getDoc(docRef);
      const contacts = docSnap.data()?.emergencyContacts || [];

      if (contacts.length === 0) {
        Alert.alert("No Contacts", "Please add emergency contacts in your Profile page first.");
        setLoading(false);
        return;
      }

      const phoneNumbers = contacts.map(c => c.phone);
      const isAvailable = await SMS.isAvailableAsync();
      
      if (isAvailable) {
        await SMS.sendSMSAsync(
          phoneNumbers,
          `EMERGENCY ALERT! I need help. My current location is: ${mapLink}`
        );
      } else {
        Alert.alert("Error", "SMS is not available on this device.");
      }

    } catch (error) {
      Alert.alert("Error", error.message);
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Emergency Help</Text>
        <Text style={styles.subtitle}>Tap the button below to alert your emergency contacts immediately.</Text>
      </View>

      <TouchableOpacity 
        activeOpacity={0.8} 
        onPress={triggerSOS} 
        disabled={loading}
      >
        <Animated.View style={[styles.sosButton, { transform: [{ scale: pulseAnim }] }]}>
          <View style={styles.innerCircle}>
            <Text style={styles.sosText}>{loading ? "..." : "SOS"}</Text>
          </View>
        </Animated.View>
      </TouchableOpacity>

      <View style={styles.instructionBox}>
        <IconSymbol name="info.circle.fill" size={20} color="#fff" />
        <Text style={styles.instructionText}>
          Your current GPS location will be shared via SMS with your registered contacts.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  header: {
    alignItems: 'center',
    marginBottom: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#1A202C',
  },
  subtitle: {
    fontSize: 16,
    color: '#718096',
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
  },
  sosButton: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(255, 57, 120, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerCircle: {
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: Colors.light.mainColor,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 20,
    shadowColor: Colors.light.mainColor,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  sosText: {
    color: '#fff',
    fontSize: 60,
    fontWeight: '900',
    letterSpacing: 2,
  },
  instructionBox: {
    marginTop: 60,
    flexDirection: 'row',
    backgroundColor: '#2D3748',
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    gap: 15,
  },
  instructionText: {
    color: '#fff',
    fontSize: 14,
    flex: 1,
    lineHeight: 20,
  },
});
