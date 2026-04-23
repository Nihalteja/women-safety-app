import { Tabs } from 'expo-router';
import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

const TabIcon = ({ name, color, focused }) => (
  <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
    <IconSymbol 
      size={28} 
      name={name} 
      color={focused ? '#fff' : '#000'} // White when active, Black when inactive for maximum contrast
    />
  </View>
);

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.light.mainColor,
        tabBarInactiveTintColor: '#333',
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarShowLabel: false,
        sceneContainerStyle: {
          backgroundColor: '#FFFFFF', 
        },
        tabBarStyle: {
          backgroundColor: Colors.light.mainColor,
          height: 100,
          borderTopLeftRadius: 30,
          borderTopRightRadius: 30,
          position: 'absolute',
          borderTopWidth: 0,
          elevation: 0,
          shadowOpacity: 0,
          paddingBottom: 0,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color, focused }) => <TabIcon name="person.fill" color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="sos"
        options={{
          tabBarIcon: ({ color, focused }) => <TabIcon name="shield.fill" color={color} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="timer"
        options={{
          tabBarIcon: ({ color, focused }) => <TabIcon name="clock.fill" color={color} focused={focused} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    width: 60,
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  activeIconContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)', // Subtle highlight circle
    borderRadius: 30,
  },
});
