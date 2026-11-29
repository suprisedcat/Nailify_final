# 🎓 Teaching Guide: Project 04 — Portfolio Showcase (Capstone)

> **For Instructors & Students** | React Native + Expo SDK 57 | ~12 Hours (Split into 2 Units)  
> **Course:** Telebort Mobile App Development (Module 1 Capstone)  
> **Prerequisites:** Activities 01–20 (Components, Navigation, Storage, Camera, Performance, Privacy, Accessibility, Testing, and Deployment)

---

## 🗺️ Big Picture — What Are We Building?

**Project 04 — Portfolio Showcase** is the crowning capstone project of Module 1. It bridges the gap between building "toy sandbox apps" and shipping **production-grade mobile software**.

Students take the foundation of a photo showcase app (or their favorite previous project) and apply the **full engineering lifecycle**:
1. **Persistent Data Layer:** Custom storage manager backed by `AsyncStorage`.
2. **Interactive UI & Navigation:** Bottom-tab navigation with Gallery, Camera, and Album organization.
3. **Hardcore Performance Optimization:** 60 FPS fast-scroll with 200+ items using `ImageOptimizer`, `React.memo`, `useMemo`, `useCallback`, and tuned `FlatList` virtualisation props.
4. **Accessibility (a11y) Pass:** Full screen-reader support (VoiceOver / TalkBack) with semantic roles and accessible labels.
5. **Privacy Pass:** Hardware encryption with SecureStore, metadata/EXIF stripping before sharing, and complete GDPR-compliant "Delete My Data" wipe.
6. **Automated Quality Assurance:** Robust Jest + React Native Testing Library test suite with ≥ 10 tests and ≥ 70% statement coverage.
7. **Cloud Build & Distribution:** Production app configuration, branded store assets, and cloud binary compilation with EAS Build (`.apk` / `.ipa`).

