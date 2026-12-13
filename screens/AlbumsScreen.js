/**
 * Albums Screen - "Olivia's Journal" Profile & Portfolio Screen
 *
 * Requirements:
 * - Light pink background with pure white bubbles
 * - Smaller, crisp portfolio image cards in responsive Pinterest columns
 * - Word-only social media links (Instagram, Snapchat, TikTok, YouTube, Pinterest)
 * - Simplified "+ New Album" modal with two choices: "Look in Files" and Visibility ("Public Feed" / "Private Feed")
 * - Private items show a 🔒 lock in the corner and stay off the public feed
 * - Public items appear on the Nailify feed
 * - Deleting an item deletes only that one image from profile and feed
 */

import React, { useState, useEffect, useCallback, memo } from 'react';
import {
  View,
  FlatList,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  useWindowDimensions,
  Platform,
  ScrollView,
  Linking,
} from 'react-native';
import { PhotoStorage } from '../utils/PhotoStorage';
import { ImageOptimizer } from '../utils/ImageOptimizer';

// Local bundled images for Olivia Pent's 6 nail art sets (private by default, not on feed yet)
export const LOCAL_OLIVIA_ASSETS = {
  'olivia-navy-stars-1': require('../assets/feed/navy-gold-stars.jpg'),
  'olivia-retro-tips-2': require('../assets/feed/retro-dot-stripe-tips.jpg'),
  'olivia-dainty-florals-3': require('../assets/feed/dainty-blue-florals.jpg'),
  'olivia-puppy-dango-4': require('../assets/feed/3d-puppy-dango.jpg'),
  'olivia-starry-stripes-5': require('../assets/feed/starry-pop-stripes.jpg'),
  'olivia-primary-dots-6': require('../assets/feed/primary-pop-dots.jpg'),
  'asset://navy-gold-stars': require('../assets/feed/navy-gold-stars.jpg'),
  'asset://retro-dot-stripe-tips': require('../assets/feed/retro-dot-stripe-tips.jpg'),
  'asset://dainty-blue-florals': require('../assets/feed/dainty-blue-florals.jpg'),
  'asset://3d-puppy-dango': require('../assets/feed/3d-puppy-dango.jpg'),
  'asset://starry-pop-stripes': require('../assets/feed/starry-pop-stripes.jpg'),
  'asset://primary-pop-dots': require('../assets/feed/primary-pop-dots.jpg'),
};

// Olivia Pent's initial portfolio works (kept private on her profile, off feed until published)
export const DEFAULT_OLIVIA_WORKS = [
  {
    id: 'olivia-navy-stars-1',
    name: 'Navy & Gold Stars',
    title: 'Navy & Gold Stars',
    uri: 'asset://navy-gold-stars',
    photoCount: 1,
    isPrivate: true,
    aspectRatio: 1.3333,
  },
  {
    id: 'olivia-retro-tips-2',
    name: 'Retro Dot & Stripe Tips',
    title: 'Retro Dot & Stripe Tips',
    uri: 'asset://retro-dot-stripe-tips',
    photoCount: 1,
    isPrivate: true,
    aspectRatio: 0.75,
  },
  {
    id: 'olivia-dainty-florals-3',
    name: 'Dainty Blue Florals',
    title: 'Dainty Blue Florals',
    uri: 'asset://dainty-blue-florals',
    photoCount: 1,
    isPrivate: true,
    aspectRatio: 0.75,
  },
  {
    id: 'olivia-puppy-dango-4',
    name: '3D Puppy & Dango Charms',
    title: '3D Puppy & Dango Charms',
    uri: 'asset://3d-puppy-dango',
    photoCount: 1,
    isPrivate: true,
    aspectRatio: 0.75,
  },
  {
    id: 'olivia-starry-stripes-5',
    name: 'Starry Pop Stripes',
    title: 'Starry Pop Stripes',
    uri: 'asset://starry-pop-stripes',
    photoCount: 1,
    isPrivate: true,
    aspectRatio: 0.75,
  },
  {
    id: 'olivia-primary-dots-6',
    name: 'Primary Pop Dots',
    title: 'Primary Pop Dots',
    uri: 'asset://primary-pop-dots',
    photoCount: 1,
    isPrivate: true,
    aspectRatio: 0.95,
  },
];

