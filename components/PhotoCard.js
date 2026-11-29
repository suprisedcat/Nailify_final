/**
 * PhotoCard Component - Nailify Full-Card Colored Aura Gradient Box
 *
 * Requirements:
 * - App background is completely black
 * - The ENTIRE card (both the nail photo and description) is a single colored box
 * - Colored boxes have luminous aura gradients with the requested colors:
 *   Electric Blue, Hot Pink, Acid Lime, Digital Violet, Light Pink, Light Blue, Light Yellow
 * - Same colors are never next to each other
 * - Black icons, heart like toggle (🖤 -> ❤️), clickable randomizer description,
 *   clickable author profile, and clickable comment trigger.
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

// Aura gradient palettes requested by user (never same next to each other)
export const AURA_PALETTES = [
  {
    name: 'electric-blue',
    primary: '#00E5FF',
    glow1: '#70D6FF',
    glow2: '#8A2BE2',
    textColor: '#000000',
    subTextColor: '#111827',
  },
  {
    name: 'hot-pink',
    primary: '#FF1493',
    glow1: '#FF69B4',
    glow2: '#CCFF00',
    textColor: '#FFFFFF',
    subTextColor: '#F3F4F6',
  },
  {
    name: 'acid-lime',
    primary: '#CCFF00',
    glow1: '#00E5FF',
    glow2: '#FFE66D',
    textColor: '#000000',
    subTextColor: '#111827',
  },
  {
    name: 'digital-violet',
    primary: '#8A2BE2',
    glow1: '#A855F7',
    glow2: '#FF1493',
    textColor: '#FFFFFF',
    subTextColor: '#F3F4F6',
  },
  {
    name: 'light-pink',
    primary: '#FFB6C1',
    glow1: '#FF1493',
    glow2: '#FFE66D',
    textColor: '#000000',
    subTextColor: '#1F2937',
  },
  {
    name: 'light-blue',
    primary: '#70D6FF',
    glow1: '#00E5FF',
    glow2: '#CCFF00',
    textColor: '#000000',
    subTextColor: '#111827',
  },
  {
    name: 'light-yellow',
    primary: '#FFE66D',
    glow1: '#CCFF00',
    glow2: '#FF69B4',
    textColor: '#000000',
    subTextColor: '#1F2937',
  },
];

// Fallback for tests referencing NAIL_PALETTE
export const NAIL_PALETTE = AURA_PALETTES.map((p) => p.primary);

// Random nail descriptions pool
export const RANDOM_DESCRIPTIONS = [
  'Hand-sculpted 3D chrome gel extensions with celestial charms.',
  'Retro pastel swirls finished with high-gloss mirror topcoat.',
  'Velvet magnetic cat-eye polish with iridescent micro-glitter.',
  'Cyberpunk neon negative space lines on black stiletto tips.',
  'Airbrushed ombré aura gradient with diamond crystal accents.',
  'Y2K metallic bubble charms on sheer milky white almond nails.',
  'French tip illusion with hand-painted micro-florals and pearls.',
  'Glazed donut chrome sheen with holographic fairy dust glow.',
  'Spooky minimalist line-art sealed under matte protective glaze.',
  'Abstract jelly pop accents with sculpted clear water droplets.',
];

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
  const [description, setDescription] = useState(
    currentPhoto?.description || 'Hand-sculpted 3D chrome gel extensions.'
  );

  // Deterministic non-adjacent aura palette
  const palette = AURA_PALETTES[index % AURA_PALETTES.length];
  const textColor = palette.textColor;
  const subTextColor = palette.subTextColor;

  // Toggle like heart
  const handleLike = useCallback(() => {
    setLiked((prev) => {
      const next = !prev;
      setLikeCount((c) => (next ? c + 1 : c - 1));
      return next;
    });
  }, []);

  // Shuffle random description when clicked
  const handleRandomizeDescription = useCallback(() => {
    const nextDesc =
      RANDOM_DESCRIPTIONS[Math.floor(Math.random() * RANDOM_DESCRIPTIONS.length)];
    setDescription(nextDesc);
  }, []);

  if (!currentPhoto) return null;

  return (
    <View
      style={[
        styles.cardContainer,
        { backgroundColor: palette.primary },
        Platform.OS === 'web' && {
          backgroundImage: `linear-gradient(135deg, ${palette.primary} 0%, ${palette.glow1} 50%, ${palette.glow2} 100%)`,
        },
      ]}
    >
      {/* Internal aura gradient layers */}
      <View
        style={[
          styles.auraOrb1,
          { backgroundColor: palette.glow1 },
        ]}
      />
      <View
        style={[
          styles.auraOrb2,
          { backgroundColor: palette.glow2 },
        ]}
      />

      {/* Row containing nail image and description inside the colored box */}
      <View style={styles.cardContentRow}>
        {/* Left: Nail Image */}
        <TouchableOpacity
          style={styles.imageWrapper}
          onPress={() => onPress && onPress(currentPhoto)}
          activeOpacity={0.85}
          accessible={true}
          accessibilityRole="button"
          accessibilityLabel={`View full size of ${currentPhoto.title || 'Nail Art'}`}
        >
          <Image
            source={{ uri: currentPhoto.thumbnailUri || currentPhoto.uri }}
            style={styles.photo}
            resizeMode="cover"
          />
        </TouchableOpacity>

        {/* Right: Author, Title, Description, and Actions */}
        <View style={styles.infoSection}>
          {/* Author / Profile Row */}
          <TouchableOpacity
            style={styles.authorRow}
            onPress={() => onAuthorPress && onAuthorPress(currentPhoto)}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel={`View profile of ${currentPhoto.author || 'Jessica Lee'}`}
          >
            <View style={[styles.avatarCircle, { borderColor: textColor }]}>
              <Text style={[styles.avatarPersonIcon, { color: textColor }]}>👤</Text>
            </View>
            <Text
              style={[styles.authorName, { color: textColor }]}
              numberOfLines={1}
            >
              {currentPhoto.author || 'Jessica Lee'}
            </Text>
          </TouchableOpacity>

          {/* Title */}
          <TouchableOpacity
            onPress={() => onPress && onPress(currentPhoto)}
            activeOpacity={0.8}
          >
            <Text
              style={[styles.title, { color: textColor }]}
              numberOfLines={1}
            >
              {currentPhoto.title || 'Disco Nails'}
            </Text>
          </TouchableOpacity>

          {/* Description: Randomizes on click */}
          <TouchableOpacity
            onPress={handleRandomizeDescription}
            activeOpacity={0.7}
            accessible={true}
            accessibilityRole="button"
            accessibilityLabel="Shuffle description"
          >
            <Text
              style={[styles.description, { color: subTextColor }]}
              numberOfLines={2}
            >
              {description}
            </Text>
          </TouchableOpacity>

          {/* Actions row: Comment & Like Heart */}
          <View style={styles.actionsRow}>
            {/* Comment button */}
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => onCommentPress && onCommentPress(currentPhoto)}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel="Add comment"
            >
              <Text style={[styles.blackIcon, { color: textColor }]}>💬</Text>
              <Text style={[styles.actionCount, { color: textColor }]}>
                {currentPhoto.comments || 2}
              </Text>
            </TouchableOpacity>

            {/* Like Heart button: black heart unliked, colored heart when liked */}
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={handleLike}
              accessible={true}
              accessibilityRole="button"
              accessibilityLabel={`Like button, ${likeCount} likes`}
            >
              <Text style={styles.heartIcon}>
                {liked ? '❤️' : '🖤'}
              </Text>
              <Text style={[styles.actionCount, { color: textColor }]}>
                {likeCount}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );
});

