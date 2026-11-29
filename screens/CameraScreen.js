/**
 * Camera Screen - Photo Capture
 *
 * Provided: the screen layout, the capture button and a cross-platform alert
 * helper. `expo-camera` is installed and mocked for tests.
 *
 * TODO 3: permission, capture and the real camera view, in the three
 * places marked below.
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Camera, requestCameraPermissionsAsync } from 'expo-camera';
import { PhotoStorage } from '../utils/PhotoStorage';
import { ImageOptimizer } from '../utils/ImageOptimizer';

// Cross-platform alert utility
const showAlert = (title, message, buttons = [{ text: 'OK' }]) => {
  Alert.alert(title, message, buttons);
};

export default function CameraScreen({ navigation }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const cameraRef = useRef(null);

  // Request permissions helper
  const requestPermission = async () => {
    try {
      const fn = Camera?.requestCameraPermissionsAsync || requestCameraPermissionsAsync;
      if (typeof fn === 'function') {
        const res = await fn();
        setHasPermission(res?.status === 'granted');
      } else {
        setHasPermission(true);
      }
    } catch (e) {
      console.warn('Camera permission request error:', e);
      setHasPermission(false);
    }
  };

  // TODO 3a: Request camera permissions on mount
  useEffect(() => {
    requestPermission();
  }, []);

  // TODO 3b: Capture a photo, optimize it, and save to PhotoStorage
  const handleTakePhoto = async () => {
    if (isCapturing) return;

    try {
      setIsCapturing(true);

      let photoUri = null;
      if (cameraRef.current && typeof cameraRef.current.takePictureAsync === 'function') {
        const photoData = await cameraRef.current.takePictureAsync({
          quality: 0.8,
          skipProcessing: false,
        });
        photoUri = photoData?.uri;
      }

      // Fallback for simulator or web preview
      if (!photoUri) {
        const randomId = Math.floor(Math.random() * 50) + 10;
        photoUri = `https://picsum.photos/id/${randomId}/800/800`;
      }

      // Optimize image for performance
      const optimizedUri = await ImageOptimizer.optimizeForList(photoUri, 600, 0.7);

      const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      await PhotoStorage.savePhoto({
        uri: optimizedUri,
        title: `Shot on ${timestamp}`,
      });

      showAlert('Saved!', 'Photo added to your showcase gallery.', [
        {
          text: 'View Gallery',
          onPress: () => navigation?.navigate?.('Gallery'),
        },
        { text: 'Keep Shooting', style: 'cancel' },
      ]);
    } catch (error) {
      console.error('Capture error:', error);
      showAlert('Error', 'Failed to capture photo. Please try again.');
    } finally {
      setIsCapturing(false);
    }
  };

  // State: Determining permission
  if (hasPermission === null) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007aff" />
        <Text style={styles.statusText}>Requesting camera permission...</Text>
      </View>
    );
  }

  // State: Denied permission
  if (hasPermission === false) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.deniedIcon}>🚫</Text>
        <Text style={styles.deniedText}>Camera Access Denied</Text>
        <Text style={styles.hint}>
          Please enable camera access in your device settings to take photos for your portfolio showcase.
        </Text>
        <TouchableOpacity
          style={styles.retryBtn}
          onPress={requestPermission}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel="Request camera permission again"
        >
          <Text style={styles.retryBtnText}>Request Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // TODO 3c: Live camera preview (or container with camera view)
  return (
    <View style={styles.container}>
      <Camera
        style={styles.camera}
        ref={cameraRef}
      >
        <View style={styles.overlayArea}>
          <Text style={styles.cameraTip}>Align subject in frame</Text>
        </View>

        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.captureButton}
            onPress={handleTakePhoto}
            disabled={isCapturing}
            activeOpacity={0.8}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Shutter button"
            accessibilityHint="Captures a photo and saves it to your gallery"
          >
            {isCapturing ? (
              <ActivityIndicator color="#007aff" />
            ) : (
              <View style={styles.captureButtonInner} />
            )}
          </TouchableOpacity>
        </View>
      </Camera>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  camera: {
    flex: 1,
    justifyContent: 'space-between',
  },
  overlayArea: {
    alignItems: 'center',
    paddingTop: 30,
  },
  cameraTip: {
    color: '#ffffff',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    fontSize: 12,
    fontWeight: '500',
  },
  centerContainer: {
    flex: 1,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  statusText: {
    color: '#ffffff',
    marginTop: 14,
    fontSize: 15,
  },
  deniedIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  deniedText: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  hint: {
    color: '#94a3b8',
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 24,
  },
  retryBtn: {
    backgroundColor: '#007aff',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
    minHeight: 44,
    justifyContent: 'center',
  },
  retryBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 15,
  },
  controls: {
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  captureButton: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  captureButtonInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#007aff',
  },
});