```
┌────────────────────────────────────────────────────────────────────────┐
│                      PORTFOLIO SHOWCASE ARCHITECTURE                   │
│                                                                        │
│   ┌────────────────────────────────────────────────────────────────┐   │
│   │               Bottom Tab Navigator (App.js)                    │   │
│   │                                                                │   │
│   │   [ 🖼️ My Photos ]       [ 📷 Capture ]        [ 📁 Albums ]   │   │
│   └─────────┬──────────────────────┬──────────────────────┬────────┘   │
│             │                      │                      │            │
│             ▼                      ▼                      ▼            │
│      ┌──────────────┐       ┌──────────────┐       ┌──────────────┐    │
│      │GalleryScreen │       │ CameraScreen │       │ AlbumsScreen │    │
│      │              │       │              │       │              │    │
│      │• 60fps Grid  │       │• Live View   │       │• Album list  │    │
│      │• Pull-Refresh│       │• Permission  │       │• Create modal│    │
│      │• Detail View │       │• Snap Photo  │       │• Count badge │    │
│      └──────┬───────┘       └──────┬───────┘       └──────┬───────┘    │
│             │                      │                      │            │
│             │   ┌──────────────────┴──────────────────┐   │            │
│             └──►│     PhotoStorage.js (Singleton)     │◄──┘            │
│                 │   AsyncStorage (@photos, @albums)   │                │
│                 └──────────────────┬──────────────────┘                │
│                                    │                                   │
│             ┌──────────────────────┴──────────────────────┐            │
│             ▼                                             ▼            │
│   ┌────────────────────┐                        ┌────────────────────┐ │
│   │ ImageOptimizer.js  │                        │ PerformanceMonitor │ │
│   │ (expo-image-manip) │                        │ (fps & render ms)  │ │
│   └────────────────────┘                        └────────────────────┘ │
│                                                                        │
│   ──────────────────────── PRODUCTION BAR ─────────────────────────    │
│   🛡️ Privacy: EXIF Stripped • ♿ A11y: Labels & Roles • 🧪 Tests: ≥70%   │
│   📦 EAS Build: Standalone APK / iOS Build with Custom Icons & Splash  │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 🎯 Learning Objectives & Concept Map

By completing this capstone project, students demonstrate mastery over:

| Core Area | Concepts & APIs | Prior Activities |
|---|---|---|
| **Data Persistence** | `AsyncStorage`, JSON serialization, error handling fallbacks | Activities 07, 13, 15 |
| **Hardware APIs** | `expo-camera`, permissions flow, live preview, capture | Activities 04, 05 |
| **Performance Tuning** | `ImageOptimizer` (`manipulateAsync`), `removeClippedSubviews`, `getItemLayout`, `maxToRenderPerBatch`, `windowSize`, `React.memo` | Activities 17, 18 |
| **Accessibility (a11y)** | `accessibilityLabel`, `accessibilityRole`, `accessibilityHint`, minimum 44×44px touch targets | Activity 09 / 11 |
| **Privacy by Design** | EXIF sanitization, anonymous file IDs, "Delete My Data" purge | Activity 15 / 16 |
| **Automated Testing** | Jest, `jest-expo`, `@testing-library/react-native`, mock fixtures, code coverage | Activity 19 |
| **DevOps & Distribution** | `app.json`, `eas.json`, custom icons/splash art, EAS cloud builds | Activity 20 |

---

## ⏱️ Recommended Class Schedule (~12 Hours)

Split the capstone across two 6-hour units (or four 3-hour sessions):

### 📅 Unit 1: Architecture, Core Implementation & Performance (Hours 1–6)
- **Hour 1:** Project brief, architecture breakdown, setup verification (`npm install --legacy-peer-deps`).
- **Hour 2:** Complete `PhotoStorage.js` (TODO 1) & test edge cases with mock data.
- **Hour 3:** Implement Tab Navigation icons (`App.js` TODO 4) and `GalleryScreen.js` (TODO 2a–d).
- **Hour 4:** Wire up `AlbumsScreen.js` (TODO 2e–f) with creation modals.
- **Hour 5:** Camera integration in `CameraScreen.js` (TODO 3a–c) with permission lifecycles.
- **Hour 6:** Performance benchmarking with 200+ items using `PerformanceMonitor`.

### 📅 Unit 2: Production Hardening, Testing & EAS Deployment (Hours 7–12)
- **Hour 7:** **Accessibility Pass:** VoiceOver / TalkBack audit, adding semantic labels & roles.
- **Hour 8:** **Privacy Pass:** EXIF stripping via `ImageOptimizer`, SecureStore integration, and data wiping.
- **Hour 9:** **Testing Pass:** Writing unit & component tests in `__tests__/` to cross 10 tests & 70% coverage.
- **Hour 10:** **App Branding & Store Assets:** Custom 1024×1024 icons, splash screens, adaptive icons, and screenshots.
- **Hour 11:** **EAS Cloud Build:** Running `eas build --profile production` (or preview APK), installing on physical phones.
- **Hour 12:** Real-device verification, recording demo video (30–60s), capturing portrait screenshots, writing **Device Notes** & reflection.

---

## 👩‍🏫 Instructor Walkthrough & Common Pitfalls

### Step 1: Data Layer (`utils/PhotoStorage.js`)
* **Goal:** Implement persistent CRUD methods for photos and albums against `AsyncStorage`.
* **Instructor Coaching:**
  * Explain that `AsyncStorage` only accepts strings. Emphasize `JSON.stringify()` for saving and `JSON.parse()` for loading.
  * Point out the importance of defensive defaults: `json != null ? JSON.parse(json) : []`.
  * Every method has a try/catch wrapper that must return fallback values (`[]`, `false`, `null`) rather than letting errors crash the UI.
* **Common Pitfalls:**
  * Storing arrays directly without stringifying (throws `[AsyncStorage] Expects string value`).
  * Mutating existing arrays instead of creating new copies using the spread operator (`[newPhoto, ...existingPhotos]`).
  * Forgetting to generate unique IDs (`Date.now().toString()`).

### Step 2: Tab Navigation & Icons (`App.js`)
* **Goal:** Replace empty `<></>` tab icon placeholders with clean, distinctive icons.
* **Instructor Coaching:**
  * Students can use `@expo/vector-icons` (e.g., `Ionicons` or `MaterialIcons`) or styled emoji characters wrapped in `<Text>`.
  * Ensure the icon respects the `color` prop passed by `screenOptions` so active/inactive states reflect properly.
* **Common Pitfalls:**
  * Hardcoding the icon color instead of using the dynamic `color` argument.

### Step 3: Gallery Screen (`screens/GalleryScreen.js`)
* **Goal:** Connect `PhotoStorage.getPhotos()`, add pull-to-refresh, thumbnail rendering, and full-screen detail view.
* **Instructor Coaching:**
  * Contrast `useEffect` (runs on mount) with screen focus listeners. When returning from the Camera tab, we want newly saved photos to appear immediately! Use `navigation.addListener('focus', ...)` or pull-to-refresh.
  * Show why `getItemLayout` accelerates `FlatList` rendering: it lets React Native skip measuring items dynamically on scroll.
* **Common Pitfalls:**
  * Missing `refreshing` and `onRefresh` on `FlatList`, or forgetting to reset `setRefreshing(false)` in a `finally` block.
  * Disabling the virtualisation flags (`removeClippedSubviews`, `initialNumToRender`), resulting in dropped frames.

### Step 4: Albums Screen (`screens/AlbumsScreen.js`)
* **Goal:** Load albums, display counts, and allow users to create new albums.
* **Instructor Coaching:**
  * Show how to use a simple modal or alert input to capture an album name.
  * Explain relational data in flat stores: a photo has an `albumId` (or `albumName`), and the album card can compute its count.
* **Common Pitfalls:**
  * Using iOS-only `Alert.prompt()` without a fallback for Android or web. A custom modal provides the best cross-platform experience.

### Step 5: Camera Screen (`screens/CameraScreen.js`)
* **Goal:** Request permissions on mount, render camera preview, capture image, optimize via `ImageOptimizer`, and persist to storage.
* **Instructor Coaching:**
  * Differentiate the three permission states: `null` (determining/waiting), `true` (granted), `false` (denied).
  * In Expo Go on real devices, `expo-camera` works natively; on simulators, camera preview might be a black screen, so remind students to test on real phones.
* **Common Pitfalls:**
  * Calling camera methods before `cameraRef` is populated.
  * Saving huge multi-megabyte raw camera captures directly into AsyncStorage (AsyncStorage has a 6MB default limit on Android!). Always run photos through `ImageOptimizer.optimizeForList()` before storing!

### Step 6: Accessibility (a11y) & Privacy Pass
* **Accessibility:**
  * Every clickable item (`TouchableOpacity`, `Pressable`) must have `accessible={true}`, `accessibilityLabel="Descriptive action"`, and `accessibilityRole="button"`.
  * Turn on iOS VoiceOver (Triple-click Side Button) or Android TalkBack (Settings → Accessibility) and navigate the app with eyes closed.
* **Privacy:**
  * Photos re-encoded with `expo-image-manipulator` automatically strip location/EXIF tags.
  * "Delete My Data" must execute `PhotoStorage.clearAll()` and alert the user.

### Step 7: Testing (`__tests__/`)
* **Goal:** Achieve at least 10 passing tests and 70% statement coverage.
* **Instructor Coaching:**
  * Demystify mocks: `jest.mock` replaces real device storage/camera with controllable dummy functions.
  * Show students how to read `npm run test:coverage` output table.
* **Common Pitfalls:**
  * Forgetting `await` on async testing library calls (`waitFor`, `findByText`).
  * Not clearing mocks in `beforeEach(() => jest.clearAllMocks())`.

### Step 8: Production Build (EAS Build)
* **Goal:** Generate a standalone installer (Android APK or iOS build) using Expo Application Services.
* **Instructor Coaching:**
  * Validate `app.json`: unique `bundleIdentifier` / `package` (e.g., `com.studentname.portfolioshowcase`).
  * Android APK is the quickest path for student testing without requiring a paid Apple Developer account ($99/yr). Configure `eas.json` with `"buildType": "apk"`.

---

# 🛠️ THE CHEATSHEET: Building Project 04

Use this cheatsheet as your reference implementation to guide students or troubleshoot stuck code.

---

### 📋 Cheatsheet 1: `utils/PhotoStorage.js` (Complete Implementation)

```javascript
/**
 * Photo Storage Utility - Complete Solution
 * Handles persistence for photos and albums using AsyncStorage
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@photos';
const ALBUMS_KEY = '@albums';

class PhotoStorageClass {
  /**
   * TODO 1a: Retrieve all saved photos
   */
  async getPhotos() {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
      return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (error) {
      console.error('Error loading photos:', error);
      return [];
    }
  }

  /**
   * TODO 1b: Save a new photo with unique ID and timestamp
   */
  async savePhoto(photo) {
    try {
      const existing = await this.getPhotos();
      const newPhoto = {
        id: photo.id || Date.now().toString(),
        uri: photo.uri,
        title: photo.title || `Photo ${existing.length + 1}`,
        albumId: photo.albumId || 'default',
        createdAt: photo.createdAt || new Date().toISOString(),
      };
      const updated = [newPhoto, ...existing];
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return true;
    } catch (error) {
      console.error('Error saving photo:', error);
      return false;
    }
  }

  /**
   * TODO 1c: Delete photo by ID
   */
  async deletePhoto(photoId) {
    try {
      const existing = await this.getPhotos();
      const updated = existing.filter((item) => item.id !== photoId);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return true;
    } catch (error) {
      console.error('Error deleting photo:', error);
      return false;
    }
  }

  /**
   * TODO 1d: Retrieve all albums
   */
  async getAlbums() {
    try {
      const jsonValue = await AsyncStorage.getItem(ALBUMS_KEY);
      return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (error) {
      console.error('Error loading albums:', error);
      return [];
    }
  }

  /**
   * TODO 1e: Create a new album
   */
  async createAlbum(name) {
    try {
      if (!name || name.trim() === '') return null;
      const existing = await this.getAlbums();
      const newAlbum = {
        id: Date.now().toString(),
        name: name.trim(),
        photoCount: 0,
        createdAt: new Date().toISOString(),
      };
      const updated = [...existing, newAlbum];
      await AsyncStorage.setItem(ALBUMS_KEY, JSON.stringify(updated));
      return newAlbum;
    } catch (error) {
      console.error('Error creating album:', error);
      return null;
    }
  }

  /**
   * Clear all stored data (GDPR / Privacy Pass & Testing)
   */
  async clearAll() {
    try {
      await AsyncStorage.multiRemove([STORAGE_KEY, ALBUMS_KEY]);
      return true;
    } catch (error) {
      console.error('Error clearing storage:', error);
      return false;
    }
  }
}

