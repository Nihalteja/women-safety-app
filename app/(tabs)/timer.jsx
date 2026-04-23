import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Alert, Modal } from 'react-native';
import React, { useState, useEffect, useRef } from 'react';
import { Colors } from '@/constants/theme';
import { IconSymbol } from '@/components/ui/icon-symbol';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';
import { auth, db } from '../../firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';

export default function SafetyTimer() {
  const [totalHours, setTotalHours] = useState('1');
  const [intervalMins, setIntervalMins] = useState('15');
  const [secretCode, setSecretCode] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [checkInTime, setCheckInTime] = useState(0);
  const [showVerifyModal, setShowVerifyModal] = useState(false);
  const [inputCode, setInputCode] = useState('');
  const [verifyTimeLeft, setVerifyTimeLeft] = useState(60);

  const mainTimer = useRef(null);
  const checkInTimer = useRef(null);
  const verifyTimer = useRef(null);

  const startSafetySession = () => {
    if (!secretCode || secretCode.length !== 4) {
      Alert.alert("Error", "Please set a 4-digit secret code first.");
      return;
    }
    const totalSecs = parseInt(totalHours) * 3600;
    const intervalSecs = parseInt(intervalMins) * 60;

    setTimeLeft(totalSecs);
    setCheckInTime(intervalSecs);
    setIsRunning(true);
    Alert.alert("Session Started", `Safety check-in active every ${intervalMins} minutes.`);
  };

  const triggerEmergency = async () => {
    setIsRunning(false);
    clearInterval(mainTimer.current);
    clearInterval(checkInTimer.current);
    clearInterval(verifyTimer.current);
    setShowVerifyModal(false);

    try {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;

      let location = await Location.getCurrentPositionAsync({});
      const mapLink = `https://www.google.com/maps/search/?api=1&query=${location.coords.latitude},${location.coords.longitude}`;

      const user = auth.currentUser;
      if (!user) return;

      const docSnap = await getDoc(doc(db, "users", user.uid));
      const contacts = docSnap.data()?.emergencyContacts || [];
      const phoneNumbers = contacts.map(c => c.phone);

      if (phoneNumbers.length > 0) {
        await SMS.sendSMSAsync(phoneNumbers, `TIMER EXPIRED! I failed to check in. My location: ${mapLink}`);
      }
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    if (isRunning) {
      mainTimer.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            triggerEmergency();
            return 0;
          }
          return prev - 1;
        });

        setCheckInTime(prev => {
          if (prev <= 1) {
            setShowVerifyModal(true);
            setVerifyTimeLeft(60);
            return parseInt(intervalMins) * 60;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(mainTimer.current);
  }, [isRunning]);

  useEffect(() => {
    if (showVerifyModal) {
      verifyTimer.current = setInterval(() => {
        setVerifyTimeLeft(prev => {
          if (prev <= 1) {
            triggerEmergency();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(verifyTimer.current);
  }, [showVerifyModal]);

  const handleVerify = () => {
    if (inputCode === secretCode) {
      setShowVerifyModal(false);
      setInputCode('');
      clearInterval(verifyTimer.current);
      Alert.alert("Verified", "Safe check-in complete.");
    } else {
      // User entered the wrong code - trigger emergency immediately
      Alert.alert("Security Breach", "Incorrect code entered. Triggering SOS...");
      triggerEmergency();
    }
  };

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h > 0 ? h + ':' : ''}${m < 10 ? '0' + m : m}:${s < 10 ? '0' + s : s}`;
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Safety Timer</Text>
      <Text style={styles.subtitle}>Set a check-in interval for your journey.</Text>

      {!isRunning ? (
        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Total Trip Duration (Hours)</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={totalHours} onChangeText={setTotalHours} />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Check-in Interval (Minutes)</Text>
            <TextInput style={styles.input} keyboardType="numeric" value={intervalMins} onChangeText={setIntervalMins} />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>4-Digit Secret Code</Text>
            <TextInput style={styles.input} keyboardType="numeric" maxLength={4} secureTextEntry value={secretCode} onChangeText={setSecretCode} />
          </View>
          <TouchableOpacity style={styles.startBtn} onPress={startSafetySession}>
            <Text style={styles.startBtnText}>Start Safety Session</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.activeContainer}>
          <View style={styles.timerCircle}>
            <Text style={styles.timeTitle}>Next Check-in</Text>
            <Text style={styles.timeLarge}>{formatTime(checkInTime)}</Text>
          </View>
          <Text style={styles.totalTime}>Total trip time left: {formatTime(timeLeft)}</Text>
          <TouchableOpacity style={styles.stopBtn} onPress={() => setIsRunning(false)}>
            <Text style={styles.stopBtnText}>Cancel Session</Text>
          </TouchableOpacity>
        </View>
      )}

      <Modal visible={showVerifyModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Check-in Required!</Text>
            <Text style={styles.modalSubtitle}>Enter your secret code within {verifyTimeLeft} seconds.</Text>
            <TextInput 
              style={styles.modalInput} 
              keyboardType="numeric" 
              maxLength={4} 
              secureTextEntry 
              value={inputCode} 
              onChangeText={setInputCode}
              autoFocus
            />
            <TouchableOpacity style={styles.verifyBtn} onPress={handleVerify}>
              <Text style={styles.verifyBtnText}>Verify Security Code</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 30, paddingTop: 60, paddingBottom: 120 },
  title: { fontSize: 32, fontWeight: '900', color: '#1A202C' },
  subtitle: { fontSize: 16, color: '#718096', marginTop: 8, marginBottom: 40 },
  form: { backgroundColor: '#F7FAFC', padding: 25, borderRadius: 30 },
  inputGroup: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '700', color: '#4A5568', marginBottom: 10 },
  input: { backgroundColor: '#fff', height: 55, borderRadius: 15, paddingHorizontal: 20, borderWidth: 1, borderColor: '#E2E8F0', fontSize: 18 },
  startBtn: { backgroundColor: Colors.light.mainColor, height: 60, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  startBtnText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  activeContainer: { alignItems: 'center', marginTop: 20 },
  timerCircle: { width: 250, height: 250, borderRadius: 125, borderWidth: 10, borderColor: Colors.light.mainColor, justifyContent: 'center', alignItems: 'center', marginBottom: 30 },
  timeTitle: { fontSize: 16, color: '#718096', fontWeight: '600' },
  timeLarge: { fontSize: 48, fontWeight: '900', color: Colors.light.mainColor },
  totalTime: { fontSize: 18, color: '#4A5568', marginBottom: 40 },
  stopBtn: { padding: 20 },
  stopBtnText: { color: '#E53E3E', fontSize: 16, fontWeight: '700', textDecorationLine: 'underline' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 30 },
  modalContent: { backgroundColor: '#fff', borderRadius: 30, padding: 30, alignItems: 'center' },
  modalTitle: { fontSize: 24, fontWeight: '900', color: '#1A202C' },
  modalSubtitle: { fontSize: 14, color: '#E53E3E', textAlign: 'center', marginVertical: 15, fontWeight: '600' },
  modalInput: { width: '100%', height: 60, backgroundColor: '#F7FAFC', borderRadius: 15, textAlign: 'center', fontSize: 32, fontWeight: 'bold', marginBottom: 20 },
  verifyBtn: { backgroundColor: '#3182CE', width: '100%', height: 55, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  verifyBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
