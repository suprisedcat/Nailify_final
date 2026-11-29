/**
 * Gallery Screen - "nailify" Feed Screen with Liquid Glass / Aura Aesthetic
 *
 * Requirements:
 * - Liquid glass / aura vibe background: luminous ethereal aura glows and glassmorphism
 * - Title: all lowercase "nailify", Arial, centered in header
 * - No camera icon on top right
 * - Multicolored boxes on black card items
 * - Clicking author opens random stylist profile modal
 * - Clicking comment opens real interactive comment modal
 * - Clicking photo opens detail modal with Delete & Close
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
  TextInput,
  Platform,
} from 'react-native';
import { PhotoStorage } from '../utils/PhotoStorage';
import PhotoCard from '../components/PhotoCard';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ITEM_HEIGHT = 154;

// Default starter posts from Figma design
export const DEFAULT_NAILIFY_POSTS = [
  {
    id: 'disco-nails-1',
    title: 'Disco Nails',
    author: 'Jessica Lee',
    description: 'Hand-sculpted disco glitter extensions with holographic shine.',
    uri: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=600&q=80',
    likes: 34,
    comments: 8,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'colorful-stripes-2',
    title: 'Colorful stripes',
    author: 'Bobby',
    description: 'Pastel almond nails with modern geometric line art.',
    uri: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=600&q=80',
    likes: 29,
    comments: 5,
    createdAt: new Date().toISOString(),
  },
];

// Pool of random profiles to display when clicking an author
export const RANDOM_PROFILES = [
  {
    name: 'Jessica Lee',
    handle: '@jessica_nails',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80',
    bio: 'NYC Certified Master Nail Artist. Specializing in Japanese 3D gel sculpts & iridescent chrome.',
    followers: '28.4K',
    posts: '142',
    rating: '5.0 ★',
  },
  {
    name: 'Bobby Vance',
    handle: '@bobby_extensions',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80',
    bio: 'Editorial fashion nail designer & Gel-X educator. London & Paris Fashion Week stylist.',
    followers: '41.9K',
    posts: '210',
    rating: '4.9 ★',
  },
  {
    name: 'Mia Takahashi',
    handle: '@mia_artisan',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&q=80',
    bio: 'Miniature hand-painted pop art, anime characters, and celestial gel designs.',
    followers: '19.2K',
    posts: '95',
    rating: '5.0 ★',
  },
  {
    name: 'Chloe Dupont',
    handle: '@chloe_luxenails',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=300&q=80',
    bio: 'Minimalist luxury French manicure artisan based in SoHo.',
    followers: '33.1K',
    posts: '178',
    rating: '4.9 ★',
  },
];

export default function GalleryScreen({ navigation }) {
  const [photos, setPhotos] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  // Random profile modal state
  const [activeProfile, setActiveProfile] = useState(null);

  // Comment modal state
  const [commentPhoto, setCommentPhoto] = useState(null);
  const [commentsMap, setCommentsMap] = useState({
    'disco-nails-1': ['Obsessed with this chrome shine! ✨', 'Booking an appointment immediately!'],
    'colorful-stripes-2': ['Those line strokes are perfection 🔥', 'What brushes do you use?'],
  });
  const [newCommentText, setNewCommentText] = useState('');

  // Load photos from persistent storage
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
    return () => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [navigation, loadPhotos]);

  // Seed default Figma posts if user opens with empty storage
  const handleLoadSampleFeed = async () => {
    for (const post of DEFAULT_NAILIFY_POSTS) {
      await PhotoStorage.savePhoto(post);
    }
    await loadPhotos();
  };

  // Pull-to-refresh handler (TODO 2d)
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadPhotos();
    setRefreshing(false);
  }, [loadPhotos]);

  // Memoize processed list data (Activity 18)
  const processedPhotos = useMemo(() => {
    return photos.map((photo) => ({
      ...photo,
      thumbnailUri: photo.uri,
    }));
  }, [photos]);

  // Detail view open (TODO 2c)
  const handlePhotoPress = useCallback((photo) => {
    setSelectedPhoto(photo);
  }, []);

  // Open Random Profile Modal
  const handleAuthorPress = useCallback((photo) => {
    const randomProfile =
      RANDOM_PROFILES[Math.floor(Math.random() * RANDOM_PROFILES.length)];
    setActiveProfile({
      ...randomProfile,
      name: photo?.author || randomProfile.name,
    });
  }, []);

  // Open Comment Modal
  const handleCommentPress = useCallback((photo) => {
    setCommentPhoto(photo);
    setNewCommentText('');
  }, []);

  // Add Comment handler
  const handleAddComment = () => {
    if (!newCommentText.trim() || !commentPhoto) return;
    const photoId = commentPhoto.id;
    setCommentsMap((prev) => ({
      ...prev,
      [photoId]: [...(prev[photoId] || []), newCommentText.trim()],
    }));
    setPhotos((prev) =>
      prev.map((p) =>
        p.id === photoId ? { ...p, comments: (p.comments || 0) + 1 } : p
      )
    );
    setNewCommentText('');
  };

  // Delete photo handler
  const handleDeletePhoto = useCallback(
    async (photoId) => {
      Alert.alert(
        'Delete Photo',
        'Are you sure you want to delete this photo?',
        [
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
        ]
      );
    },
    [loadPhotos]
  );

  const renderPhoto = useCallback(
    ({ item, index }) => (
      <PhotoCard
        item={item}
        index={index}
        onPress={handlePhotoPress}
        onAuthorPress={handleAuthorPress}
        onCommentPress={handleCommentPress}
      />
    ),
    [handlePhotoPress, handleAuthorPress, handleCommentPress]
  );

  const keyExtractor = useCallback((item) => item.id, []);

  // Fixed size layout calculation for 60fps fast scroll (Activity 18)
  const getItemLayout = useCallback(
    (data, index) => ({
      length: ITEM_HEIGHT,
      offset: ITEM_HEIGHT * index,
      index,
    }),
    []
  );

  return (
    <View style={styles.container}>
      {/* Header: All lowercase "nailify", Arial, centered on deep black background */}
      <View style={styles.headerCentered}>
        <Text style={styles.headerTitle}>nailify</Text>
      </View>

      {photos.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>💅</Text>
          <Text style={styles.emptyText}>No photos yet!</Text>
          <Text style={styles.emptyHint}>
            Tap below to load sample nail designs from the showcase.
          </Text>
          <TouchableOpacity
            style={styles.sampleFeedBtn}
            onPress={handleLoadSampleFeed}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Load sample Figma posts"
          >
            <Text style={styles.sampleFeedBtnText}>load sample posts</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={processedPhotos}
          renderItem={renderPhoto}
          keyExtractor={keyExtractor}
          contentContainerStyle={styles.listContent}
          refreshing={refreshing}
          onRefresh={onRefresh}
          // Performance optimizations from Activity 18
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          updateCellsBatchingPeriod={50}
          initialNumToRender={10}
          windowSize={5}
          getItemLayout={getItemLayout}
        />
      )}

      {/* 1. Full-Screen Detail Modal (TODO 2c) */}
      <Modal
        visible={!!selectedPhoto}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setSelectedPhoto(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            {selectedPhoto ? (
              <>
                <Image
                  source={{ uri: selectedPhoto.uri }}
                  style={styles.modalImage}
                  resizeMode="cover"
                />
                <View style={styles.modalInfoBox}>
                  <Text style={styles.modalAuthor}>
                    by {selectedPhoto.author || 'Jessica Lee'}
                  </Text>
                  <Text style={styles.modalTitle} numberOfLines={2}>
                    {selectedPhoto.title || 'Untitled Design'}
                  </Text>
                  <Text style={styles.modalDesc}>
                    {selectedPhoto.description || 'Handcrafted nail art design.'}
                  </Text>
                </View>
                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={[styles.btn, styles.deleteBtn]}
                    onPress={() => handleDeletePhoto(selectedPhoto.id)}
                    accessible={true}
                    accessibilityRole="button"
                    accessibilityLabel="Delete this photo"
                  >
                    <Text style={styles.btnText}>Delete</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.btn, styles.closeBtn]}
                    onPress={() => setSelectedPhoto(null)}
                    accessible={true}
                    accessibilityRole="button"
                    accessibilityLabel="Close photo viewer"
                  >
                    <Text style={styles.btnText}>Close</Text>
                  </TouchableOpacity>
                </View>
              </>
            ) : null}
          </View>
        </View>
      </Modal>

      {/* 2. Random Stylist Profile Modal */}
      <Modal
        visible={!!activeProfile}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setActiveProfile(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.profileModalBox}>
            {activeProfile ? (
              <>
                <View style={styles.profileHeaderRow}>
                  <Image
                    source={{ uri: activeProfile.avatar }}
                    style={styles.profileModalAvatar}
                  />
                  <View style={styles.profileHeaderText}>
                    <Text style={styles.profileModalName}>
                      {activeProfile.name}
                    </Text>
                    <Text style={styles.profileModalHandle}>
                      {activeProfile.handle}
                    </Text>
                    <View style={styles.profileStatsRow}>
                      <Text style={styles.profileStat}>
                        <Text style={styles.statBold}>{activeProfile.posts}</Text> posts
                      </Text>
                      <Text style={styles.profileStat}>
                        <Text style={styles.statBold}>{activeProfile.followers}</Text> followers
                      </Text>
                    </View>
                  </View>
                </View>

                <Text style={styles.profileModalBio}>{activeProfile.bio}</Text>

                <View style={styles.profileBadgeRow}>
                  <Text style={styles.profileBadge}>Nail Stylist</Text>
                  <Text style={styles.profileBadge}>Verified Artist</Text>
                  <Text style={styles.profileBadge}>{activeProfile.rating}</Text>
                </View>

                <TouchableOpacity
                  style={styles.profileCloseBtn}
                  onPress={() => setActiveProfile(null)}
                  accessible={true}
                  accessibilityRole="button"
                  accessibilityLabel="Close profile"
                >
                  <Text style={styles.profileCloseBtnText}>close profile</Text>
                </TouchableOpacity>
              </>
            ) : null}
          </View>
        </View>
      </Modal>

      {/* 3. Interactive Comment Modal */}
      <Modal
        visible={!!commentPhoto}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setCommentPhoto(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.commentModalBox}>
            <View style={styles.commentHeader}>
              <Text style={styles.commentModalTitle}>
                comments on {commentPhoto?.title || 'design'}
              </Text>
              <TouchableOpacity
                onPress={() => setCommentPhoto(null)}
                style={styles.commentCloseX}
              >
                <Text style={styles.commentCloseXText}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* List of comments */}
            <View style={styles.commentsList}>
              {((commentPhoto && commentsMap[commentPhoto.id]) || [
                'Stunning work! 💅',
                'Love the colors and shape so much!',
              ]).map((c, i) => (
                <View key={i} style={styles.commentBubble}>
                  <Text style={styles.commentAuthor}>@client_{i + 1}</Text>
                  <Text style={styles.commentText}>{c}</Text>
                </View>
              ))}
            </View>

            {/* Comment input row */}
            <View style={styles.commentInputRow}>
              <TextInput
                style={styles.commentTextInput}
                placeholder="Write a comment..."
                placeholderTextColor="#9ca3af"
                value={newCommentText}
                onChangeText={setNewCommentText}
              />
              <TouchableOpacity
                style={styles.commentPostBtn}
                onPress={handleAddComment}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Post comment"
              >
                <Text style={styles.commentPostBtnText}>Post</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000', // Pure black screen background
  },
  headerCentered: {
    paddingTop: Platform.OS === 'ios' ? 24 : 16,
    paddingBottom: 14,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
    borderBottomWidth: 1,
    borderBottomColor: '#1A1A1A',
  },
  headerTitle: {
    fontSize: 48,
    fontWeight: '900',
    color: '#FF1493', // Vibrant hot bubblegum pink
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
    textTransform: 'lowercase',
    letterSpacing: 2,
    textAlign: 'center',
  },
  listContent: {
    paddingVertical: 14,
    backgroundColor: '#000000',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
    backgroundColor: '#000000',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  emptyHint: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  sampleFeedBtn: {
    backgroundColor: '#000000',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 14,
    minHeight: 44,
    justifyContent: 'center',
  },
  sampleFeedBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
    textTransform: 'lowercase',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    alignItems: 'center',
    paddingBottom: 20,
  },
  modalImage: {
    width: '100%',
    height: 320,
  },
  modalInfoBox: {
    width: '100%',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  modalAuthor: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '600',
    marginBottom: 4,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '900',
    color: '#000000',
    marginBottom: 6,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  modalDesc: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  modalActions: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
  },
  btn: {
    minWidth: 110,
    minHeight: 44,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBtn: {
    backgroundColor: '#000000',
  },
  closeBtn: {
    backgroundColor: '#374151',
  },
  btnText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  profileModalBox: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
  },
  profileHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  profileModalAvatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#000000',
  },
  profileHeaderText: {
    marginLeft: 14,
    flex: 1,
  },
  profileModalName: {
    fontSize: 20,
    fontWeight: '900',
    color: '#000000',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  profileModalHandle: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '600',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  profileStatsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 4,
  },
  profileStat: {
    fontSize: 12,
    color: '#4b5563',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  statBold: {
    fontWeight: '800',
    color: '#000000',
  },
  profileModalBio: {
    fontSize: 13.5,
    color: '#374151',
    lineHeight: 19,
    marginBottom: 14,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  profileBadgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18,
  },
  profileBadge: {
    backgroundColor: '#000000',
    color: '#FFFFFF',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    fontSize: 11,
    fontWeight: '700',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  profileCloseBtn: {
    backgroundColor: '#000000',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  profileCloseBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 14,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  commentModalBox: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 20,
    maxHeight: 480,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    paddingBottom: 10,
  },
  commentModalTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: '#000000',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
    textTransform: 'lowercase',
  },
  commentCloseX: {
    padding: 6,
  },
  commentCloseXText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
  },
  commentsList: {
    marginBottom: 16,
  },
  commentBubble: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#000000',
  },
  commentAuthor: {
    fontSize: 11,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 2,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  commentText: {
    fontSize: 13,
    color: '#374151',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  commentInputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  commentTextInput: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#000000',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: '#000000',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  commentPostBtn: {
    backgroundColor: '#000000',
    borderRadius: 12,
    paddingHorizontal: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  commentPostBtnText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 13,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
});
