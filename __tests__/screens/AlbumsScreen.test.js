import React from 'react';
import { render, waitFor, fireEvent, act } from '@testing-library/react-native';
import { Alert, Linking } from 'react-native';
import AlbumsScreen from '../../screens/AlbumsScreen';
import { PhotoStorage } from '../../utils/PhotoStorage';

jest.mock('../../utils/PhotoStorage', () => ({
  PhotoStorage: {
    getAlbums: jest.fn(),
    createAlbum: jest.fn(),
    getPhotos: jest.fn(),
    deletePhoto: jest.fn(),
  },
}));

describe('AlbumsScreen Component Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    PhotoStorage.getPhotos.mockResolvedValue([]);
  });

  it('renders empty state when no albums exist', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([]);
    const { findByText } = render(<AlbumsScreen />);
    expect(await findByText('No albums yet!')).toBeTruthy();
  });

  it('renders albums list and responds to press', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([
      { id: '1', name: 'Vacation', photoCount: 5 },
    ]);
    const { findByText } = render(<AlbumsScreen />);
    const albumCard = await findByText('Vacation');
    expect(albumCard).toBeTruthy();
    expect(await findByText('5 photos')).toBeTruthy();

    fireEvent.press(albumCard);
  });

  it('opens and cancels create modal', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([]);
    const { getByText, findByText } = render(<AlbumsScreen />);

    fireEvent.press(getByText('+ New Album'));
    expect(await findByText('Create New Album')).toBeTruthy();

    fireEvent.press(getByText('Cancel'));
  });

  it('handles empty input when creating an album', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([]);
    const { getByText } = render(<AlbumsScreen />);

    fireEvent.press(getByText('+ New Album'));
    fireEvent.press(getByText('Create'));

    expect(PhotoStorage.createAlbum).not.toHaveBeenCalled();
  });

  it('creates a new album and refreshes list', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([]);
    PhotoStorage.createAlbum.mockResolvedValue({ id: '2', name: 'Nature', photoCount: 0 });

    const { getByText, getByPlaceholderText } = render(<AlbumsScreen />);
    fireEvent.press(getByText('+ New Album'));

    const input = getByPlaceholderText('Album title (e.g., Landscapes, Architecture)');
    fireEvent.changeText(input, 'Nature');
    fireEvent.press(getByText('Create'));

    await waitFor(() => {
      expect(PhotoStorage.createAlbum).toHaveBeenCalledWith('Nature');
    });
  });

  it('switches between Look in Images and Look in Files and selects items', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([]);
    PhotoStorage.createAlbum.mockResolvedValue({ id: '3', name: 'Editorial', photoCount: 1 });

    const { getByText, getByPlaceholderText } = render(<AlbumsScreen />);
    fireEvent.press(getByText('+ New Album'));

    // Switch to Look in Files
    fireEvent.press(getByText('📁 Look in Files'));
    expect(getByText(/select files from device storage/i)).toBeTruthy();

    // Switch back to Look in Images
    fireEvent.press(getByText('🖼️ Look in Images'));
    expect(getByText(/select photos from gallery/i)).toBeTruthy();

    const input = getByPlaceholderText('Album title (e.g., Landscapes, Architecture)');
    fireEvent.changeText(input, 'Editorial');
    fireEvent.press(getByText('Create'));

    await waitFor(() => {
      expect(PhotoStorage.createAlbum).toHaveBeenCalledWith('Editorial');
    });
  });

  it('handles social media link clicks', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([]);
    jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(true);
    jest.spyOn(Linking, 'openURL').mockResolvedValue(true);

    const { getByLabelText } = render(<AlbumsScreen />);
    const igBtn = getByLabelText('Instagram profile');
    fireEvent.press(igBtn);

    await waitFor(() => {
      expect(Linking.canOpenURL).toHaveBeenCalledWith(
        'https://www.instagram.com/nailsbyolivia'
      );
    });
  });

  it('loads sample works when empty state button is pressed', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([]);
    PhotoStorage.createAlbum.mockResolvedValue({ id: 'snoopy-1', name: 'snoopy' });

    const { findByText } = render(<AlbumsScreen />);
    const loadBtn = await findByText('Load Figma Portfolio Works');
    fireEvent.press(loadBtn);

    await waitFor(() => {
      expect(PhotoStorage.createAlbum).toHaveBeenCalled();
    });
  });

  it('allows editing photo title in the manage modal', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([
      { id: '1', name: 'Snoopy Art', photoCount: 1 },
    ]);
    const { findByText, getByText, getByDisplayValue } = render(<AlbumsScreen />);

    const albumCard = await findByText('Snoopy Art');
    fireEvent.press(albumCard);

    // Click edit
    expect(await findByText('manage photo')).toBeTruthy();
    fireEvent.press(getByText('✏️ Edit Photo Title'));

    const input = getByDisplayValue('Snoopy Art');
    fireEvent.changeText(input, 'Snoopy 3D Nails');
    fireEvent.press(getByText('Save'));

    expect(await findByText('Snoopy 3D Nails')).toBeTruthy();
  });

  it('allows fleecing/deleting photo from album', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([
      { id: 'item-del', name: 'DeleteMe', photoCount: 1 },
    ]);
    PhotoStorage.deletePhoto.mockResolvedValue(true);

    jest.spyOn(Alert, 'alert').mockImplementation((title, msg, buttons) => {
      // simulate clicking destructive button
      const destructiveBtn = buttons?.find((b) => b.text === 'Fleet / Delete');
      if (destructiveBtn && destructiveBtn.onPress) {
        destructiveBtn.onPress();
      }
    });

    const { findByText, getByText } = render(<AlbumsScreen />);
    const albumCard = await findByText('DeleteMe');
    fireEvent.press(albumCard);

    expect(await findByText('manage photo')).toBeTruthy();
    fireEvent.press(getByText('🗑️ Fleet (Delete) Photo'));

    await waitFor(() => {
      expect(PhotoStorage.deletePhoto).toHaveBeenCalledWith('item-del');
    });
  });
});