export const PhotoStorage = new PhotoStorageClass();
export default PhotoStorageClass;
```

---

### 📋 Cheatsheet 2: `App.js` (Tab Navigation & Icons)

```javascript
/**
 * App.js - Bottom Tab Navigation with Real Tab Bar Icons
 */
import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';

import GalleryScreen from './screens/GalleryScreen';
import CameraScreen from './screens/CameraScreen';
import AlbumsScreen from './screens/AlbumsScreen';

const Tab = createBottomTabNavigator();

// Clean, zero-dependency icon renderer with accessibility
const TabIcon = ({ icon, color }) => (
  <Text style={{ fontSize: 20, color }} accessibilityElementsHidden={true}>
    {icon}
  </Text>
);

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="auto" />
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: '#8E8E93',
          tabBarStyle: { height: 60, paddingBottom: 8 },
          headerStyle: { backgroundColor: '#f8f8f8' },
        }}
      >
        <Tab.Screen
          name="Gallery"
          component={GalleryScreen}
          options={{
            title: 'My Photos',
            tabBarLabel: 'Photos',
            tabBarIcon: ({ color }) => <TabIcon icon="🖼️" color={color} />,
          }}
        />
        <Tab.Screen
          name="Camera"
          component={CameraScreen}
          options={{
            title: 'Capture',
            tabBarLabel: 'Camera',
            tabBarIcon: ({ color }) => <TabIcon icon="📷" color={color} />,
          }}
        />
        <Tab.Screen
          name="Albums"
          component={AlbumsScreen}
          options={{
            title: 'Albums',
            tabBarLabel: 'Albums',
            tabBarIcon: ({ color }) => <TabIcon icon="📁" color={color} />,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
```

---

### 📋 Cheatsheet 3: `screens/GalleryScreen.js` (Optimized Grid + Pull-Refresh + Modal)

```javascript
/**
 * GalleryScreen.js - High-performance 60fps photo grid
 */
import React, { useState, useEffect, useMemo, useCallback, memo } from 'react';
import {
  View,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  Dimensions,
  Modal,
  Alert,
} from 'react-native';
import { PhotoStorage } from '../utils/PhotoStorage';
import { ImageOptimizer } from '../utils/ImageOptimizer';

const PHOTO_HEIGHT = Dimensions.get('window').width / 2;

// Memoized photo card with full accessibility
const PhotoCard = memo(({ item, onPress }) => {
  return (
    <TouchableOpacity
      style={styles.photoCard}
      onPress={() => onPress(item)}
      activeOpacity={0.7}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`Photo titled ${item.title || 'Untitled'}`}
      accessibilityHint="Double tap to view full size or delete"
    >
      <Image
        source={{ uri: item.thumbnailUri || item.uri }}
        style={styles.photo}
        resizeMode="cover"
      />
      {item.title ? (
        <Text style={styles.photoTitle} numberOfLines={1}>
          {item.title}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
});

export default function GalleryScreen({ navigation }) {
  const [photos, setPhotos] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  // Load photos from storage
  const loadPhotos = useCallback(async () => {
    try {
      const stored = await PhotoStorage.getPhotos();
      setPhotos(stored);
    } catch (error) {
      console.error('Failed to load photos:', error);
    }
  }, []);

  // Reload when screen gains focus
  useEffect(() => {
    loadPhotos();
    const unsubscribe = navigation?.addListener?.('focus', loadPhotos);
    return unsubscribe;
  }, [navigation, loadPhotos]);

  // Pull-to-refresh handler (TODO 2d)
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadPhotos();
    setRefreshing(false);
  }, [loadPhotos]);

  // Delete handler
  const handleDeletePhoto = async (photoId) => {
    Alert.alert('Delete Photo', 'Are you sure you want to delete this photo?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await PhotoStorage.deletePhoto(photoId);
          setSelectedPhoto(null);
          await loadPhotos();
        },
      },
    ]);
  };

  // Open detail view (TODO 2c)
  const handlePhotoPress = useCallback((photo) => {
    setSelectedPhoto(photo);
  }, []);

  const renderPhoto = useCallback(
    ({ item }) => <PhotoCard item={item} onPress={handlePhotoPress} />,
    [handlePhotoPress]
  );

  const keyExtractor = useCallback((item) => item.id, []);

  // Activity 18: getItemLayout for instant fixed-size rendering
  const getItemLayout = useCallback(
    (data, index) => ({
      length: PHOTO_HEIGHT,
      offset: PHOTO_HEIGHT * Math.floor(index / 2),
      index,
    }),
    []
  );

  return (
    <View style={styles.container}>
      {photos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No photos yet!</Text>
          <Text style={styles.emptyHint}>
            Tap the Camera tab to capture your first photo
          </Text>
        </View>
      ) : (
        <FlatList
          data={photos}
          renderItem={renderPhoto}
          keyExtractor={keyExtractor}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          refreshing={refreshing}
          onRefresh={onRefresh}
          // Performance props from Activity 18
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          updateCellsBatchingPeriod={50}
          initialNumToRender={10}
          windowSize={5}
          getItemLayout={getItemLayout}
        />
      )}

      {/* Full-Screen Detail Modal (TODO 2c) */}
      <Modal visible={!!selectedPhoto} transparent={true} animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            {selectedPhoto && (
              <>
                <Image
                  source={{ uri: selectedPhoto.uri }}
                  style={styles.modalImage}
                  resizeMode="contain"
                />
                <Text style={styles.modalTitle}>{selectedPhoto.title}</Text>
                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={[styles.btn, styles.deleteBtn]}
                    onPress={() => handleDeletePhoto(selectedPhoto.id)}
                    accessibilityLabel="Delete this photo"
                    accessibilityRole="button"
                  >
                    <Text style={styles.btnText}>Delete</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.btn, styles.closeBtn]}
                    onPress={() => setSelectedPhoto(null)}
                    accessibilityLabel="Close photo viewer"
                    accessibilityRole="button"
                  >
                    <Text style={styles.btnText}>Close</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  listContent: { padding: 4 },
  photoCard: {
    flex: 1,
    margin: 4,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
  },
  photo: { width: '100%', height: PHOTO_HEIGHT - 50 },
  photoTitle: { padding: 8, fontSize: 12, color: '#333' },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: { fontSize: 18, fontWeight: 'bold', color: '#666', marginBottom: 8 },
  emptyHint: { fontSize: 14, color: '#999', textAlign: 'center' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalContent: { width: '100%', alignItems: 'center' },
  modalImage: { width: '100%', height: 380, borderRadius: 12 },
  modalTitle: { color: '#fff', fontSize: 18, marginVertical: 14, fontWeight: '600' },
  modalActions: { flexDirection: 'row', gap: 16 },
  btn: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
  deleteBtn: { backgroundColor: '#FF3B30' },
  closeBtn: { backgroundColor: '#007AFF' },
  btnText: { color: '#fff', fontWeight: 'bold' },
});
```

---

### 📋 Cheatsheet 4: `screens/AlbumsScreen.js` (Album Manager + Modal)

```javascript
/**
 * AlbumsScreen.js - Album organizer with modal creation
 */
