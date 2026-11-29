/**
 * Project 04: Portfolio Showcase - Nailify
 *
 * Requirements:
 * - Bottom tab bar shows JUST black words in the same font as the title (Arial, all lowercase)
 * - Clean minimalist layout
 * - Tab options: home, capture, profile
 */

import React from 'react';
import { Text, Platform, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';

// Screens
import GalleryScreen from './screens/GalleryScreen';
import CameraScreen from './screens/CameraScreen';
import AlbumsScreen from './screens/AlbumsScreen';

const Tab = createBottomTabNavigator();

// Bottom tab label component rendering just black words in Arial font
const TabWordLabel = ({ word, focused }) => (
  <View style={styles.tabWordContainer}>
    <Text
      style={[
        styles.tabWordText,
        focused ? styles.tabWordActive : styles.tabWordInactive,
      ]}
    >
      {word}
    </Text>
    {focused ? <View style={styles.activeUnderline} /> : null}
  </View>
);

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Tab.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: '#FFFFFF', // Pure white background
            height: Platform.OS === 'ios' ? 82 : 64,
            paddingBottom: Platform.OS === 'ios' ? 22 : 10,
            paddingTop: 10,
            borderTopWidth: 1.5,
            borderTopColor: '#000000', // Black line separator
            elevation: 0,
          },
          tabBarShowLabel: false, // Using custom TabWordLabel
        }}
      >
        <Tab.Screen
          name="Home"
          component={GalleryScreen}
          options={{
            title: 'home',
            tabBarIcon: ({ focused }) => (
              <TabWordLabel word="home" focused={focused} />
            ),
          }}
        />
        <Tab.Screen
          name="Camera"
          component={CameraScreen}
          options={{
            title: 'capture',
            headerShown: true,
            headerStyle: { backgroundColor: '#000000' },
            headerTintColor: '#FFFFFF',
            headerTitleStyle: {
              fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
              textTransform: 'lowercase',
              fontWeight: '900',
            },
            tabBarIcon: ({ focused }) => (
              <TabWordLabel word="capture" focused={focused} />
            ),
          }}
        />
        <Tab.Screen
          name="Profile"
          component={AlbumsScreen}
          options={{
            title: 'profile',
            tabBarIcon: ({ focused }) => (
              <TabWordLabel word="profile" focused={focused} />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabWordContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    minWidth: 80,
  },
  tabWordText: {
    fontSize: 16,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
    textTransform: 'lowercase', // all lower caps
    color: '#000000', // all black words
  },
  tabWordActive: {
    fontWeight: '900',
    color: '#000000',
  },
  tabWordInactive: {
    fontWeight: '400',
    color: '#000000',
    opacity: 0.6,
  },
  activeUnderline: {
    marginTop: 3,
    width: 24,
    height: 2.5,
    backgroundColor: '#000000',
    borderRadius: 1,
  },
});
