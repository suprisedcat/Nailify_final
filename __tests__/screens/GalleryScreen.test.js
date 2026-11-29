import React from 'react';
import { FlatList, Alert } from 'react-native';
import { render, waitFor, fireEvent, act } from '@testing-library/react-native';
import GalleryScreen from '../../screens/GalleryScreen';
import { PhotoStorage } from '../../utils/PhotoStorage';

jest.mock('../../utils/PhotoStorage', () => ({
  PhotoStorage: {
    getPhotos: jest.fn(),
    savePhoto: jest.fn(),
    deletePhoto: jest.fn(),
    clearAll: jest.fn(),
  },
}));

describe('GalleryScreen Component Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', async () => {
    PhotoStorage.getPhotos.mockResolvedValue([]);
    const { toJSON } = render(<GalleryScreen />);
    expect(toJSON()).toBeTruthy();
  });

  it('shows empty state when no photos and loads sample posts', async () => {
    PhotoStorage.getPhotos.mockResolvedValue([]);
    PhotoStorage.savePhoto.mockResolvedValue(true);
    const { findByText } = render(<GalleryScreen />);
    expect(await findByText('No photos yet!')).toBeTruthy();

    const loadSampleBtn = await findByText('load sample posts');
    fireEvent.press(loadSampleBtn);
    await waitFor(() => {
      expect(PhotoStorage.savePhoto).toHaveBeenCalled();
    });
  });

  it('displays photos in a list', async () => {
    PhotoStorage.getPhotos.mockResolvedValue([
      { id: '1', uri: 'https://test.com/photo1.jpg', title: 'Mountain Sunset' },
    ]);
    const { findByText } = render(<GalleryScreen />);
    expect(await findByText('Mountain Sunset')).toBeTruthy();
  });

  it('handles photo press correctly and opens detail view', async () => {
    PhotoStorage.getPhotos.mockResolvedValue([
      { id: '1', uri: 'https://test.com/photo1.jpg', title: 'Mountain Sunset' },
    ]);
    const { findByText, getByLabelText } = render(<GalleryScreen />);
    const photo = await findByText('Mountain Sunset');
    fireEvent.press(photo);

    const deleteBtn = await findByText('Delete');
    expect(deleteBtn).toBeTruthy();
    const closeBtn = await findByText('Close');
    expect(closeBtn).toBeTruthy();

    fireEvent.press(closeBtn);
  });

  it('triggers delete photo when confirmed', async () => {
    jest.spyOn(Alert, 'alert').mockImplementation((title, msg, buttons) => {
      const deleteAction = buttons.find((b) => b.text === 'Delete');
      if (deleteAction?.onPress) deleteAction.onPress();
    });

    PhotoStorage.getPhotos.mockResolvedValue([
      { id: '1', uri: 'https://test.com/photo1.jpg', title: 'Mountain Sunset' },
    ]);
    PhotoStorage.deletePhoto.mockResolvedValue(true);

    const { findByText } = render(<GalleryScreen />);
    const photo = await findByText('Mountain Sunset');
    fireEvent.press(photo);

    const deleteBtn = await findByText('Delete');
    fireEvent.press(deleteBtn);

    await waitFor(() => {
      expect(PhotoStorage.deletePhoto).toHaveBeenCalledWith('1');
    });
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

  it('opens and closes author stylist profile modal', async () => {
    PhotoStorage.getPhotos.mockResolvedValue([
      { id: '10', uri: 'https://test.com/disco.jpg', title: 'Disco Nails', author: 'Jessica Lee' },
    ]);
    const { findByLabelText, findByText } = render(<GalleryScreen />);
    const authorBtn = await findByLabelText('View profile of Jessica Lee');
    fireEvent.press(authorBtn);

    expect(await findByText('close profile')).toBeTruthy();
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
});
