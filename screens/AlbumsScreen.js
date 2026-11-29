/**
 * Albums Screen - "Olivia's Journal" Profile & Portfolio Screen
 *
 * Requirements:
 * - Profile section background: completely black (#000000)
 * - Only the top profile area is encadrée (framed) in a hot pink box
 * - Real social media links using Linking.openURL (Instagram, TikTok, YouTube, Pinterest, X, LinkedIn)
 * - Fleet / Delete photo immediately removes photo from album and storage
 * - "+ New Album": asks to look in "Files" or in "Images", lets user select items, and adds them into album
 * - Options to fleet or edit photo when clicked
 * - Font: Arial, lowercase minimalist styling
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
  Dimensions,
  Platform,
  ScrollView,
  Linking,
} from 'react-native';
import { PhotoStorage } from '../utils/PhotoStorage';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const GRID_ITEM_SIZE = (SCREEN_WIDTH - 48) / 2;

// Default starter portfolio works for Olivia from Figma
export const DEFAULT_OLIVIA_WORKS = [
  {
    id: 'snoopy-1',
    name: 'snoopy',
    title: 'snoopy',
    uri: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=500&q=80',
    photoCount: 1,
  },
  {
    id: 'spooky-2',
    name: 'spooky nails',
    title: 'spooky nails',
    uri: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=500&q=80',
    photoCount: 1,
  },
];

// Mock device storage files for "+ New Album" (Look in Files)
export const SAMPLE_STORAGE_FILES = [
  {
    id: 'file-1',
    name: 'nail_art_pastel.png',
    title: 'pastel clouds',
    size: '2.4 MB',
    uri: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=500&q=80',
  },
  {
    id: 'file-2',
    name: 'disco_french_render.jpg',
    title: 'disco french tip',
    size: '1.8 MB',
    uri: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=500&q=80',
  },
  {
    id: 'file-3',
    name: 'client_lookbook_4k.png',
    title: 'celestial chrome',
    size: '3.1 MB',
    uri: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=500&q=80',
  },
  {
    id: 'file-4',
    name: 'summer_glitter_art.jpeg',
    title: 'neon aura',
    size: '1.5 MB',
    uri: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=500&q=80',
  },
];

// Real social media destinations for Olivia
export const OLIVIA_SOCIAL_LINKS = [
  {
    platform: 'Instagram',
    icon: '📷',
    url: 'https://www.instagram.com/nailsbyolivia',
  },
  {
    platform: 'TikTok',
    icon: '🎵',
    url: 'https://www.tiktok.com/@nailsbyolivia',
  },
  {
    platform: 'YouTube',
    icon: '▶️',
    url: 'https://www.youtube.com/@nailsbyolivia',
  },
  {
    platform: 'Pinterest',
    icon: '📌',
    url: 'https://www.pinterest.com/nailsbyolivia',
  },
  {
    platform: 'X (Twitter)',
    icon: '𝕏',
    url: 'https://x.com/nailsbyolivia',
  },
  {
    platform: 'LinkedIn',
    icon: '💼',
    url: 'https://www.linkedin.com',
  },
];

export const AlbumCard = memo(({ item, onPress }) => {
  return (
    <TouchableOpacity
      style={styles.gridCard}
      onPress={() => onPress(item)}
      activeOpacity={0.8}
      accessible={true}
      accessibilityRole="button"
      accessibilityLabel={`Nail art titled ${item.name || item.title}, containing ${item.photoCount || 1} photos`}
      accessibilityHint="Double tap to edit or fleet photo"
    >
      <View style={styles.gridImageWrapper}>
        <Image
          source={{
            uri:
              item.uri ||
              'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?w=500&q=80',
          }}
          style={styles.gridImage}
          resizeMode="cover"
        />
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
  const [albums, setAlbums] = useState([]);
  const [availablePhotos, setAvailablePhotos] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newAlbumName, setNewAlbumName] = useState('');
  const [selectedPhotoIds, setSelectedPhotoIds] = useState([]);

  // Source selection in album creation: 'images' or 'files'
  const [sourceMode, setSourceMode] = useState('images'); // 'images' | 'files'

  // Detail / Manage Photo Modal State (Edit or Fleet)
  const [managedItem, setManagedItem] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');

  // Load albums and photos from storage
  const loadAlbumsAndPhotos = useCallback(async () => {
    try {
      const storedAlbums = typeof PhotoStorage.getAlbums === 'function'
        ? await PhotoStorage.getAlbums()
        : [];
      setAlbums(storedAlbums || []);
      const storedPhotos = typeof PhotoStorage.getPhotos === 'function'
        ? await PhotoStorage.getPhotos()
        : [];
      setAvailablePhotos(storedPhotos || []);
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

  // Seed default Olivia works if empty
  const handleLoadSampleWorks = async () => {
    for (const work of DEFAULT_OLIVIA_WORKS) {
      await PhotoStorage.createAlbum(work.name);
    }
    await loadAlbumsAndPhotos();
  };

  // Toggle selection of photo when building album
  const togglePhotoSelection = (photoId) => {
    setSelectedPhotoIds((prev) =>
      prev.includes(photoId)
        ? prev.filter((id) => id !== photoId)
        : [...prev, photoId]
    );
  };

  // Create album handler (TODO 2e)
  const handleCreateAlbum = async () => {
    const trimmed = newAlbumName.trim();
    if (!trimmed) {
      Alert.alert('Validation Error', 'Please enter an album name.');
      return;
    }

    const created = await PhotoStorage.createAlbum(trimmed);
    if (created) {
      // If user selected photos, associate them with album count
      if (selectedPhotoIds.length > 0) {
        created.photoCount = selectedPhotoIds.length;
      }
      setNewAlbumName('');
      setSelectedPhotoIds([]);
      setModalVisible(false);
      await loadAlbumsAndPhotos();
    }
  };

  // Click on a photo item -> Opens option to Edit or Fleet (Delete)
  const handleAlbumPress = useCallback((item) => {
    setManagedItem(item);
    setEditTitle(item.name || item.title || '');
    setIsEditing(false);
  }, []);

  // Fleet (Delete) Photo handler - Removes immediately from album and storage
  const handleFleetPhoto = async () => {
    if (!managedItem) return;
    const targetId = managedItem.id;
    const targetTitle = managedItem.name || managedItem.title || 'Photo';

    const doDelete = async () => {
      try {
        if (targetId && typeof PhotoStorage.deleteAlbum === 'function') {
          await PhotoStorage.deleteAlbum(targetId);
        }
        if (targetId && typeof PhotoStorage.deletePhoto === 'function') {
          await PhotoStorage.deletePhoto(targetId);
        }
      } catch (err) {
        console.error('Delete photo error:', err);
      }
      // Remove from album list and photo list immediately
      setAlbums((prev) => prev.filter((a) => a.id !== targetId));
      setAvailablePhotos((prev) => prev.filter((p) => p.id !== targetId));
      setManagedItem(null);
    };

    if (Platform.OS === 'web') {
      // In web browser, Alert.alert buttons callbacks are ignored by react-native-web
      await doDelete();
      return;
    }

    Alert.alert(
      'Fleet Photo',
      `Are you sure you want to delete "${targetTitle}" from your album?`,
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
  const handleSaveEdit = () => {
    if (!managedItem || !editTitle.trim()) return;
    const newName = editTitle.trim();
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
    ({ item }) => <AlbumCard item={item} onPress={handleAlbumPress} />,
    [handleAlbumPress]
  );

  const keyExtractor = useCallback((item) => item.id, []);

  // Header component with Olivia's profile encadrée in a hot pink box
  const renderHeader = () => (
    <View style={styles.headerWrapper}>
      {/* Top Header Title in Arial */}
      <Text style={styles.headerTitle}>Olivia’s Journal</Text>

      {/* Profile area: Entire box is solid hot pink per user request */}
      <View style={styles.solidPinkProfileBox}>
        <View style={styles.profileRow}>
          {/* Round avatar with clean person icon */}
          <View style={styles.avatarRound}>
            <Image
              source={{
                uri: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&q=80',
              }}
              style={styles.avatarImg}
              accessibilityLabel="Portrait photo of Olivia Pent"
            />
          </View>

          <View style={styles.profileDetails}>
            <Text style={styles.profileName}>Olivia Pent</Text>
            <Text style={styles.profileBio}>
              Hello! I have a nail salon at 31st street boulevard called NailsbyOlivia
            </Text>

            {/* Real social media icons row */}
            <View style={styles.socialRow}>
              {OLIVIA_SOCIAL_LINKS.map((item) => (
                <TouchableOpacity
                  key={item.platform}
                  style={styles.socialBtn}
                  onPress={() => handleSocialPress(item.platform, item.url)}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel={`${item.platform} profile`}
                >
                  <Text style={styles.socialIcon}>{item.icon}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Toolbar: + New Album button */}
        <View style={styles.toolbar}>
          <TouchableOpacity
            style={styles.actionPill}
            onPress={() => {
              setNewAlbumName('');
              setSelectedPhotoIds([]);
              setSourceMode('images');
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
              Create an album or load sample works into Olivia’s portfolio.
            </Text>
            <TouchableOpacity
              style={styles.loadSampleBtn}
              onPress={handleLoadSampleWorks}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Load sample portfolio works"
            >
              <Text style={styles.loadSampleBtnText}>Load Figma Portfolio Works</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <FlatList
          ListHeaderComponent={renderHeader}
          data={albums}
          renderItem={renderAlbum}
          keyExtractor={keyExtractor}
          numColumns={2}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.columnWrapper}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          updateCellsBatchingPeriod={50}
          initialNumToRender={10}
        />
      )}

      {/* 1. Create Album Modal with "Look in Files" or "Look in Images" */}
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

            {/* Source Mode Toggle: Look in Images vs Look in Files */}
            <View style={styles.sourceSelectorRow}>
              <TouchableOpacity
                style={[
                  styles.sourceSelectorBtn,
                  sourceMode === 'images' && styles.sourceSelectorBtnActive,
                ]}
                onPress={() => setSourceMode('images')}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Look in Images"
              >
                <Text
                  style={[
                    styles.sourceSelectorText,
                    sourceMode === 'images' && styles.sourceSelectorTextActive,
                  ]}
                >
                  🖼️ Look in Images
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.sourceSelectorBtn,
                  sourceMode === 'files' && styles.sourceSelectorBtnActive,
                ]}
                onPress={() => setSourceMode('files')}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Look in Files"
              >
                <Text
                  style={[
                    styles.sourceSelectorText,
                    sourceMode === 'files' && styles.sourceSelectorTextActive,
                  ]}
                >
                  📁 Look in Files
                </Text>
              </TouchableOpacity>
            </View>

            {/* Selection heading */}
            <Text style={styles.selectPhotosHeading}>
              {sourceMode === 'images'
                ? `select photos from gallery (${selectedPhotoIds.length} selected):`
                : `select files from device storage (${selectedPhotoIds.length} selected):`}
            </Text>

            {/* Photos or Files Grid */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.photoPickerRow}
            >
              {sourceMode === 'images' ? (
                // Images view
                (availablePhotos.length > 0
                  ? availablePhotos
                  : DEFAULT_OLIVIA_WORKS
                ).map((p) => {
                  const isSelected = selectedPhotoIds.includes(p.id);
                  return (
                    <TouchableOpacity
                      key={p.id}
                      style={[
                        styles.pickerThumbWrapper,
                        isSelected && styles.pickerThumbSelected,
                      ]}
                      onPress={() => togglePhotoSelection(p.id)}
                    >
                      <Image
                        source={{ uri: p.uri }}
                        style={styles.pickerThumbImg}
                      />
                      {isSelected ? (
                        <View style={styles.checkBadge}>
                          <Text style={styles.checkBadgeText}>✓</Text>
                        </View>
                      ) : null}
                    </TouchableOpacity>
                  );
                })
              ) : (
                // Files view
                SAMPLE_STORAGE_FILES.map((f) => {
                  const isSelected = selectedPhotoIds.includes(f.id);
                  return (
                    <TouchableOpacity
                      key={f.id}
                      style={[
                        styles.pickerFileWrapper,
                        isSelected && styles.pickerFileSelected,
                      ]}
                      onPress={() => togglePhotoSelection(f.id)}
                    >
                      <Image
                        source={{ uri: f.uri }}
                        style={styles.pickerFileImg}
                      />
                      <View style={styles.pickerFileInfo}>
                        <Text style={styles.pickerFileName} numberOfLines={1}>
                          {f.name}
                        </Text>
                        <Text style={styles.pickerFileSize}>{f.size}</Text>
                      </View>
                      {isSelected ? (
                        <View style={styles.checkBadge}>
                          <Text style={styles.checkBadgeText}>✓</Text>
                        </View>
                      ) : null}
                    </TouchableOpacity>
                  );
                })
              )}
            </ScrollView>

            <View style={styles.modalRow}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.cancelBtn]}
                onPress={() => {
                  setNewAlbumName('');
                  setSelectedPhotoIds([]);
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

      {/* 2. Photo Actions Modal: Edit or Fleet (Delete) */}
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
    backgroundColor: '#000000', // Completely black background for profile section
  },
  listContent: {
    paddingBottom: 28,
    backgroundColor: '#000000',
  },
  columnWrapper: {
    paddingHorizontal: 16,
    justifyContent: 'space-between',
  },
  headerWrapper: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    backgroundColor: '#000000',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#FFFFFF', // Pure white against black background
    letterSpacing: -0.5,
    marginBottom: 14,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  // Top profile section: entire box is solid hot bubblegum pink
  solidPinkProfileBox: {
    backgroundColor: '#FF1493', // Entire box is solid hot pink
    borderRadius: 22,
    padding: 16,
    shadowColor: '#FF1493',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 8,
    marginBottom: 16,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  avatarRound: {
    width: 86,
    height: 86,
    borderRadius: 43,
    overflow: 'hidden',
    backgroundColor: '#000000',
    marginRight: 16,
    borderWidth: 2,
    borderColor: '#000000',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  profileDetails: {
    flex: 1,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '900',
    color: '#000000', // Crisp black on hot pink
    marginBottom: 4,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  profileBio: {
    fontSize: 12.5,
    color: '#111827', // Deep charcoal/black text on hot pink
    lineHeight: 17,
    marginBottom: 10,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  socialRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  socialBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#000000', // Black icon button on hot pink
    justifyContent: 'center',
    alignItems: 'center',
  },
  socialIcon: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginTop: 4,
  },
  actionPill: {
    backgroundColor: '#000000', // Black action pill on hot pink
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 12,
    minHeight: 40,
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
    width: GRID_ITEM_SIZE,
    marginBottom: 18,
  },
  gridImageWrapper: {
    width: '100%',
    height: GRID_ITEM_SIZE,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#18181B',
    borderWidth: 1.5,
    borderColor: '#27272A',
  },
  gridImage: {
    width: '100%',
    height: '100%',
  },
  gridCaption: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 8,
    marginBottom: 2,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  gridSubtext: {
    fontSize: 12,
    color: '#9CA3AF',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    marginTop: 24,
    backgroundColor: '#000000',
  },
  emptyIcon: {
    fontSize: 44,
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 6,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  emptyHint: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 16,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  loadSampleBtn: {
    backgroundColor: '#FF1493',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  loadSampleBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    padding: 20,
  },
  modalBox: {
    backgroundColor: '#121212',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1.5,
    borderColor: '#FF1493',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 14,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  input: {
    borderWidth: 1.5,
    borderColor: '#333333',
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    marginBottom: 14,
    color: '#FFFFFF',
    backgroundColor: '#1A1A1A',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  sourceSelectorRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 14,
  },
  sourceSelectorBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#1E1E1E',
    borderWidth: 1.5,
    borderColor: '#333333',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sourceSelectorBtnActive: {
    borderColor: '#FF1493',
    backgroundColor: 'rgba(255, 20, 147, 0.15)',
  },
  sourceSelectorText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#9CA3AF',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  sourceSelectorTextActive: {
    color: '#FF1493',
  },
  selectPhotosHeading: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#D1D5DB',
    marginBottom: 8,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  photoPickerRow: {
    flexDirection: 'row',
    marginBottom: 18,
    maxHeight: 88,
  },
  pickerThumbWrapper: {
    width: 68,
    height: 68,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 10,
    borderWidth: 2,
    borderColor: '#333333',
  },
  pickerThumbSelected: {
    borderColor: '#FF1493',
    borderWidth: 3,
  },
  pickerThumbImg: {
    width: '100%',
    height: '100%',
  },
  pickerFileWrapper: {
    width: 96,
    height: 68,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 10,
    borderWidth: 2,
    borderColor: '#333333',
    backgroundColor: '#1C1C1E',
    padding: 6,
    justifyContent: 'space-between',
  },
  pickerFileSelected: {
    borderColor: '#FF1493',
    borderWidth: 2.5,
  },
  pickerFileImg: {
    width: '100%',
    height: 32,
    borderRadius: 6,
  },
  pickerFileInfo: {
    marginTop: 2,
  },
  pickerFileName: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#FFFFFF',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  pickerFileSize: {
    fontSize: 8.5,
    color: '#9CA3AF',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  checkBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#FF1493',
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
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
    backgroundColor: '#27272A',
  },
  cancelBtnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  confirmBtn: {
    backgroundColor: '#FF1493',
  },
  confirmBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  manageBox: {
    backgroundColor: '#121212',
    borderRadius: 24,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#FF1493',
  },
  manageTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
    marginBottom: 4,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  manageSubtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 18,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  manageActionsStack: {
    width: '100%',
    gap: 12,
  },
  manageActionBtn: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  editActionBtn: {
    backgroundColor: '#27272A',
  },
  editActionText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  fleetActionBtn: {
    backgroundColor: '#EF4444',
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
    borderColor: '#333333',
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    marginBottom: 14,
    color: '#FFFFFF',
    backgroundColor: '#1A1A1A',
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
