import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Animated } from 'react-native'
import React, { useEffect, useRef } from 'react'
import { Link, router } from 'expo-router'
import { Colors } from '@/constants/theme'
import { Image } from 'expo-image'
import logo from '@/assets/images/women_logo.jpeg'
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig';

const Register = () => {
    const [email, setEmail] = React.useState('');
    const [phone, setPhone] = React.useState('');
    const [password, setPassword] = React.useState('');
    const fadeAnim = useRef(new Animated.Value(0)).current;

    const handleRegister = async () => {
        if (!email || !phone || !password) {
            alert("Please fill in all fields");
            return;
        }

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Save user info to Firestore
            await setDoc(doc(db, "users", user.uid), {
                email,
                phone,
                createdAt: new Date().toISOString()
            });

            // Go to OTP verification
            router.push({
                pathname: '/otp',
                params: { phone }
            });
        } catch (error) {
            alert("Registration Error: " + error.message);
        }
    };

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
        }).start();
    }, []);

    return (
        <ScrollView contentContainerStyle={styles.scrollContainer} bounces={false}>
            <View style={styles.container}>
                <Animated.View style={[styles.headerContainer, { opacity: fadeAnim }]}>
                    <View style={styles.logoWrapper}>
                        <Image source={logo} style={styles.logo} contentFit="cover" />
                    </View>
                    <Text style={styles.title}>Create Account</Text>
                    <Text style={styles.subtitle}>Join the Safety360 community</Text>
                </Animated.View>

                <View style={styles.card}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Email Address</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="name@example.com"
                            placeholderTextColor="#A0A0A0"
                            autoCapitalize="none"
                            keyboardType="email-address"
                            value={email}
                            onChangeText={setEmail}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Phone Number</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="+1 234 567 890"
                            placeholderTextColor="#A0A0A0"
                            keyboardType="phone-pad"
                            value={phone}
                            onChangeText={setPhone}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Min. 8 characters"
                            placeholderTextColor="#A0A0A0"
                            secureTextEntry
                            value={password}
                            onChangeText={setPassword}
                        />
                    </View>

                    <TouchableOpacity
                        style={styles.registerButton}
                        onPress={handleRegister}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.registerButtonText}>Create Account</Text>
                    </TouchableOpacity>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>Already have an account? </Text>
                        <Link href="/login" asChild>
                            <TouchableOpacity>
                                <Text style={styles.loginLink}>Sign In</Text>
                            </TouchableOpacity>
                        </Link>
                    </View>
                </View>
            </View>
        </ScrollView>
    )
}

export default Register

const styles = StyleSheet.create({
    scrollContainer: {
        flexGrow: 1,
    },
    container: {
        flex: 1,
        backgroundColor: Colors.light.mainColor, // Branding Pink
        alignItems: 'center',
        paddingVertical: 50,
        paddingHorizontal: 20,
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: 30,
    },
    logoWrapper: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#fff',
        padding: 5,
        elevation: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.3,
        shadowRadius: 10,
    },
    logo: {
        width: '100%',
        height: '100%',
        borderRadius: 35,
    },
    title: {
        fontSize: 26,
        fontWeight: '900',
        color: '#fff',
        marginTop: 15,
        letterSpacing: 1,
    },
    subtitle: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.8)',
        marginTop: 5,
    },
    card: {
        width: '100%',
        backgroundColor: '#fff',
        borderRadius: 35,
        padding: 25,
        elevation: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
    },
    inputGroup: {
        marginBottom: 18,
    },
    label: {
        fontSize: 14,
        fontWeight: '700',
        color: '#333',
        marginBottom: 8,
        marginLeft: 5,
    },
    input: {
        width: '100%',
        height: 52,
        backgroundColor: '#F8F9FA',
        borderRadius: 15,
        paddingHorizontal: 18,
        fontSize: 16,
        color: '#111',
        borderWidth: 1,
        borderColor: '#EDEFF2',
    },
    registerButton: {
        backgroundColor: Colors.light.mainColor,
        height: 58,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        shadowColor: Colors.light.mainColor,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 5,
    },
    registerButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 20,
    },
    footerText: {
        color: '#718096',
        fontSize: 14,
    },
    loginLink: {
        color: Colors.light.mainColor,
        fontSize: 14,
        fontWeight: '700',
    },
})