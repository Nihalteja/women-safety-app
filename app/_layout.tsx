import 'react-native-get-random-values';
import { DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack, router, usePathname, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { Colors } from '@/constants/theme';
import { StyleSheet } from 'react-native';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../firebaseConfig';
import { useEffect, useState } from 'react';

export default function RootLayout() {
  const [initializing, setInitializing] = useState(true);
  const [user, setUser] = useState(null);
  const segments = useSegments();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      if (initializing) setInitializing(false);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (initializing) return;

    const inTabsGroup = segments[0] === '(tabs)';
    const isPublicPage = pathname === '/' || pathname === '/login' || pathname === '/register' || pathname === '/otp';

    if (user && isPublicPage) {
      // If logged in and on a public page, go to home
      router.replace('/(tabs)');
    } else if (!user && inTabsGroup) {
      // If logged out and trying to access tabs, go to landing
      router.replace('/');
    }
  }, [user, segments, initializing, pathname]);

  return (
    <ThemeProvider value={DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" options={{ headerShown: true, title: 'Login', headerStyle: styles.header, headerTintColor: '#fff' }} />
        <Stack.Screen name="register" options={{ headerShown: true, title: 'Register', headerStyle: styles.header, headerTintColor: '#fff' }} />
        <Stack.Screen name="otp" options={{ headerShown: true, title: 'Verify', headerStyle: styles.header, headerTintColor: '#fff' }} />
        <Stack.Screen name="(tabs)" />
      </Stack>
      <StatusBar style="dark" />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: Colors.light.mainColor,
  }
});
