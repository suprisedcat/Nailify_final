/**
 * PhotoStorage Utility Tests (Activity 19 patterns)
 *
 * Tests 1 and 5 are finished: read them first. Tests 2 to 4 are yours (TODO 5).
 * Each test must be able to fail: before you trust a test, break the code it
 * covers and watch the test go red.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { PhotoStorage } from '../../utils/PhotoStorage';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  multiRemove: jest.fn(),
}));

describe('PhotoStorage Utility Tests', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  // Finished test (reference): an empty store gives an empty list
  it('returns empty array when no photos stored', async () => {
    AsyncStorage.getItem.mockResolvedValue(null);

    const photos = await PhotoStorage.getPhotos();

    expect(photos).toEqual([]);
    expect(AsyncStorage.getItem).toHaveBeenCalledWith('@photos');
  });

  // TODO 5a: Saving a photo keeps the photos already stored and gives the new
  // one an id.
  // Verify: the test fails if `savePhoto` drops the old photos or skips the id.
  it('saves a photo successfully', async () => {
    AsyncStorage.getItem.mockResolvedValue(JSON.stringify([{ id: '1', uri: 'old.jpg', title: 'Old' }]));
    AsyncStorage.setItem.mockResolvedValue(true);

    const success = await PhotoStorage.savePhoto({
      uri: 'new.jpg',
      title: 'Sunset',
      author: 'Bobby',
      description: 'Custom design',
    });

    expect(success).toBe(true);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@photos',
      expect.stringContaining('new.jpg')
    );
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@photos',
      expect.stringContaining('Bobby')
    );
  });

  // TODO 5b: Deleting a photo by id removes only that photo and stores the rest.
  // Verify: the test fails if `deletePhoto` removes the wrong photo or nothing.
  it('deletes a photo by ID', async () => {
    const mockPhotos = [
      { id: '1', uri: 'p1.jpg', title: 'Photo 1' },
      { id: '2', uri: 'p2.jpg', title: 'Photo 2' },
    ];
    AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockPhotos));
    AsyncStorage.setItem.mockResolvedValue(true);

    const success = await PhotoStorage.deletePhoto('1');

    expect(success).toBe(true);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@photos',
      JSON.stringify([{ id: '2', uri: 'p2.jpg', title: 'Photo 2' }])
    );
  });

  // TODO 5c: When storage fails, `getPhotos` resolves to an empty list instead
  // of throwing.
  // Verify: the test fails if the error escapes.
  it('handles errors when AsyncStorage fails', async () => {
    AsyncStorage.getItem.mockRejectedValue(new Error('Disk Read Failure'));

    const photos = await PhotoStorage.getPhotos();

    expect(photos).toEqual([]);
  });

  it('retrieves all albums or empty array', async () => {
    AsyncStorage.getItem.mockResolvedValue(null);

    const albums = await PhotoStorage.getAlbums();

    expect(albums).toEqual([]);
    expect(AsyncStorage.getItem).toHaveBeenCalledWith('@albums');
  });

  it('creates an album successfully', async () => {
    AsyncStorage.getItem.mockResolvedValue(JSON.stringify([]));
    AsyncStorage.setItem.mockResolvedValue(true);

    const newAlbum = await PhotoStorage.createAlbum('Travel');

    expect(newAlbum).not.toBeNull();
    expect(newAlbum.name).toBe('Travel');
    expect(newAlbum.photoCount).toBe(0);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@albums',
      expect.stringContaining('Travel')
    );
  });

  it('deletes an album by ID successfully', async () => {
    const mockAlbums = [
      { id: '1', name: 'Travel', photoCount: 0 },
      { id: '2', name: 'Art', photoCount: 2 },
    ];
    AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockAlbums));
    AsyncStorage.setItem.mockResolvedValue(true);

    const success = await PhotoStorage.deleteAlbum('1');
    expect(success).toBe(true);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      '@albums',
      JSON.stringify([{ id: '2', name: 'Art', photoCount: 2 }])
    );
  });

  it('updates album fields and repairs duplicate album IDs', async () => {
    AsyncStorage.getItem.mockResolvedValue(
      JSON.stringify([
        { id: 'dup', name: 'First' },
        { id: 'dup', name: 'Second' },
      ])
    );
    AsyncStorage.setItem.mockResolvedValue(true);

    const albums = await PhotoStorage.getAlbums();
    expect(albums[0].id).not.toBe(albums[1].id);

    AsyncStorage.getItem.mockResolvedValue(JSON.stringify([{ id: 'a1', name: 'Old', isPrivate: false }]));
    const updated = await PhotoStorage.updateAlbum('a1', { isPrivate: true });
    expect(updated.isPrivate).toBe(true);
  });

  it('seeds Olivia portfolio works once and skips when already seeded', async () => {
    AsyncStorage.getItem
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(JSON.stringify([{ id: 'old', name: 'snoopy' }]));
    AsyncStorage.setItem.mockResolvedValue(true);

    const result = await PhotoStorage.seedOliviaPortfolio([
      { id: 'olivia-1', name: 'Navy & Gold Stars', isPrivate: true },
    ]);
    expect(result).toBe(true);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('@olivia_seeded_v2', 'true');

    // Subsequent call when already seeded skips write
    AsyncStorage.getItem.mockResolvedValueOnce('true');
    const second = await PhotoStorage.seedOliviaPortfolio([]);
    expect(second).toBe(true);
  });

  // Finished test (reference): clearing removes both keys
  it('clears all storage data', async () => {
    AsyncStorage.multiRemove.mockResolvedValue(true);

    const result = await PhotoStorage.clearAll();

    expect(result).toBe(true);
    expect(AsyncStorage.multiRemove).toHaveBeenCalledWith([
      '@photos',
      '@albums',
    ]);
  });
});
