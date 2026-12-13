/**
 * Gallery Screen - "nailify" Pinterest Feed Screen
 *
 * Requirements:
 * - Light pink background with pure white Pinterest-style bubbles
 * - Title: all lowercase "nailify", red Arial, centered in header
 * - No camera icon on top right
 * - Clicking author opens that consistent stylist profile modal
 * - Clicking comment opens real interactive comment modal
 * - Clicking photo opens detail modal fitting image size with Close button (no delete)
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
  useWindowDimensions,
  Modal,
  TextInput,
  Platform,
} from 'react-native';
import { PhotoStorage } from '../utils/PhotoStorage';
import { ImageOptimizer } from '../utils/ImageOptimizer';
import PhotoCard from '../components/PhotoCard';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const ITEM_HEIGHT = 360;

// Local bundled feed & Olivia asset lookup by ID or asset:// URI
export const LOCAL_FEED_ASSETS = {
  'lace-polka-dots-1': require('../assets/feed/lace-polka-dots.jpg'),
  'sage-pearl-drops-2': require('../assets/feed/sage-pearl-drops.jpg'),
  'sequin-bloom-gel-3': require('../assets/feed/sequin-bloom-gel.jpg'),
  'silver-chrome-tips-4': require('../assets/feed/silver-chrome-tips.jpg'),
  'crystal-dragonfly-set-5': require('../assets/feed/crystal-dragonfly-set.jpg'),
  'asset://lace-polka-dots': require('../assets/feed/lace-polka-dots.jpg'),
  'asset://sage-pearl-drops': require('../assets/feed/sage-pearl-drops.jpg'),
  'asset://sequin-bloom-gel': require('../assets/feed/sequin-bloom-gel.jpg'),
  'asset://silver-chrome-tips': require('../assets/feed/silver-chrome-tips.jpg'),
  'asset://crystal-dragonfly-set': require('../assets/feed/crystal-dragonfly-set.jpg'),
  'asset://navy-gold-stars': require('../assets/feed/navy-gold-stars.jpg'),
  'asset://retro-dot-stripe-tips': require('../assets/feed/retro-dot-stripe-tips.jpg'),
  'asset://dainty-blue-florals': require('../assets/feed/dainty-blue-florals.jpg'),
  'asset://3d-puppy-dango': require('../assets/feed/3d-puppy-dango.jpg'),
  'asset://starry-pop-stripes': require('../assets/feed/starry-pop-stripes.jpg'),
  'asset://primary-pop-dots': require('../assets/feed/primary-pop-dots.jpg'),
};

const LEGACY_FIGMA_IDS = new Set([
  'disco-nails-1',
  'colorful-stripes-2',
  'celestial-chrome-3',
  'soho-french-4',
  'snoopy-pop-5',
  'acid-aura-6',
]);

// IDs from Olivia's latest 6 photos that belong privately on her profile until made public
const MOVE_TO_PROFILE_IDS = new Set([
  'navy-gold-stars-6',
  'retro-dot-stripe-tips-7',
  'dainty-blue-florals-8',
  '3d-puppy-dango-9',
  'starry-pop-stripes-10',
  'primary-pop-dots-11',
]);

// Default Nailify feed posts (5 editorial pins; Olivia's 6 sets stay private on her profile)
export const DEFAULT_NAILIFY_POSTS = [
  {
    id: 'lace-polka-dots-1',
    title: 'Lace & Polka Dots',
    author: 'Jessica Lee',
    description: 'Delicate floral lace textures paired with dainty pearls and retro polka dots.',
    uri: 'asset://lace-polka-dots',
    aspectRatio: 0.8,
    likes: 42,
    comments: 8,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sage-pearl-drops-2',
    title: 'Sage & Pearl Drops',
    author: 'Bobby',
    description: 'Sheer sage, lilac, and champagne shimmer topped with silver sequins and 3D dew drops.',
    uri: 'asset://sage-pearl-drops',
    aspectRatio: 1.0485,
    likes: 37,
    comments: 5,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sequin-bloom-gel-3',
    title: 'Sequin Bloom Gel',
    author: 'Mia Takahashi',
    description: 'Clear sculpted nail art layered with pink, black, and iridescent flower sequins.',
    uri: 'asset://sequin-bloom-gel',
    aspectRatio: 0.7648,
    likes: 54,
    comments: 11,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'silver-chrome-tips-4',
    title: 'Silver Chrome Tips',
    author: 'Chloe Dupont',
    description: 'Minimalist sheer pink base accented with sculpted molten silver French tips.',
    uri: 'asset://silver-chrome-tips',
    aspectRatio: 0.666,
    likes: 63,
    comments: 9,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'crystal-dragonfly-set-5',
    title: 'Crystal Dragonfly Set',
    author: 'Olivia Pent',
    description: 'Pastel pink and buttercream tips studded with crystal dragonflies and floral gems.',
    uri: 'asset://crystal-dragonfly-set',
    aspectRatio: 0.751,
    likes: 71,
    comments: 14,
    createdAt: new Date().toISOString(),
  },
];

// Consistent artist profiles matched by author name when clicking a creator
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
    name: 'Bobby',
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
  {
    name: 'Olivia Pent',
    handle: '@NailsbyOlivia',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&q=80',
    bio: 'Founder of NailsbyOlivia on 31st street boulevard. Custom cartoon & statement nail art.',
    followers: '54.2K',
    posts: '264',
    rating: '5.0 ★',
  },
  {
    name: 'Marcus Chen',
    handle: '@marcus_auragel',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=80',
    bio: 'Airbrush aura specialist & sculpted jelly extension artist in Los Angeles.',
    followers: '22.7K',
    posts: '118',
    rating: '4.9 ★',
  },
];

export default function GalleryScreen({ navigation }) {
  const { width: windowWidth } = useWindowDimensions();
  const numColumns =
    windowWidth >= 1200 ? 5 : windowWidth >= 920 ? 4 : windowWidth >= 760 ? 3 : 2;
  const columnWidthPct =
    numColumns === 5
      ? '18.8%'
      : numColumns === 4
      ? '23.8%'
      : numColumns === 3
      ? '31.9%'
      : '48.2%';

  const [photos, setPhotos] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [modalAspectRatio, setModalAspectRatio] = useState(1);

  // Author profile modal state
  const [activeProfile, setActiveProfile] = useState(null);

  // Comment modal state
  const [commentPhoto, setCommentPhoto] = useState(null);
  const [commentsMap, setCommentsMap] = useState({
    'navy-gold-stars-6': ['Love the gold star accents with navy!', 'So clean and classy!'],
    'lace-polka-dots-1': ['The lace detailing is unreal!', 'Love those tiny pearl accents!'],
    'sage-pearl-drops-2': ['Those 3D dew drops look so glossy!', 'Need this sage shade ASAP!'],
  });
  const [newCommentText, setNewCommentText] = useState('');

  // Create Post from Files modal state (triggered by circular + button)
  const [createVisible, setCreateVisible] = useState(false);
  const [createTitle, setCreateTitle] = useState('');
  const [createFile, setCreateFile] = useState(null);
  const [createIsPrivate, setCreateIsPrivate] = useState(false);

  // Load photos from persistent storage, clean legacy Figma or Olivia private posts, and sync public Olivia works
  const loadPhotos = useCallback(async () => {
    try {
      let stored = await PhotoStorage.getPhotos();
      const hasMovedProfilePosts = stored.some((p) => MOVE_TO_PROFILE_IDS.has(p.id));
      const hasLegacyFigmaPosts = stored.some(
        (p) =>
          LEGACY_FIGMA_IDS.has(p.id) ||
          (typeof p.uri === 'string' && p.uri.includes('images.unsplash.com'))
      );

      if (hasLegacyFigmaPosts || hasMovedProfilePosts) {
        for (const item of stored) {
          if (
            LEGACY_FIGMA_IDS.has(item.id) ||
            MOVE_TO_PROFILE_IDS.has(item.id) ||
            (typeof item.uri === 'string' && item.uri.includes('images.unsplash.com'))
          ) {
            if (typeof PhotoStorage.deletePhoto === 'function') {
              await PhotoStorage.deletePhoto(item.id);
            }
          }
        }
        const remainingIds = new Set(stored.map((item) => item.id));
        if (hasLegacyFigmaPosts) {
          for (let i = DEFAULT_NAILIFY_POSTS.length - 1; i >= 0; i--) {
            const post = DEFAULT_NAILIFY_POSTS[i];
            if (!remainingIds.has(post.id) && typeof PhotoStorage.savePhoto === 'function') {
              await PhotoStorage.savePhoto(post);
            }
          }
        }
        stored = await PhotoStorage.getPhotos();
      }

      // Sync visibility with Olivia's Profile albums
      const storedAlbums =
        typeof PhotoStorage.getAlbums === 'function'
          ? await PhotoStorage.getAlbums()
          : [];
      const privateIds = new Set();
      const publicAlbums = [];
      for (const alb of storedAlbums || []) {
        const linkedId = alb.feedPhotoId || `profile-${alb.id}`;
        if (alb.isPrivate) {
          privateIds.add(alb.id);
          privateIds.add(linkedId);
        } else if (alb.uri) {
          publicAlbums.push({ ...alb, linkedId });
        }
      }

      const visibleStored = (stored || []).filter((p) => !privateIds.has(p.id));
      const existingIds = new Set(visibleStored.map((p) => p.id));
      const syncedFromProfile = publicAlbums
        .filter((alb) => !existingIds.has(alb.linkedId) && !existingIds.has(alb.id))
        .map((alb) => ({
          id: alb.linkedId,
          uri: alb.uri,
          title: alb.name || alb.title || 'Olivia Design',
          author: 'Olivia Pent',
          description: 'Shared from Olivia’s Journal.',
          likes: 1,
          comments: 0,
        }));

      setPhotos([...syncedFromProfile, ...visibleStored]);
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

  // Seed default Nailify posts in order so all 5 uploaded images appear in the feed
  const handleLoadSampleFeed = async () => {
    for (let i = DEFAULT_NAILIFY_POSTS.length - 1; i >= 0; i--) {
      await PhotoStorage.savePhoto(DEFAULT_NAILIFY_POSTS[i]);
    }
    await loadPhotos();
  };

  // Pull-to-refresh handler (TODO 2d)
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadPhotos();
    setRefreshing(false);
  }, [loadPhotos]);

  // Memoize processed list data (Activity 18) with consistent author & local asset resolution
  const processedPhotos = useMemo(() => {
    return photos.map((photo) => {
      const matchedDefault = DEFAULT_NAILIFY_POSTS.find(
        (d) => d.id === photo.id || d.title === photo.title
      );
      const imageSource =
        photo.imageSource ||
        LOCAL_FEED_ASSETS[photo.id] ||
        LOCAL_FEED_ASSETS[photo.uri] ||
        (matchedDefault ? LOCAL_FEED_ASSETS[matchedDefault.id] : undefined);
      return {
        ...photo,
        author: photo.author || matchedDefault?.author || 'Jessica Lee',
        description:
          photo.description ||
          matchedDefault?.description ||
          'Handcrafted nail art design.',
        aspectRatio: photo.aspectRatio || matchedDefault?.aspectRatio,
        imageSource,
        thumbnailUri: photo.uri,
      };
    });
  }, [photos]);

  // Detail view open (TODO 2c)
  const handlePhotoPress = useCallback((photo) => {
    setModalAspectRatio(photo?.aspectRatio || 1);
    setSelectedPhoto(photo);
  }, []);

  // Measure loaded detail image so it fits to its natural size
  const handleModalImageLoad = useCallback((event) => {
    const source = event?.nativeEvent?.source;
    if (source?.width && source?.height) {
      setModalAspectRatio(source.width / source.height);
    }
  }, []);

  // Open consistent author profile matching the clicked author name
  const handleAuthorPress = useCallback((photo) => {
    const targetAuthor = (photo?.author || 'Jessica Lee').trim();
    const matchedProfile =
      RANDOM_PROFILES.find(
        (p) =>
          p.name.toLowerCase() === targetAuthor.toLowerCase() ||
          p.name.toLowerCase().startsWith(targetAuthor.toLowerCase()) ||
          targetAuthor.toLowerCase().startsWith(p.name.toLowerCase())
      ) || {
        name: targetAuthor,
        handle: `@${targetAuthor.toLowerCase().replace(/\s+/g, '_')}`,
        avatar:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80',
        bio: `Featured Nailify nail artist — ${targetAuthor}.`,
        followers: '12.5K',
        posts: '48',
        rating: '5.0 ★',
      };
    setActiveProfile({
      ...matchedProfile,
      name: targetAuthor,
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

  // Pick a nail photo from user's files using shared high-quality picker
  const handlePickNailFile = useCallback(() => {
    ImageOptimizer.pickImageFromFiles(
      (picked) => {
        setCreateFile(picked);
        if (!createTitle.trim()) {
          setCreateTitle(picked.title);
        }
      },
      {
        name: 'my_nail_design.jpg',
        title: 'My Nail Design',
        uri: 'asset://navy-gold-stars',
        imageSource: LOCAL_FEED_ASSETS['navy-gold-stars-6'],
        aspectRatio: 1.3333,
      }
    );
  }, [createTitle]);

  // Submit new nail post from circle + button
  const handleSubmitCreatePost = async () => {
    const trimmedTitle = createTitle.trim();
    if (!trimmedTitle || !createFile?.uri) return;

    const createdAlbum =
      typeof PhotoStorage.createAlbum === 'function'
        ? await PhotoStorage.createAlbum(trimmedTitle)
        : null;
    const feedPhotoId = createdAlbum
      ? `profile-${createdAlbum.id}`
      : `post-${Date.now()}`;

    if (createdAlbum && typeof PhotoStorage.updateAlbum === 'function') {
      await PhotoStorage.updateAlbum(createdAlbum.id, {
        photoCount: 1,
        isPrivate: createIsPrivate,
        uri: createFile.uri,
        feedPhotoId,
      });
    }

    if (!createIsPrivate && typeof PhotoStorage.savePhoto === 'function') {
      await PhotoStorage.savePhoto({
        id: feedPhotoId,
        uri: createFile.uri,
        title: trimmedTitle,
        author: 'Olivia Pent',
        description: 'Added from my nail files.',
        aspectRatio: createFile.aspectRatio,
        likes: 1,
        comments: 0,
      });
    }

    setCreateTitle('');
    setCreateFile(null);
    setCreateIsPrivate(false);
    setCreateVisible(false);
    await loadPhotos();
  };

  const renderPhoto = useCallback(
    ({ item, index }) => (
      <View style={{ width: columnWidthPct }}>
        <PhotoCard
          item={item}
          index={index}
          onPress={handlePhotoPress}
          onAuthorPress={handleAuthorPress}
          onCommentPress={handleCommentPress}
        />
      </View>
    ),
    [handlePhotoPress, handleAuthorPress, handleCommentPress, columnWidthPct]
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
      {/* Header: All lowercase "nailify", red Arial centered on light pink background */}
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
          key={`pinterest-grid-${numColumns}`}
          data={processedPhotos}
          renderItem={renderPhoto}
          keyExtractor={keyExtractor}
          numColumns={numColumns}
          columnWrapperStyle={styles.columnWrapper}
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

      {/* 1. Full-Screen Detail Modal (view only, no delete button, fits image size) */}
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
                  source={
                    selectedPhoto.imageSource ||
                    (typeof selectedPhoto.uri === 'string'
                      ? { uri: selectedPhoto.uri }
                      : selectedPhoto.uri)
                  }
                  style={[styles.modalImage, { aspectRatio: modalAspectRatio }]}
                  resizeMode="cover"
                  resizeMethod="resize"
                  fadeDuration={0}
                  onLoad={handleModalImageLoad}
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

      {/* 4. Create Nail Post Modal (from Circle + button) */}
      <Modal
        visible={createVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setCreateVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.createModalBox}>
            <Text style={styles.createModalTitle}>add nail photo</Text>

            <TouchableOpacity
              style={styles.lookFilesBtn}
              onPress={handlePickNailFile}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Look in Files"
            >
              <Text style={styles.lookFilesBtnText}>
                {createFile ? `📁 ${createFile.name}` : '📁 Look in Files'}
              </Text>
            </TouchableOpacity>

            <TextInput
              style={styles.createTitleInput}
              placeholder="Nail design title..."
              placeholderTextColor="#9ca3af"
              value={createTitle}
              onChangeText={setCreateTitle}
              accessible={true}
              accessibilityLabel="New nail design title"
            />

            <View style={styles.visibilityRow}>
              <TouchableOpacity
                style={[
                  styles.visibilityBtn,
                  !createIsPrivate && styles.visibilityBtnActive,
                ]}
                onPress={() => setCreateIsPrivate(false)}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Public Feed"
              >
                <Text
                  style={[
                    styles.visibilityText,
                    !createIsPrivate && styles.visibilityTextActive,
                  ]}
                >
                  🌐 Public Feed
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.visibilityBtn,
                  createIsPrivate && styles.visibilityBtnActive,
                ]}
                onPress={() => setCreateIsPrivate(true)}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Private Feed"
              >
                <Text
                  style={[
                    styles.visibilityText,
                    createIsPrivate && styles.visibilityTextActive,
                  ]}
                >
                  🔒 Private Feed
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.createModalActions}>
              <TouchableOpacity
                style={styles.createCancelBtn}
                onPress={() => {
                  setCreateTitle('');
                  setCreateFile(null);
                  setCreateVisible(false);
                }}
              >
                <Text style={styles.createCancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.createSubmitBtn}
                onPress={handleSubmitCreatePost}
                accessible={true}
                accessibilityRole="button"
                accessibilityLabel="Post nail photo"
              >
                <Text style={styles.createSubmitText}>Add Photo</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Circular + Create Button floating on the feed */}
      <TouchableOpacity
        style={styles.createCircleBtn}
        onPress={() => {
          setCreateTitle('');
          setCreateFile(null);
          setCreateIsPrivate(false);
          setCreateVisible(true);
        }}
        activeOpacity={0.85}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel="Create nail post"
      >
        <Text style={styles.createCirclePlus}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFD6E7', // Light pink screen background
  },
  headerCentered: {
    paddingTop: Platform.OS === 'ios' ? 24 : 16,
    paddingBottom: 14,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFD6E7',
    borderBottomWidth: 1,
    borderBottomColor: '#FFC2DB',
  },
  headerTitle: {
    fontSize: 48,
    fontWeight: '900',
    color: '#E60023', // Vibrant red nailify title
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
    textTransform: 'lowercase',
    letterSpacing: 2,
    textAlign: 'center',
  },
  listContent: {
    paddingVertical: 14,
    paddingHorizontal: 12,
    backgroundColor: '#FFD6E7',
  },
  columnWrapper: {
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
    gap: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 28,
    backgroundColor: '#FFD6E7',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#000000',
    marginBottom: 8,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  emptyHint: {
    fontSize: 14,
    color: '#374151',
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
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    overflow: 'hidden',
    alignItems: 'center',
    paddingBottom: 20,
  },
  modalImage: {
    width: '100%',
    maxHeight: 420,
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
  closeBtn: {
    backgroundColor: '#000000',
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
  createCircleBtn: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#E60023',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 6,
  },
  createCirclePlus: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '700',
    lineHeight: 34,
    marginTop: -2,
  },
  createModalBox: {
    width: '100%',
    maxWidth: 390,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
  },
  createModalTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: '#000000',
    marginBottom: 14,
    textTransform: 'lowercase',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  lookFilesBtn: {
    backgroundColor: '#FFD6E7',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  lookFilesBtnText: {
    color: '#000000',
    fontWeight: '800',
    fontSize: 13.5,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  createTitleInput: {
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
  createModalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  createCancelBtn: {
    backgroundColor: '#F3F4F6',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    minHeight: 42,
    justifyContent: 'center',
  },
  createCancelText: {
    color: '#000000',
    fontWeight: '700',
  },
  createSubmitBtn: {
    backgroundColor: '#E60023',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    minHeight: 42,
    justifyContent: 'center',
  },
  createSubmitText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
});
