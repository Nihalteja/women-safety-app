import { StyleSheet, Text, View, TextInput, TouchableOpacity, Animated } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { router, useLocalSearchParams } from 'expo-router'
import { Colors } from '@/constants/theme'
import { Image } from 'expo-image'
import logo from '@/assets/images/women_logo.jpeg'

const OTPVerification = () => {
    const { phone } = useLocalSearchParams();
    const [otp, setOtp] = useState(['', '', '', '']);
    const [timer, setTimer] = useState(30);
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const inputs = useRef([]);

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
        }).start();

        const interval = setInterval(() => {
            setTimer((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);

        return () => clearInterval(interval);
    }, []);

    const handleOtpChange = (value, index) => {
        const newOtp = [...otp];
        newOtp[index] = value;
        setOtp(newOtp);

        // Auto focus next input
        if (value && index < 3) {
            inputs.current[index + 1].focus();
        }
    };

    const handleVerify = () => {
        const code = otp.join('');
        if (code.length === 4) {
            alert("OTP Verified Successfully!");
            router.replace('/(tabs)');
        } else {
            alert("Please enter the full 4-digit code");
        }
    };

    return (
        <View style={styles.container}>
            <Animated.View style={[styles.headerContainer, { opacity: fadeAnim }]}>
                <View style={styles.logoWrapper}>
                    <Image source={logo} style={styles.logo} contentFit="cover" />
                </View>
                <Text style={styles.title}>Verify Phone</Text>
                <Text style={styles.subtitle}>Code sent to {phone || "your number"}</Text>
            </Animated.View>

            <View style={styles.card}>
                <View style={styles.otpContainer}>
                    {[0, 1, 2, 3].map((index) => (
                        <TextInput
                            key={index}
                            ref={(ref) => (inputs.current[index] = ref)}
                            style={styles.otpInput}
                            maxLength={1}
                            keyboardType="number-pad"
                            value={otp[index]}
                            onChangeText={(value) => handleOtpChange(value, index)}
                        />
                    ))}
                </View>

                <TouchableOpacity 
                    style={styles.verifyButton} 
                    onPress={handleVerify}
                    activeOpacity={0.8}
                >
                    <Text style={styles.verifyButtonText}>Verify & Continue</Text>
                </TouchableOpacity>

                <View style={styles.footer}>
                    {timer > 0 ? (
                        <Text style={styles.timerText}>Resend code in {timer}s</Text>
                    ) : (
                        <TouchableOpacity>
                            <Text style={styles.resendText}>Resend Code</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </View>
    )
}

export default OTPVerification

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.light.mainColor,
        alignItems: 'center',
        paddingVertical: 80,
        paddingHorizontal: 20,
    },
    headerContainer: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logoWrapper: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#fff',
        padding: 5,
        elevation: 10,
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
    },
    subtitle: {
        fontSize: 14,
        color: 'rgba(255, 255, 255, 0.8)',
        marginTop: 5,
        textAlign: 'center',
    },
    card: {
        width: '100%',
        backgroundColor: '#fff',
        borderRadius: 35,
        padding: 30,
        elevation: 15,
    },
    otpContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 30,
    },
    otpInput: {
        width: 60,
        height: 60,
        backgroundColor: '#F8F9FA',
        borderRadius: 15,
        borderWidth: 2,
        borderColor: '#EDEFF2',
        textAlign: 'center',
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.light.mainColor,
    },
    verifyButton: {
        backgroundColor: Colors.light.mainColor,
        height: 58,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: Colors.light.mainColor,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 5,
    },
    verifyButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '800',
    },
    footer: {
        alignItems: 'center',
        marginTop: 25,
    },
    timerText: {
        color: '#718096',
        fontSize: 14,
    },
    resendText: {
        color: Colors.light.mainColor,
        fontSize: 14,
        fontWeight: '700',
        textDecorationLine: 'underline',
    },
})