PhotoCard.displayName = 'PhotoCard';

const styles = StyleSheet.create({
  cardContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 24,
    padding: 14,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  // Luminous aura gradient glows inside the box
  auraOrb1: {
    position: 'absolute',
    top: -20,
    right: -20,
    width: 140,
    height: 140,
    borderRadius: 70,
    opacity: 0.55,
  },
  auraOrb2: {
    position: 'absolute',
    bottom: -30,
    left: 40,
    width: 160,
    height: 160,
    borderRadius: 80,
    opacity: 0.45,
  },
  cardContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imageWrapper: {
    width: 122,
    height: 122,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#000000',
    borderWidth: 2,
    borderColor: 'rgba(0, 0, 0, 0.4)',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  infoSection: {
    flex: 1,
    marginLeft: 14,
    justifyContent: 'center',
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  avatarCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.08)',
  },
  avatarPersonIcon: {
    fontSize: 11,
  },
  authorName: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: -0.2,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  title: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: -0.3,
    marginBottom: 4,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  description: {
    fontSize: 11.5,
    lineHeight: 16,
    marginBottom: 8,
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.12)',
  },
  blackIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  heartIcon: {
    fontSize: 14,
    marginRight: 4,
  },
  actionCount: {
    fontSize: 12,
    fontWeight: '800',
    fontFamily: Platform.select({ ios: 'Arial', android: 'sans-serif', default: 'Arial' }),
  },
});

export default PhotoCard;