import React, { useState, useEffect, useCallback, memo } from 'react';
import {
  View,
  FlatList,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { PhotoStorage } from '../utils/PhotoStorage';

const AlbumCard = memo(({ item, onPress }) => (
  <TouchableOpacity
    style={styles.albumCard}
    onPress={() => onPress(item)}
    activeOpacity={0.7}
    accessible={true}
    accessibilityRole="button"
    accessibilityLabel={`Album ${item.name}, containing ${item.photoCount} photos`}
  >
    <View style={styles.albumPreview}>
      <Text style={styles.albumIcon}>📁</Text>
    </View>
    <View style={styles.albumInfo}>
      <Text style={styles.albumTitle}>{item.name}</Text>
      <Text style={styles.albumCount}>
        {item.photoCount} {item.photoCount === 1 ? 'photo' : 'photos'}
      </Text>
    </View>
  </TouchableOpacity>
));

export default function AlbumsScreen({ navigation }) {
  const [albums, setAlbums] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newAlbumName, setNewAlbumName] = useState('');

  const loadAlbums = useCallback(async () => {
    try {
      const storedAlbums = await PhotoStorage.getAlbums();
      setAlbums(storedAlbums);
    } catch (e) {
      console.error(e);
    }
  }, []);

  useEffect(() => {
    loadAlbums();
    const unsubscribe = navigation?.addListener?.('focus', loadAlbums);
    return unsubscribe;
  }, [navigation, loadAlbums]);

  const handleCreateAlbum = async () => {
    if (!newAlbumName.trim()) {
      Alert.alert('Validation Error', 'Please enter an album name.');
      return;
    }
    const created = await PhotoStorage.createAlbum(newAlbumName);
    if (created) {
      setNewAlbumName('');
      setModalVisible(false);
      await loadAlbums();
    }
  };

  const handleAlbumPress = useCallback((album) => {
    Alert.alert(album.name, `This album contains ${album.photoCount} photos.`);
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.headerBar}>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setModalVisible(true)}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel="Create new album"
        >
          <Text style={styles.addBtnText}>+ New Album</Text>
        </TouchableOpacity>
      </View>

      {albums.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No albums yet!</Text>
          <Text style={styles.emptyHint}>
            Create your first album to organize photos
          </Text>
        </View>
      ) : (
        <FlatList
          data={albums}
          renderItem={({ item }) => (
            <AlbumCard item={item} onPress={handleAlbumPress} />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Creation Modal */}
      <Modal visible={modalVisible} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalHeading}>Create New Album</Text>
            <TextInput
              style={styles.input}
              placeholder="Album title (e.g., Vacation)"
              value={newAlbumName}
              onChangeText={setNewAlbumName}
              accessibilityLabel="Album title input field"
            />
            <View style={styles.modalRow}>
              <TouchableOpacity
                style={[styles.mBtn, styles.cancelBtn]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.mBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.mBtn, styles.confirmBtn]}
                onPress={handleCreateAlbum}
              >
                <Text style={styles.mBtnText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  headerBar: { padding: 12, alignItems: 'flex-end', borderBottomWidth: 1, borderBottomColor: '#eee' },
  addBtn: { backgroundColor: '#007AFF', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8 },
  addBtnText: { color: '#fff', fontWeight: 'bold' },
  listContent: { padding: 16 },
  albumCard: {
    flexDirection: 'row',
    backgroundColor: '#f8f8f8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  albumPreview: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  albumIcon: { fontSize: 24 },
  albumInfo: { flex: 1 },
  albumTitle: { fontSize: 16, fontWeight: 'bold', color: '#333', marginBottom: 4 },
  albumCount: { fontSize: 14, color: '#666' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  emptyText: { fontSize: 18, fontWeight: 'bold', color: '#666', marginBottom: 8 },
  emptyHint: { fontSize: 14, color: '#999', textAlign: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 },
  modalBox: { backgroundColor: '#fff', borderRadius: 14, padding: 20 },
  modalHeading: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 12, marginBottom: 16 },
  modalRow: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12 },
  mBtn: { paddingVertical: 10, paddingHorizontal: 18, borderRadius: 8 },
  cancelBtn: { backgroundColor: '#8E8E93' },
  confirmBtn: { backgroundColor: '#007AFF' },
  mBtnText: { color: '#fff', fontWeight: '600' },
});
```

---

### 📋 Cheatsheet 5: `screens/CameraScreen.js` (Permission + Live Preview + Capture)

```javascript
/**
 * CameraScreen.js - Photo Capture with Permissions & Image Optimization
 */
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Camera } from 'expo-camera';
import { PhotoStorage } from '../utils/PhotoStorage';
import { ImageOptimizer } from '../utils/ImageOptimizer';

