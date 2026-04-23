import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, Animated } from 'react-native'
import React, { useEffect, useRef } from 'react'
import { Link, router } from 'expo-router'
import { Colors } from '@/constants/theme'
import { Image } from 'expo-image'
import logo from '@/assets/images/women_logo.jpeg'
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebaseConfig';

const Login = () => {
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const fadeAnim = useRef(new Animated.Value(0)).current;

    const handleLogin = async () => {
        try {
            await signInWithEmailAndPassword(auth, email, password);
            // Observer in _layout.tsx handles navigation
        } catch (error) {
            alert("Login Error: " + error.message);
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
                    <Text style={styles.title}>Safety360</Text>
                    <Text style={styles.subtitle}>Welcome Back</Text>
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
                        <Text style={styles.label}>Password</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Min. 8 characters"
                            placeholderTextColor="#A0A0A0"
                            secureTextEntry
                            value={password}
                            onChangeText={setPassword}
                        />
                        <TouchableOpacity>
                            <Text style={styles.forgotPass}>Forgot Password?</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={styles.loginButton}
                        onPress={handleLogin}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.loginButtonText}>Sign In</Text>
                    </TouchableOpacity>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>New to Safety360? </Text>
                        <Link href="/register" asChild>
                            <TouchableOpacity>
                                <Text style={styles.registerLink}>Create Account</Text>
                            </TouchableOpacity>
                        </Link>
                    </View>
                </View>
            </View>
        </ScrollView>
    )
}

export default Login

const styles = StyleSheet.create({
    scrollContainer: {
        flexGrow: 1,
    },
    container: {
        flex: 1,
        backgroundColor: Colors.light.mainColor, // Branding Pink
        alignItems: 'center',
        paddingVertical: 60,
        paddingHorizontal: 20,
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logoWrapper: {
        width: 100,
        height: 100,
        borderRadius: 50,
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
        borderRadius: 45,
    },
    title: {
        fontSize: 28,
        fontWeight: '900',
        color: '#fff',
        marginTop: 15,
        letterSpacing: 1,
    },
    subtitle: {
        fontSize: 16,
        color: 'rgba(255, 255, 255, 0.8)',
        marginTop: 5,
    },
    card: {
        width: '100%',
        backgroundColor: '#fff',
        borderRadius: 35,
        padding: 30,
        elevation: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
    },
    inputGroup: {
        marginBottom: 20,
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
        height: 55,
        backgroundColor: '#F8F9FA',
        borderRadius: 15,
        paddingHorizontal: 20,
        fontSize: 16,
        color: '#111',
        borderWidth: 1,
        borderColor: '#EDEFF2',
    },
    forgotPass: {
        alignSelf: 'flex-end',
        marginTop: 8,
        color: Colors.light.mainColor,
        fontSize: 13,
        fontWeight: '600',
    },
    loginButton: {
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
    loginButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '800',
        letterSpacing: 0.5,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 25,
    },
    footerText: {
        color: '#718096',
        fontSize: 14,
    },
    registerLink: {
        color: Colors.light.mainColor,
        fontSize: 14,
        fontWeight: '700',
    },
})