// Device storage sample presets (used when native/non-web tests pick from files)
export const SAMPLE_STORAGE_FILES = [
  {
    id: 'file-1',
    name: 'navy_gold_stars.jpg',
    title: 'Navy & Gold Stars',
    uri: 'asset://navy-gold-stars',
  },
  {
    id: 'file-2',
    name: 'primary_pop_dots.jpg',
    title: 'Primary Pop Dots',
    uri: 'asset://primary-pop-dots',
  },
];

// Real social media destinations for Olivia (word links: Instagram, Snapchat, etc.)
export const OLIVIA_SOCIAL_LINKS = [
  {
    platform: 'Instagram',
    label: 'Instagram',
    url: 'https://www.instagram.com/nailsbyolivia',
  },
  {
    platform: 'Snapchat',
    label: 'Snapchat',
    url: 'https://www.snapchat.com/add/nailsbyolivia',
  },
  {
    platform: 'TikTok',
    label: 'TikTok',
    url: 'https://www.tiktok.com/@nailsbyolivia',
  },
  {
    platform: 'YouTube',
    label: 'YouTube',
    url: 'https://www.youtube.com/@nailsbyolivia',
  },
  {
    platform: 'Pinterest',
    label: 'Pinterest',
    url: 'https://www.pinterest.com/nailsbyolivia',
  },
];