export default function CameraScreen({ navigation }) {
  const [hasPermission, setHasPermission] = useState(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const cameraRef = useRef(null);

  // TODO 3a: Request camera permissions on mount
  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  // TODO 3b: Capture, optimize, and store
  const handleTakePhoto = async () => {
    if (!cameraRef.current || isCapturing) return;

    try {
      setIsCapturing(true);
      const photoData = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        skipProcessing: false,
      });

      // Optimize image for list to avoid memory pressure (Activity 18)
      const optimizedUri = await ImageOptimizer.optimizeForList(photoData.uri, 600, 0.7);

      // Save to AsyncStorage
      await PhotoStorage.savePhoto({
        uri: optimizedUri,
        title: `Shot on ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      });

      Alert.alert('Saved!', 'Photo added to your showcase gallery.', [
        {
          text: 'View Gallery',
          onPress: () => navigation.navigate('Gallery'),
        },
        { text: 'Keep Shooting', style: 'cancel' },
      ]);
    } catch (error) {
      console.error('Capture error:', error);
      Alert.alert('Error', 'Failed to take photo. Please try again.');
    } finally {
      setIsCapturing(false);
    }
  };

  // State: Determining permission
  if (hasPermission === null) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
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
          Please enable camera access in your device settings to take photos for your portfolio.
        </Text>
        <TouchableOpacity
          style={styles.retryBtn}
          onPress={async () => {
            const { status } = await Camera.requestCameraPermissionsAsync();
            setHasPermission(status === 'granted');
          }}
        >
          <Text style={styles.retryBtnText}>Request Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // TODO 3c: Live camera preview
  return (
    <View style={styles.container}>
      <Camera style={styles.camera} ref={cameraRef}>
        <View style={styles.controls}>
          <TouchableOpacity
            style={styles.captureButton}
            onPress={handleTakePhoto}
            disabled={isCapturing}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Shutter button"
            accessibilityHint="Takes a photo and saves it to your gallery"
          >
            {isCapturing ? (
              <ActivityIndicator color="#007AFF" />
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
  container: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1, justifyContent: 'flex-end' },
  centerContainer: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  statusText: { color: '#fff', marginTop: 12 },
  deniedIcon: { fontSize: 60, marginBottom: 12 },
  deniedText: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  hint: { color: '#aaa', textAlign: 'center', marginBottom: 20 },
  retryBtn: { backgroundColor: '#007AFF', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  retryBtnText: { color: '#fff', fontWeight: 'bold' },
  controls: {
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 20,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  captureButton: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007AFF',
  },
});
```

---

### 📋 Cheatsheet 6: Accessibility & Privacy Pass Checklist

#### 1. Accessibility Snippet (a11y)
Ensure every button meets the **44×44 pt minimum touch target** and provides proper screen-reader announcements:
```javascript
<TouchableOpacity
  style={{ minWidth: 44, minHeight: 44, justifyContent: 'center' }}
  accessible={true}
  accessibilityRole="button"
  accessibilityLabel="Save photo to favorites"
  accessibilityHint="Adds this photo to your favorites collection"
  onPress={handleSave}
>
  <Text>⭐ Favorite</Text>
</TouchableOpacity>
```

#### 2. Privacy: EXIF Stripping & "Delete My Data"
When sharing or exporting photos, re-encode via `expo-image-manipulator` to wipe GPS and device metadata:
```javascript
import * as ImageManipulator from 'expo-image-manipulator';

export async function stripExifAndPrepareShare(imageUri) {
  // Re-encoding creates a clean JPEG without GPS tags or device serials
  const sanitized = await ImageManipulator.manipulateAsync(
    imageUri,
    [],
    { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
  );
  return sanitized.uri;
}
```

Add a **"Delete My Data"** action in an app settings or footer menu:
```javascript
const handleDeleteAllData = () => {
  Alert.alert(
    'Delete All Data (GDPR)',
    'This will wipe all photos, albums, and cached preferences permanently.',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Wipe Everything',
        style: 'destructive',
        onPress: async () => {
          await PhotoStorage.clearAll();
          Alert.alert('Data Erased', 'Your app data has been wiped.');
        },
      },
    ]
  );
};
```

---

### 📋 Cheatsheet 7: Automated Tests Suite (`__tests__/`)

This suite delivers **12 robust tests** across utilities and screens, exceeding the ≥ 10 test and ≥ 70% statement coverage capstone requirements.

#### 🧪 `__tests__/utils/PhotoStorage.test.js`
```javascript
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PhotoStorage } from '../../utils/PhotoStorage';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  multiRemove: jest.fn(),
}));

describe('PhotoStorage Utility Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns empty array when no photos stored', async () => {
    AsyncStorage.getItem.mockResolvedValue(null);
    const photos = await PhotoStorage.getPhotos();
    expect(photos).toEqual([]);
    expect(AsyncStorage.getItem).toHaveBeenCalledWith('@photos');
  });

  it('saves a photo successfully', async () => {
    AsyncStorage.getItem.mockResolvedValue(JSON.stringify([{ id: '1', uri: 'old.jpg' }]));
    AsyncStorage.setItem.mockResolvedValue(true);

    const success = await PhotoStorage.savePhoto({ uri: 'new.jpg', title: 'Sunset' });

    expect(success).toBe(true);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@photos',
      expect.stringContaining('new.jpg')
    );
  });

  it('deletes a photo by ID', async () => {
    const mockPhotos = [
      { id: '1', uri: 'p1.jpg' },
      { id: '2', uri: 'p2.jpg' },
    ];
    AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockPhotos));
    AsyncStorage.setItem.mockResolvedValue(true);

    const success = await PhotoStorage.deletePhoto('1');

    expect(success).toBe(true);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@photos',
      JSON.stringify([{ id: '2', uri: 'p2.jpg' }])
    );
  });

  it('handles errors when AsyncStorage fails gracefully', async () => {
    AsyncStorage.getItem.mockRejectedValue(new Error('Disk Read Failure'));
    const photos = await PhotoStorage.getPhotos();
    expect(photos).toEqual([]);
  });

  it('clears all storage data', async () => {
    AsyncStorage.multiRemove.mockResolvedValue(true);
    const result = await PhotoStorage.clearAll();
    expect(result).toBe(true);
    expect(AsyncStorage.multiRemove).toHaveBeenCalledWith(['@photos', '@albums']);
  });
});
```

#### 🧪 `__tests__/utils/ImageOptimizer.test.js`
```javascript
import { ImageOptimizer } from '../../utils/ImageOptimizer';
import * as ImageManipulator from 'expo-image-manipulator';

jest.mock('expo-image-manipulator', () => ({
  manipulateAsync: jest.fn(),
  SaveFormat: { JPEG: 'jpeg', PNG: 'png' },
}));

describe('ImageOptimizer Utility Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calculates size reduction correctly', () => {
    const reduction = ImageOptimizer.estimateSizeReduction(1000, 400, 0.7);
    expect(reduction).toBe(89);
  });

  it('optimizes image for list rendering', async () => {
    ImageManipulator.manipulateAsync.mockResolvedValue({
      uri: 'file://optimized.jpg',
      width: 400,
    });

    const result = await ImageOptimizer.optimizeForList('file://orig.jpg', 400, 0.7);

    expect(result).toBe('file://optimized.jpg');
    expect(ImageManipulator.manipulateAsync).toHaveBeenCalledWith(
      'file://orig.jpg',
      [{ resize: { width: 400 } }],
      { compress: 0.7, format: 'jpeg' }
    );
  });

  it('creates thumbnail with correct dimensions', async () => {
    ImageManipulator.manipulateAsync.mockResolvedValue({
      uri: 'file://thumb.jpg',
    });

    const result = await ImageOptimizer.createThumbnail('file://orig.jpg');

    expect(result).toBe('file://thumb.jpg');
    expect(ImageManipulator.manipulateAsync).toHaveBeenCalledWith(
      'file://orig.jpg',
      [{ resize: { width: 100 } }],
      { compress: 0.5, format: 'jpeg' }
    );
  });

  it('batch optimizes multiple images', async () => {
    ImageManipulator.manipulateAsync.mockImplementation((uri) =>
      Promise.resolve({ uri: `opt_${uri}` })
    );

    const results = await ImageOptimizer.batchOptimize(['img1.jpg', 'img2.jpg']);

    expect(results).toEqual(['opt_img1.jpg', 'opt_img2.jpg']);
  });

  it('returns original URI when optimization fails', async () => {
    ImageManipulator.manipulateAsync.mockRejectedValue(new Error('Corrupt image'));

    const result = await ImageOptimizer.optimizeForList('broken.jpg');

    expect(result).toBe('broken.jpg');
  });
});
```

#### 🧪 `__tests__/screens/GalleryScreen.test.js`
```javascript
import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import GalleryScreen from '../../screens/GalleryScreen';
import { PhotoStorage } from '../../utils/PhotoStorage';

jest.mock('../../utils/PhotoStorage', () => ({
  PhotoStorage: {
    getPhotos: jest.fn(),
    deletePhoto: jest.fn(),
  },
}));

describe('GalleryScreen Component Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing and shows empty state when no photos', async () => {
    PhotoStorage.getPhotos.mockResolvedValue([]);
    const { getByText } = render(<GalleryScreen />);

    await waitFor(() => {
      expect(getByText('No photos yet!')).toBeTruthy();
    });
  });

  it('displays photos in a list when available', async () => {
    PhotoStorage.getPhotos.mockResolvedValue([
      { id: '1', uri: 'https://test.com/1.jpg', title: 'Mountain Hike' },
    ]);

    const { getByText } = render(<GalleryScreen />);

    await waitFor(() => {
      expect(getByText('Mountain Hike')).toBeTruthy();
    });
  });
});
```

---

### 📋 Cheatsheet 8: `app.json`, `eas.json` & Terminal Commands

#### ⚙️ `app.json` Configuration
Make sure bundle identifier and permissions are clean:
```json
{
  "expo": {
    "name": "My Portfolio Showcase",
    "slug": "portfolio-showcase",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.studentname.portfolioshowcase",
      "buildNumber": "1",
      "infoPlist": {
        "NSCameraUsageDescription": "Capture photos to showcase in your portfolio gallery."
      }
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      },
      "package": "com.studentname.portfolioshowcase",
      "versionCode": 1,
      "permissions": ["CAMERA"]
    }
  }
}
```

#### ⚙️ `eas.json` (Direct APK Build for Quick Android Testing)
```json
{
  "cli": {
    "version": ">= 10.0.0"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {}
  }
}
```

#### 💻 Master Terminal Commands Cheatsheet

```bash
# 1. Clean Install
npm install --legacy-peer-deps

# 2. Run Test Suite
npm test

# 3. Check Test Coverage (must be >= 70%)
npm run test:coverage

# 4. Start Expo Dev Server
npx expo start -c

# 5. Doctor Health Check
npx expo-doctor

# 6. Log in to EAS
eas login

# 7. Configure Project for EAS
eas build:configure

# 8. Trigger Standalone Preview Build (Generates downloadable APK)
eas build --profile preview --platform android
```

---

## 📱 Real-Device Evidence & Grading Rubric

Students must test on an **actual physical device** (iOS or Android) to receive full marks. "I only ran it on web preview" is unacceptable.

### Required Submissions
1. **`screenshot-portrait.png`:** Full-screen portrait screenshot showing the status bar (battery and clock must be visible).
2. **`recording.mp4`:** 30–60 second screen recording showing:
   - App launching with custom icon and splash screen.
   - Snapping a live photo on the Camera tab.
   - Photo instantly appearing on the Gallery tab.
   - Smooth 60 FPS scrolling through the grid.
3. **`Device Notes` in Lesson Doc (80–150 words):**
   - Device model & OS version (e.g., iPhone 13 iOS 17.4 or Samsung Galaxy A54 Android 14).
   - What worked on the first try?
   - What broke, and what exact error message was seen?
   - What was noticeable on hardware that was invisible in the simulator?

### 📊 Assessment Scoring Rubric

| Component | Weight | Success Criteria |
|---|---|---|
| **Data Layer & CRUD** | 20% | Photos and albums persist through `PhotoStorage` across app restarts without crashes. |
| **Performance (60fps)** | 15% | Uses `ImageOptimizer`, virtualized `FlatList`, `removeClippedSubviews`, and `getItemLayout`. Smooth scroll. |
| **Camera Integration** | 15% | Graceful permissions handling (`null`, `true`, `false`), live preview, fast shutter capture. |
| **Accessibility & Privacy**| 15% | VoiceOver/TalkBack labels, roles, minimum 44px targets, EXIF stripping, and "Delete My Data" action. |
| **Testing Suite** | 15% | ≥ 10 passing tests across utils and screens; ≥ 70% statement coverage report. |
| **EAS Build & Branding** | 10% | Custom 1024×1024 icon, splash screen, valid bundle identifier, successful EAS build link. |
| **Device Evidence** | 10% | Portrait screenshot with status bar, MP4 flow recording, completed Device Notes section. |

---

## ❓ Frequently Asked Questions & Troubleshooting

### Q: `npm audit` warns about 25 vulnerabilities! Should I run `npm audit fix --force`?
> 🛑 **NEVER run `npm audit fix --force`!**  
> Those advisories live in Expo's desktop build tooling (like Metro/Babel) and are not shipped to the mobile device. Running `--force` pulls incompatible React and React Native versions, breaking your Expo SDK 57 installation. If you ran it by mistake, see `TROUBLESHOOTING.md` to reinstall.

### Q: Why does my camera show a black screen?
> 1. Ensure you granted camera permissions when prompted.  
> 2. On standard simulators/emulators, native camera feeds are not simulated. Always test the Camera tab on a real phone via Expo Go or an EAS build.

### Q: My tests fail with `ReferenceError: Cannot access 'AsyncStorage' before initialization`.
> Make sure `jest.mock('@react-native-async-storage/async-storage')` is declared at the top of your test file *before* importing modules that use it. Always call `jest.clearAllMocks()` in `beforeEach()`.

### Q: EAS Build fails on iOS asking for an Apple Developer Account.
> If the student does not have a paid Apple Developer Membership ($99/yr), build for Android instead:  
> `eas build --profile preview --platform android`  
> This outputs a signed `.apk` file that installs directly on any Android device!
