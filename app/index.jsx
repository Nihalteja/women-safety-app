import { StyleSheet, Text, View, Image, TouchableOpacity } from 'react-native'
import React from 'react'
import { Colors } from '@/constants/theme'
import logo from '@/assets/images/women_logo.jpeg'
import { router } from 'expo-router'

const LandingPage = () => {
  return (
    <View style={styles.container}>
      <View style={styles.logoWrapper}>
        <Image source={logo} style={styles.logo} />
      </View>
      <Text style={styles.title}>Safety360</Text>
      <Text style={styles.subtitle}>Your safety, our priority</Text>
      
      <TouchableOpacity style={styles.button} onPress={() => router.push('/login')}>
        <Text style={styles.buttonText}>Get Started</Text>
      </TouchableOpacity>
    </View>
  )
}

export default LandingPage

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.light.mainColor, // Branding Pink
    padding: 20,
  },
  logoWrapper: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: '#fff',
    padding: 10,
    elevation: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  logo: {
    width: '100%',
    height: '100%',
    borderRadius: 90,
  },
  title: {
    fontSize: 36,
    fontWeight: '900',
    color: '#fff',
    marginTop: 30,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 10,
    marginBottom: 50,
  },
  button: {
    width: '70%',
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  buttonText: {
    color: Colors.light.mainColor,
    fontSize: 20,
    fontWeight: '800',
  }
})
