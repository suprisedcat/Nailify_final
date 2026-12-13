import React from 'react';
import { FlatList, Image } from 'react-native';
import { render, waitFor, fireEvent, act } from '@testing-library/react-native';
import GalleryScreen, { DEFAULT_NAILIFY_POSTS } from '../../screens/GalleryScreen';
import { PhotoStorage } from '../../utils/PhotoStorage';

jest.mock('../../utils/PhotoStorage', () => ({
  PhotoStorage: {
    getPhotos: jest.fn(),
    savePhoto: jest.fn(),
    deletePhoto: jest.fn(),
    getAlbums: jest.fn(),
    createAlbum: jest.fn(),
    updateAlbum: jest.fn(),
    clearAll: jest.fn(),
  },
}));

describe('GalleryScreen Component Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    PhotoStorage.getAlbums.mockResolvedValue([]);
    PhotoStorage.createAlbum.mockResolvedValue({ id: 'alb-new', name: 'My Nail Design' });
    PhotoStorage.updateAlbum.mockResolvedValue({});
  });

  it('renders without crashing', async () => {
    PhotoStorage.getPhotos.mockResolvedValue([]);
    const { toJSON } = render(<GalleryScreen />);
    expect(toJSON()).toBeTruthy();
  });

  it('shows empty state when no photos and loads sample posts with multiple creators', async () => {
    PhotoStorage.getPhotos.mockResolvedValue([]);
    PhotoStorage.savePhoto.mockResolvedValue(true);
    const { findByText } = render(<GalleryScreen />);
    expect(await findByText('No photos yet!')).toBeTruthy();

    const loadSampleBtn = await findByText('load sample posts');
    fireEvent.press(loadSampleBtn);
    await waitFor(() => {
      expect(PhotoStorage.savePhoto).toHaveBeenCalledTimes(DEFAULT_NAILIFY_POSTS.length);
    });
  });

  it('displays photos in a 2-column Pinterest list', async () => {
    PhotoStorage.getPhotos.mockResolvedValue([
      { id: '1', uri: 'https://test.com/photo1.jpg', title: 'Mountain Sunset', author: 'Bobby' },
    ]);
    const { findByText, UNSAFE_getByType } = render(<GalleryScreen />);
    expect(await findByText('Mountain Sunset')).toBeTruthy();
    expect(await findByText('Bobby')).toBeTruthy();
    const flatList = UNSAFE_getByType(FlatList);
    expect(flatList.props.numColumns).toBe(2);
  });

  it('handles photo press correctly and opens view-only detail modal without delete', async () => {
    PhotoStorage.getPhotos.mockResolvedValue([
      { id: '1', uri: 'https://test.com/photo1.jpg', title: 'Mountain Sunset' },
    ]);
    const { findByText, queryByText, UNSAFE_getAllByType } = render(<GalleryScreen />);
    const photo = await findByText('Mountain Sunset');
    fireEvent.press(photo);

    const closeBtn = await findByText('Close');
    expect(closeBtn).toBeTruthy();
    expect(queryByText('Delete')).toBeNull();

    const images = UNSAFE_getAllByType(Image);
    fireEvent(images[images.length - 1], 'load', {
      nativeEvent: { source: { width: 1200, height: 900 } },
    });

    fireEvent.press(closeBtn);
  });

  it('supports pull-to-refresh on FlatList', async () => {
    PhotoStorage.getPhotos.mockResolvedValue([
      { id: '1', uri: 'https://test.com/photo1.jpg', title: 'Mountain Sunset' },
    ]);
    const { UNSAFE_getByType } = render(<GalleryScreen />);
    await waitFor(() => {
      const flatList = UNSAFE_getByType(FlatList);
      act(() => {
        flatList.props.onRefresh();
      });
      expect(PhotoStorage.getPhotos).toHaveBeenCalled();
    });
  });

  it('uses performance optimizations', async () => {
    PhotoStorage.getPhotos.mockResolvedValue([
      { id: '1', uri: 'https://test.com/photo1.jpg', title: 'Mountain Sunset' },
    ]);
    const { UNSAFE_getByType } = render(<GalleryScreen />);
    await waitFor(() => {
      const flatList = UNSAFE_getByType(FlatList);
      expect(flatList.props.removeClippedSubviews).toBe(true);
      expect(flatList.props.maxToRenderPerBatch).toBe(10);
      expect(flatList.props.windowSize).toBe(5);
    });
  });

  it('opens consistent matching profile for Jessica Lee and Bobby', async () => {
    PhotoStorage.getPhotos.mockResolvedValue([
      { id: '10', uri: 'https://test.com/disco.jpg', title: 'Disco Nails', author: 'Jessica Lee' },
      { id: '11', uri: 'https://test.com/stripes.jpg', title: 'Colorful stripes', author: 'Bobby' },
    ]);
    const { findByLabelText, findByText, queryByText } = render(<GalleryScreen />);

    const jessicaBtn = await findByLabelText('View profile of Jessica Lee');
    fireEvent.press(jessicaBtn);
    expect(await findByText('@jessica_nails')).toBeTruthy();
    expect(queryByText('@chloe_luxenails')).toBeNull();
    fireEvent.press(await findByText('close profile'));

    const bobbyBtn = await findByLabelText('View profile of Bobby');
    fireEvent.press(bobbyBtn);
    expect(await findByText('@bobby_extensions')).toBeTruthy();
    fireEvent.press(await findByText('close profile'));
  });

  it('opens comment modal and posts comment', async () => {
    PhotoStorage.getPhotos.mockResolvedValue([
      { id: '11', uri: 'https://test.com/stripes.jpg', title: 'Stripes', author: 'Bobby' },
    ]);
    const { findByLabelText, findByText, getByPlaceholderText } = render(<GalleryScreen />);
    const commentBtn = await findByLabelText('Add comment');
    fireEvent.press(commentBtn);

    const input = getByPlaceholderText('Write a comment...');
    fireEvent.changeText(input, 'Love this design!');
    fireEvent.press(await findByText('Post'));

    expect(await findByText('Love this design!')).toBeTruthy();
  });

  it('migrates legacy Figma posts and keeps Olivia profile photos off the feed initially', async () => {
    PhotoStorage.getPhotos
      .mockResolvedValueOnce([
        { id: 'disco-nails-1', uri: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53', title: 'Disco Nails' },
        { id: 'navy-gold-stars-6', uri: 'asset://navy-gold-stars', title: 'Navy & Gold Stars' },
      ])
      .mockResolvedValueOnce(DEFAULT_NAILIFY_POSTS);
    PhotoStorage.deletePhoto.mockResolvedValue(true);
    PhotoStorage.savePhoto.mockResolvedValue(true);

    const { findByText, queryByText } = render(<GalleryScreen />);

    expect(await findByText('Lace & Polka Dots')).toBeTruthy();
    expect(await findByText('Crystal Dragonfly Set')).toBeTruthy();
    expect(queryByText('Navy & Gold Stars')).toBeNull();
    expect(PhotoStorage.deletePhoto).toHaveBeenCalledWith('disco-nails-1');
    expect(PhotoStorage.deletePhoto).toHaveBeenCalledWith('navy-gold-stars-6');
    expect(PhotoStorage.savePhoto).toHaveBeenCalledTimes(DEFAULT_NAILIFY_POSTS.length);
  });

  it('shows public profile works on feed and hides private profile works', async () => {
    PhotoStorage.getPhotos.mockResolvedValue([]);
    PhotoStorage.getAlbums.mockResolvedValue([
      { id: 'pub-1', name: 'Olivia Public Set', uri: 'https://test.com/pub.jpg', isPrivate: false },
      { id: 'priv-1', name: 'Olivia Secret Set', uri: 'https://test.com/priv.jpg', isPrivate: true },
    ]);

    const { findByText, queryByText } = render(<GalleryScreen />);
    expect(await findByText('Olivia Public Set')).toBeTruthy();
    expect(queryByText('Olivia Secret Set')).toBeNull();
  });

  it('opens circle + create modal, selects file, and adds nail photo to feed', async () => {
    PhotoStorage.getPhotos.mockResolvedValue([]);
    PhotoStorage.savePhoto.mockResolvedValue(true);

    const { getByLabelText, findByText, getByText } = render(<GalleryScreen />);
    fireEvent.press(getByLabelText('Create nail post'));

    expect(await findByText('add nail photo')).toBeTruthy();
    fireEvent.press(getByText('📁 Look in Files'));
    fireEvent.press(getByText('Add Photo'));

    await waitFor(() => {
      expect(PhotoStorage.savePhoto).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'My Nail Design',
          author: 'Olivia Pent',
        })
      );
    });
  });

  it('supports Private Feed and Cancel in circle + create modal', async () => {
    PhotoStorage.getPhotos.mockResolvedValue(DEFAULT_NAILIFY_POSTS);
    PhotoStorage.savePhoto.mockResolvedValue(true);

    const { getByLabelText, getByText, findByText, getByPlaceholderText } = render(<GalleryScreen />);
    expect(await findByText('Lace & Polka Dots')).toBeTruthy();

    // Open and cancel create modal
    fireEvent.press(getByLabelText('Create nail post'));
    fireEvent.press(getByText('Cancel'));

    // Re-open, toggle Public/Private, submit private (saves album but not public feed photo)
    const callsBefore = PhotoStorage.savePhoto.mock.calls.length;
    fireEvent.press(getByLabelText('Create nail post'));
    fireEvent.press(getByText('📁 Look in Files'));
    fireEvent.press(getByText('🌐 Public Feed'));
    fireEvent.press(getByText('🔒 Private Feed'));
    fireEvent.changeText(getByPlaceholderText('Nail design title...'), 'Private Set');
    fireEvent.press(getByText('Add Photo'));

    await waitFor(() => {
      expect(PhotoStorage.updateAlbum).toHaveBeenCalledWith(
        'alb-new',
        expect.objectContaining({ isPrivate: true })
      );
    });
    expect(PhotoStorage.savePhoto).toHaveBeenCalledTimes(callsBefore);
  });
});
