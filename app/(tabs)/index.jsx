import { StyleSheet, Text, View, TouchableOpacity, ScrollView, TextInput, Alert } from 'react-native';
import React, { useState, useEffect } from 'react';
import { Colors } from '@/constants/theme';
import { auth, db } from '../../firebaseConfig';
import { signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function HomeScreen() {
  const [contacts, setContacts] = useState([]);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        setCurrentUser(user);
        fetchContacts(user.uid);
      } else {
        setCurrentUser(null);
      }
    });
    return unsubscribe;
  }, []);

  const fetchContacts = async (uid) => {
    const docRef = doc(db, "users", uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists() && docSnap.data().emergencyContacts) {
      setContacts(docSnap.data().emergencyContacts);
    }
  };

  const handleAddContact = async () => {
    if (!newName || !newPhone) {
      Alert.alert("Error", "Please enter both name and phone number");
      return;
    }
    const newContact = { name: newName, phone: newPhone, id: Date.now().toString() };
    
    try {
      if (!currentUser) throw new Error("User not logged in");
      const userRef = doc(db, "users", currentUser.uid);
      await setDoc(userRef, {
        emergencyContacts: arrayUnion(newContact)
      }, { merge: true });
      setContacts([...contacts, newContact]);
      setNewName('');
      setNewPhone('');
      Alert.alert("Success", "Contact added!");
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const removeContact = async (contact) => {
    try {
      if (!currentUser) throw new Error("User not logged in");
      const userRef = doc(db, "users", currentUser.uid);
      await setDoc(userRef, {
        emergencyContacts: arrayRemove(contact)
      }, { merge: true });
      setContacts(contacts.filter(c => c.id !== contact.id));
    } catch (error) {
      Alert.alert("Error", error.message);
    }
  };

  const handleLogout = () => {
    console.log("Logging out...");
    signOut(auth)
      .then(() => Alert.alert("Logged Out", "You have been successfully logged out."))
      .catch(err => Alert.alert("Error", err.message));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.profileIcon}>
          <IconSymbol name="person.fill" size={40} color="#fff" />
        </View>
        <Text style={styles.emailText}>{currentUser?.email}</Text>
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Emergency Contacts</Text>
        
        <View style={styles.addForm}>
          <TextInput 
            style={styles.input} 
            placeholder="Contact Name" 
            value={newName} 
            onChangeText={setNewName}
          />
          <TextInput 
            style={styles.input} 
            placeholder="Phone Number" 
            value={newPhone} 
            onChangeText={setNewPhone}
            keyboardType="phone-pad"
          />
          <TouchableOpacity style={styles.addBtn} onPress={handleAddContact}>
            <Text style={styles.addBtnText}>Add Contact</Text>
          </TouchableOpacity>
        </View>

        {contacts.map((contact) => (
          <View key={contact.id} style={styles.contactCard}>
            <View>
              <Text style={styles.contactName}>{contact.name}</Text>
              <Text style={styles.contactPhone}>{contact.phone}</Text>
            </View>
            <TouchableOpacity onPress={() => removeContact(contact)}>
              <IconSymbol name="trash.fill" size={24} color="#E53E3E" />
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 25,
    paddingTop: 60,
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  profileIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.light.mainColor,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  emailText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 10,
  },
  logoutBtn: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: Colors.light.mainColor,
  },
  logoutText: {
    color: Colors.light.mainColor,
    fontWeight: '700',
  },
  section: {
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A202C',
    marginBottom: 20,
  },
  addForm: {
    backgroundColor: '#F7FAFC',
    padding: 20,
    borderRadius: 25,
    marginBottom: 25,
  },
  input: {
    backgroundColor: '#fff',
    height: 50,
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  addBtn: {
    backgroundColor: Colors.light.mainColor,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 5,
  },
  addBtnText: {
    color: '#fff',
    fontWeight: '700',
  },
  contactCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F1F1F1',
    marginBottom: 10,
  },
  contactName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2D3748',
  },
  contactPhone: {
    fontSize: 14,
    color: '#718096',
    marginTop: 2,
  },
});