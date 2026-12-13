/**
 * PhotoCard Component - Nailify White Pinterest Pin Card
 *
 * Requirements:
 * - Pure white (#FFFFFF) bubble on light pink background
 * - Frameless image fitted edge-to-edge to its exact natural aspect ratio ("fits like a glove")
 * - Medium-sized author name larger than description text, no emojis
 * - Static description (does not change when clicked)
 * - Side-by-side pink buttons labeled "like" and "comment" (no heart/comment emojis)
 */

import React, { memo, useState, useCallback } from 'react';
import {
  View,
  Image,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';

// Kept exported for compatibility with existing imports/tests
export const NAIL_PALETTE = ['#FFFFFF'];

const PhotoCard = memo(({
  photo,
  item,
  index = 0,
  onPress,
  onAuthorPress,
  onCommentPress,
}) => {
  const currentPhoto = photo || item;

  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(currentPhoto?.likes || 14);
  const [imageAspectRatio, setImageAspectRatio] = useState(
    currentPhoto?.aspectRatio || 0.85
  );

  // Toggle like state
  const handleLike = useCallback(() => {
    setLiked((prev) => {
      const next = !prev;
      setLikeCount((c) => (next ? c + 1 : c - 1));
      return next;
    });
  }, []);

  // Fit the image container directly to the loaded image's natural aspect ratio
  const handleImageLoad = useCallback((event) => {
    const source = event?.nativeEvent?.source;
    if (source?.width && source?.height) {
      const ratio = source.width / source.height;
      setImageAspectRatio(Math.min(Math.max(ratio, 0.5), 1.8));
    }
  }, []);

  if (!currentPhoto) return null;

  const authorName = currentPhoto.author || 'Jessica Lee';
  const descriptionText =
    currentPhoto.description || 'Handcrafted nail art design.';
  const rawUri = currentPhoto.thumbnailUri || currentPhoto.uri;
  const resolvedSource =
    currentPhoto.imageSource ||
    (typeof rawUri === 'string' ? { uri: rawUri } : rawUri);

  return (
    <View style={styles.cardContainer}>
      {/* Top: Frameless edge-to-edge nail image fitted like a glove */}
      <TouchableOpacity
        style={[styles.imageWrapper, { aspectRatio: imageAspectRatio }]}
        onPress={() => onPress && onPress(currentPhoto)}
        activeOpacity={0.88}
        accessible={true}
        accessibilityRole="button"
        accessibilityLabel={`View full size of ${currentPhoto.title || 'Nail Art'}`}
      >
        <Image
          source={resolvedSource}
          style={styles.photo}
          resizeMode="cover"
          resizeMethod="resize"
          fadeDuration={0}
          onLoad={handleImageLoad}
        />
      </TouchableOpacity>

      {/* Bottom: White bubble details */}
      <View style={styles.infoSection}>
        {/* Author Name (medium size, larger than description) */}
        <TouchableOpacity
          style={styles.authorRow}
          onPress={() => onAuthorPress && onAuthorPress(currentPhoto)}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={`View profile of ${authorName}`}
        >
          <Text style={styles.authorName} numberOfLines={1}>
            {authorName}
          </Text>
        </TouchableOpacity>

        {/* Title */}
        <TouchableOpacity
          onPress={() => onPress && onPress(currentPhoto)}
          activeOpacity={0.8}
        >
          <Text style={styles.title} numberOfLines={1}>
            {currentPhoto.title || 'Disco Nails'}
          </Text>
        </TouchableOpacity>

        {/* Static Description */}
        <Text style={styles.description} numberOfLines={2}>
          {descriptionText}
        </Text>

        {/* Actions row: Pink buttons labeled "like" and "comment" side by side */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.pinkActionBtn, liked && styles.pinkActionBtnLiked]}
            onPress={handleLike}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={`Like button, ${likeCount} likes`}
          >
            <Text
              style={[
                styles.pinkActionText,
                liked && styles.pinkActionTextLiked,
              ]}
            >
              {liked ? `liked ${likeCount}` : `like ${likeCount}`}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.pinkActionBtn}
            onPress={() => onCommentPress && onCommentPress(currentPhoto)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Add comment"
          >
            <Text style={styles.pinkActionText}>
              {`comment ${currentPhoto.comments || 2}`}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
});

PhotoCard.displayName = 'PhotoCard';

const styles = StyleSheet.create({
  cardContainer: {
    width: '100%',
    backgroundColor: '#FFFFFF', // Pure white bubble
    borderRadius: 20,
    overflow: 'hidden', // Clips top image corners seamlessly with zero frame
    marginBottom: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  imageWrapper: {
    width: '100%',
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  infoSection: {
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 10,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  authorName: {
    fontSize: 14, // Medium size, larger than description
    fontWeight: '600',
    color: '#000000',
    letterSpacing: -0.2,
    flex: 1,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  title: {
    fontSize: 15,
    fontWeight: '900',
    color: '#000000',
    letterSpacing: -0.3,
    marginBottom: 2,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  description: {
    fontSize: 11, // Smaller than author name
    lineHeight: 15,
    color: '#374151',
    marginBottom: 8,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start', // Side by side
    gap: 8,
    flexWrap: 'wrap',
  },
  pinkActionBtn: {
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 14,
    backgroundColor: '#FFD6E7', // Soft pink button
    justifyContent: 'center',
    alignItems: 'center',
  },
  pinkActionBtnLiked: {
    backgroundColor: '#FF1493', // Hot pink when liked
  },
  pinkActionText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#000000',
    textTransform: 'lowercase',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  pinkActionTextLiked: {
    color: '#FFFFFF',
  },
});

export default PhotoCard;