export const AlbumCard = memo(({ item, onPress, cardWidthPct, imageHeight }) => {
  const imageSource =
    item.imageSource ||
    LOCAL_OLIVIA_ASSETS[item.id] ||
    LOCAL_OLIVIA_ASSETS[item.uri] ||
    (typeof item.uri === 'string' ? { uri: item.uri } : item.uri) ||
    LOCAL_OLIVIA_ASSETS['olivia-navy-stars-1'];

  return (
    <TouchableOpacity
      style={[styles.gridCard, cardWidthPct ? { width: cardWidthPct } : null]}
      onPress={() => onPress(item)}
      activeOpacity={0.8}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`Nail art titled ${item.name || item.title}, containing ${item.photoCount || 1} photos`}
      accessibilityHint="Double tap to edit, change privacy, or delete photo"
    >
      <View
        style={[
          styles.gridImageWrapper,
          imageHeight ? { height: imageHeight } : null,
        ]}
      >
        <Image
          source={imageSource}
          style={styles.gridImage}
          resizeMode="cover"
          resizeMethod="resize"
          fadeDuration={0}
        />
        {item.isPrivate ? (
          <View
            style={styles.privateLockBadge}
            accessible={true}
            accessibilityLabel="Private photo"
          >
            <Text style={styles.privateLockIcon}>🔒</Text>
          </View>
        ) : null}
      </View>
      <Text style={styles.gridCaption} numberOfLines={1}>
        {item.name || item.title || 'Untitled'}
      </Text>
      {item.photoCount !== undefined ? (
        <Text style={styles.gridSubtext}>
          {item.photoCount} {item.photoCount === 1 ? 'photo' : 'photos'}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
});

AlbumCard.displayName = 'AlbumCard';

export default function AlbumsScreen({ navigation }) {
  const { width: windowWidth } = useWindowDimensions();
  // Compact multi-column sizing for profile works
  const numColumns =
    windowWidth >= 1200 ? 5 : windowWidth >= 900 ? 4 : windowWidth >= 600 ? 3 : 2;
  const cardWidthPct =
    numColumns === 5
      ? '18.6%'
      : numColumns === 4
      ? '23.6%'
      : numColumns === 3
      ? '31.8%'
      : '48.2%';
  const compactImageHeight = numColumns >= 4 ? 155 : 145;

  const [albums, setAlbums] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newAlbumName, setNewAlbumName] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [newIsPrivate, setNewIsPrivate] = useState(false); // false = Public Feed, true = Private Feed

  // Manage Photo Modal State (Privacy, Edit, Delete)
  const [managedItem, setManagedItem] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');

  // Load albums from storage (seeding Olivia's 6 private works on first launch)
  const loadAlbumsAndPhotos = useCallback(async () => {
    try {
      if (typeof PhotoStorage.seedOliviaPortfolio === 'function') {
        await PhotoStorage.seedOliviaPortfolio(DEFAULT_OLIVIA_WORKS);
      }
      const storedAlbums =
        typeof PhotoStorage.getAlbums === 'function'
          ? await PhotoStorage.getAlbums()
          : [];
      setAlbums(storedAlbums || []);
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Reload when screen gains focus
  useEffect(() => {
    loadAlbumsAndPhotos();
    const unsubscribe = navigation?.addListener?.('focus', loadAlbumsAndPhotos);
    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [navigation, loadAlbumsAndPhotos]);

  // Choice 1: Look in Files (shared high-quality picker helper)
  const handleLookInFiles = useCallback(() => {
    const preset = SAMPLE_STORAGE_FILES[0];
    ImageOptimizer.pickImageFromFiles(
      (picked) => {
        setSelectedFile({ name: picked.name, uri: picked.uri });
        if (!newAlbumName.trim()) {
          setNewAlbumName(picked.title);
        }
      },
      { name: preset.name, title: preset.title, uri: preset.uri }
    );
  }, [newAlbumName]);

  // Create album handler (TODO 2e) with Public/Private Feed option
  const handleCreateAlbum = async () => {
    const trimmed = newAlbumName.trim();
    if (!trimmed) {
      Alert.alert('Validation Error', 'Please enter an album name.');
      return;
    }

    const created = await PhotoStorage.createAlbum(trimmed);
    if (created) {
      const chosenUri = selectedFile?.uri || DEFAULT_OLIVIA_WORKS[0].uri;
      const feedPhotoId = `profile-${created.id}`;

      if (typeof PhotoStorage.updateAlbum === 'function') {
        await PhotoStorage.updateAlbum(created.id, {
          photoCount: 1,
          isPrivate: newIsPrivate,
          uri: chosenUri,
          feedPhotoId,
        });
      }

      if (!newIsPrivate && typeof PhotoStorage.savePhoto === 'function') {
        await PhotoStorage.savePhoto({
          id: feedPhotoId,
          uri: chosenUri,
          title: trimmed,
          author: 'Olivia Pent',
          description: 'Shared from Olivia’s Journal.',
          albumId: created.id,
          likes: 1,
          comments: 0,
        });
      }

      setNewAlbumName('');
      setSelectedFile(null);
      setNewIsPrivate(false);
      setModalVisible(false);
      await loadAlbumsAndPhotos();
    }
  };

  // Click on an album card -> Manage (Public/Private, Edit, Delete)
  const handleAlbumPress = useCallback((item) => {
    setManagedItem(item);
    setEditTitle(item.name || item.title || '');
    setIsEditing(false);
  }, []);

  // Toggle Public Feed / Private Feed for an existing profile item
  const handleTogglePrivacy = async () => {
    if (!managedItem) return;
    const nextPrivate = !managedItem.isPrivate;
    const feedPhotoId = managedItem.feedPhotoId || `profile-${managedItem.id}`;

    if (typeof PhotoStorage.updateAlbum === 'function') {
      await PhotoStorage.updateAlbum(managedItem.id, {
        isPrivate: nextPrivate,
        feedPhotoId,
      });
    }

    if (nextPrivate) {
      if (typeof PhotoStorage.deletePhoto === 'function') {
        await PhotoStorage.deletePhoto(feedPhotoId);
      }
    } else if (typeof PhotoStorage.savePhoto === 'function') {
      await PhotoStorage.savePhoto({
        id: feedPhotoId,
        uri: managedItem.uri || DEFAULT_OLIVIA_WORKS[0].uri,
        title: managedItem.name || managedItem.title || 'Olivia Nail Design',
        author: 'Olivia Pent',
        description: 'Shared from Olivia’s Journal.',
        aspectRatio: managedItem.aspectRatio,
        albumId: managedItem.id,
        likes: 1,
        comments: 0,
      });
    }

    setAlbums((prev) =>
      prev.map((a) =>
        a.id === managedItem.id ? { ...a, isPrivate: nextPrivate, feedPhotoId } : a
      )
    );
    setManagedItem((prev) =>
      prev ? { ...prev, isPrivate: nextPrivate, feedPhotoId } : null
    );
  };

  // Delete ONLY the single selected item
  const handleFleetPhoto = async () => {
    if (!managedItem) return;
    const targetId = managedItem.id;
    const feedPhotoId = managedItem.feedPhotoId;
    const targetTitle = managedItem.name || managedItem.title || 'Photo';

    const doDelete = async () => {
      try {
        if (targetId && typeof PhotoStorage.deleteAlbum === 'function') {
          await PhotoStorage.deleteAlbum(targetId);
        }
        if (targetId && typeof PhotoStorage.deletePhoto === 'function') {
          await PhotoStorage.deletePhoto(targetId);
        }
        if (
          feedPhotoId &&
          feedPhotoId !== targetId &&
          typeof PhotoStorage.deletePhoto === 'function'
        ) {
          await PhotoStorage.deletePhoto(feedPhotoId);
        }
      } catch (err) {
        console.error('Delete photo error:', err);
      }
      setAlbums((prev) => prev.filter((a) => a.id !== targetId));
      setManagedItem(null);
    };

    if (Platform.OS === 'web') {
      await doDelete();
      return;
    }

    Alert.alert(
      'Delete Photo',
      `Are you sure you want to delete "${targetTitle}" from your profile?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Fleet / Delete',
          style: 'destructive',
          onPress: doDelete,
        },
      ]
    );
  };

  // Save Edit handler
  const handleSaveEdit = async () => {
    if (!managedItem || !editTitle.trim()) return;
    const newName = editTitle.trim();
    if (typeof PhotoStorage.updateAlbum === 'function') {
      await PhotoStorage.updateAlbum(managedItem.id, {
        name: newName,
        title: newName,
      });
    }
    setAlbums((prev) =>
      prev.map((a) =>
        a.id === managedItem.id ? { ...a, name: newName, title: newName } : a
      )
    );
    setIsEditing(false);
    setManagedItem(null);
  };

  // Real social media link opener
  const handleSocialPress = async (platform, url) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(platform, `Opening Olivia's ${platform}: ${url}`);
      }
    } catch (err) {
      Alert.alert(platform, `Opening Olivia's ${platform}: ${url}`);
    }
  };

  const renderAlbum = useCallback(
    ({ item }) => (
      <AlbumCard
        item={item}
        onPress={handleAlbumPress}
        cardWidthPct={cardWidthPct}
        imageHeight={compactImageHeight}
      />
    ),
    [handleAlbumPress, cardWidthPct, compactImageHeight]
  );

  const keyExtractor = useCallback((item) => item.id, []);

  // Header component with Olivia's profile in a clean white bubble
  const renderHeader = () => (
    <View style={styles.headerWrapper}>
      <Text style={styles.headerTitle}>Olivia’s Journal</Text>

      <View style={styles.whiteProfileBox}>
        <View style={styles.profileRow}>
          <View
            style={styles.avatarLightBlueCircle}
            accessible={true}
            accessibilityLabel="Olivia Pent light blue profile circle"
          />

          <View style={styles.profileDetails}>
            <Text style={styles.profileName}>Olivia Pent</Text>
            <Text style={styles.profileBio}>
              Hello! I have a nail salon at 31st street boulevard called NailsbyOlivia
            </Text>

            <View style={styles.socialRow}>
              {OLIVIA_SOCIAL_LINKS.map((item) => (
                <TouchableOpacity
                  key={item.platform}
                  style={styles.socialWordBtn}
                  onPress={() => handleSocialPress(item.platform, item.url)}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.platform} profile`}
                >
                  <Text style={styles.socialWordText}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.toolbar}>
          <TouchableOpacity
            style={styles.actionPill}
            onPress={() => {
              setNewAlbumName('');
              setSelectedFile(null);
              setNewIsPrivate(false);
              setModalVisible(true);
            }}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Create new album"
          >
            <Text style={styles.actionPillText}>+ New Album</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {albums.length === 0 ? (
        <View style={styles.container}>
          {renderHeader()}
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyIcon}>📁</Text>
            <Text style={styles.emptyText}>No albums yet!</Text>
            <Text style={styles.emptyHint}>
              Tap + New Album above to add nail photos to Olivia’s profile.
            </Text>
          </View>
        </View>
      ) : (
        <FlatList
          key={`profile-grid-${numColumns}`}
          ListHeaderComponent={renderHeader}
          data={albums}
          renderItem={renderAlbum}
          keyExtractor={keyExtractor}
          numColumns={numColumns}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.columnWrapper}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          updateCellsBatchingPeriod={50}
          initialNumToRender={10}
        />
      )}

      {/* 1. Simplified Create Album Modal: Choice 1 (Look in Files) + Choice 2 (Public/Private Feed) */}
      <Modal
        visible={modalVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Create New Album</Text>

            <TextInput
              style={styles.input}
              placeholder="Album title (e.g., Landscapes, Architecture)"
              value={newAlbumName}
              onChangeText={setNewAlbumName}
              placeholderTextColor="#9ca3af"
              autoFocus={true}
              accessible={true}
              accessibilityLabel="Album name input"
            />

            {/* Choice 1: Look in Files */}
            <TouchableOpacity
              style={styles.lookInFilesBtn}
              onPress={handleLookInFiles}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Look in Files"
            >
              <Text style={styles.lookInFilesText}>
                {selectedFile
                  ? `📁 Selected: ${selectedFile.name}`
                  : '📁 Look in Files'}
              </Text>
            </TouchableOpacity>

            {/* Choice 2: Visibility (Public Feed or Private Feed) */}
            <View style={styles.visibilityRow}>
              <TouchableOpacity
                style={[
                  styles.visibilityBtn,
                  !newIsPrivate && styles.visibilityBtnActive,
                ]}
                onPress={() => setNewIsPrivate(false)}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Public Feed"
              >
                <Text
                  style={[
                    styles.visibilityText,
                    !newIsPrivate && styles.visibilityTextActive,
                  ]}
                >
                  🌐 Public Feed
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.visibilityBtn,
                  newIsPrivate && styles.visibilityBtnActive,
                ]}
                onPress={() => setNewIsPrivate(true)}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Private Feed"
              >
                <Text
                  style={[
                    styles.visibilityText,
                    newIsPrivate && styles.visibilityTextActive,
                  ]}
                >
                  🔒 Private Feed
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalRow}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => {
                  setNewAlbumName('');
                  setSelectedFile(null);
                  setModalVisible(false);
                }}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Cancel album creation"
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalBtn, styles.confirmBtn]}
                onPress={handleCreateAlbum}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Confirm album creation"
              >
                <Text style={styles.confirmBtnText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 2. Manage Photo Modal: Privacy, Edit, Delete */}
      <Modal
        visible={!!managedItem}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setManagedItem(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.manageBox}>
            <Text style={styles.manageTitle}>manage photo</Text>
            <Text style={styles.manageSubtitle}>
              {managedItem?.name || managedItem?.title}
            </Text>

            {isEditing ? (
              <View style={styles.editSection}>
                <TextInput
                  style={styles.editInput}
                  value={editTitle}
                  onChangeText={setEditTitle}
                  placeholder="Enter new title..."
                  placeholderTextColor="#9ca3af"
                  autoFocus={true}
                />
                <View style={styles.editBtnRow}>
                  <TouchableOpacity
                    style={[styles.manageBtn, styles.cancelBtn]}
                    onPress={() => setIsEditing(false)}
                  >
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.manageBtn, styles.confirmBtn]}
                    onPress={handleSaveEdit}
                  >
                    <Text style={styles.confirmBtnText}>Save</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <View style={styles.manageActionsStack}>
                <TouchableOpacity
                  style={[styles.manageActionBtn, styles.privacyActionBtn]}
                  onPress={handleTogglePrivacy}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel={
                    managedItem?.isPrivate ? 'Make public on feed' : 'Make private'
                  }
                >
                  <Text style={styles.privacyActionText}>
                    {managedItem?.isPrivate
                      ? '🌐 Make Public Feed'
                      : '🔒 Make Private Feed'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.manageActionBtn, styles.editActionBtn]}
                  onPress={() => setIsEditing(true)}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel="Edit photo"
                >
                  <Text style={styles.editActionText}>✏️ Edit Photo Title</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.manageActionBtn, styles.fleetActionBtn]}
                  onPress={handleFleetPhoto}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel="Fleet or delete photo"
                >
                  <Text style={styles.fleetActionText}>🗑️ Fleet (Delete) Photo</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.manageActionBtn, styles.cancelBtn]}
                  onPress={() => setManagedItem(null)}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel="Close dialog"
                >
                  <Text style={styles.cancelBtnText}>Close</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFD6E7',
  },
  listContent: {
    paddingBottom: 28,
    backgroundColor: '#FFD6E7',
  },
  columnWrapper: {
    paddingHorizontal: 14,
    justifyContent: 'flex-start',
    gap: 10,
  },
  headerWrapper: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 6,
    backgroundColor: '#FFD6E7',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#000000',
    letterSpacing: -0.5,
    marginBottom: 12,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  whiteProfileBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
    marginBottom: 14,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarLightBlueCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#99E6FF', // Clean light blue circle avatar
    marginRight: 14,
  },
  profileDetails: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '900',
    color: '#000000',
    marginBottom: 3,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  profileBio: {
    fontSize: 12,
    color: '#374151',
    lineHeight: 16,
    marginBottom: 8,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  socialRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  socialWordBtn: {
    paddingVertical: 2,
  },
  socialWordText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: '#000000',
    textDecorationLine: 'underline',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  actionPill: {
    backgroundColor: '#000000',
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 12,
    minHeight: 38,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionPillText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  gridCard: {
    width: '48.2%',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 6,
    marginBottom: 12,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  gridImageWrapper: {
    width: '100%',
    height: 145,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#FFF0F5',
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  privateLockBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  privateLockIcon: {
    fontSize: 12,
  },
  gridCaption: {
    fontSize: 13.5,
    fontWeight: '800',
    color: '#000000',
    marginTop: 6,
    marginBottom: 1,
    paddingHorizontal: 4,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  gridSubtext: {
    fontSize: 11,
    color: '#6B7280',
    paddingHorizontal: 4,
    paddingBottom: 2,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    marginTop: 20,
    backgroundColor: '#FFD6E7',
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 6,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  emptyHint: {
    fontSize: 13.5,
    color: '#374151',
    textAlign: 'center',
    marginBottom: 14,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalBox: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#000000',
    marginBottom: 14,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    marginBottom: 12,
    color: '#000000',
    backgroundColor: '#F9FAFB',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  lookInFilesBtn: {
    backgroundColor: '#FFD6E7',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  lookInFilesText: {
    color: '#000000',
    fontWeight: '800',
    fontSize: 13.5,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  visibilityRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  visibilityBtn: {
    flex: 1,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  visibilityBtnActive: {
    borderColor: '#000000',
    backgroundColor: '#FFD6E7',
  },
  visibilityText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#6B7280',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  visibilityTextActive: {
    color: '#000000',
    fontWeight: '800',
  },
  modalRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalBtn: {
    minWidth: 84,
    minHeight: 44,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelBtn: {
    backgroundColor: '#F3F4F6',
  },
  cancelBtnText: {
    color: '#000000',
    fontWeight: '700',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  confirmBtn: {
    backgroundColor: '#000000',
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  manageBox: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    alignItems: 'center',
  },
  manageTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#000000',
    marginBottom: 4,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  manageSubtitle: {
    fontSize: 13.5,
    color: '#6B7280',
    marginBottom: 16,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  manageActionsStack: {
    width: '100%',
    gap: 10,
  },
  manageActionBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  privacyActionBtn: {
    backgroundColor: '#FFD6E7',
  },
  privacyActionText: {
    color: '#000000',
    fontWeight: '800',
    fontSize: 14,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  editActionBtn: {
    backgroundColor: '#000000',
  },
  editActionText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  fleetActionBtn: {
    backgroundColor: '#E60023',
  },
  fleetActionText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  editSection: {
    width: '100%',
  },
  editInput: {
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    marginBottom: 14,
    color: '#000000',
    backgroundColor: '#F9FAFB',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  editBtnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  manageBtn: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    minHeight: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
