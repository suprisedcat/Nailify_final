/**
 * Photo Storage Utility
 *
 * Provided: the two storage keys, the singleton export, the error-handling
 * wrappers and `clearAll`.
 *
 * TODO 1: the five methods below. Photos and albums are each kept in
 * AsyncStorage under their own key, as a JSON string holding an array. Every
 * method must survive a storage failure without crashing the app: return the
 * fallback its wrapper already shows. Test it with the Activity 19 patterns.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@photos';
const ALBUMS_KEY = '@albums';

class PhotoStorageClass {
  /**
   * TODO 1a: Resolve to every saved photo, or an empty list when nothing has
   * been saved yet.
   * Verify: on a fresh install it resolves to `[]`; after saving a photo it
   * includes that photo.
   * @returns {Promise<Array>} Array of photo objects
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
   * TODO 1b: Add the photo to the saved photos with an id of its own, keep the
   * ones already saved, and resolve to true when the save worked.
   * Verify: save two photos and `getPhotos()` returns both, each with a
   * different id.
   * @param {object} photo - Photo object with uri, title, etc.
   * @returns {Promise<boolean>} Success status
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
   * TODO 1c: Remove the photo with this id from the saved photos and resolve
   * to true when it worked. Other photos stay exactly as they were.
   * Verify: with two saved photos, deleting one leaves the other; deleting an
   * id that does not exist changes nothing.
   * @param {string} photoId - Photo ID to delete
   * @returns {Promise<boolean>} Success status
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
   * TODO 1d: Resolve to every saved album, or an empty list when there are
   * none yet (same idea as TODO 1a, for the albums key).
   * @returns {Promise<Array>} Array of album objects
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
   * TODO 1e: Create an album with an id of its own, the given name and a photo
   * count of zero, keep it with the albums already saved, and resolve to the
   * new album (null when saving fails).
   * Verify: after creating "Holiday", `getAlbums()` includes it with a count
   * of 0.
   * @param {string} name - Album name
   * @returns {Promise<object>} Created album object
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
   * Delete an album by ID
   * @param {string} albumId - Album ID to delete
   * @returns {Promise<boolean>} Success status
   */
  async deleteAlbum(albumId) {
    try {
      const existing = await this.getAlbums();
      const updated = existing.filter((item) => item.id !== albumId);
      await AsyncStorage.setItem(ALBUMS_KEY, JSON.stringify(updated));
      return true;
    } catch (error) {
      console.error('Error deleting album:', error);
      return false;
    }
  }

  /**
   * Clear all data (useful for testing & GDPR delete my data)
   * @returns {Promise<boolean>} Success status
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

// Export singleton instance
export const PhotoStorage = new PhotoStorageClass();

// Export class for testing
export default PhotoStorageClass;
