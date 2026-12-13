import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import { Alert, Linking } from 'react-native';
import AlbumsScreen from '../../screens/AlbumsScreen';
import { PhotoStorage } from '../../utils/PhotoStorage';

jest.mock('../../utils/PhotoStorage', () => ({
  PhotoStorage: {
    getAlbums: jest.fn(),
    createAlbum: jest.fn(),
    updateAlbum: jest.fn(),
    deleteAlbum: jest.fn(),
    getPhotos: jest.fn(),
    savePhoto: jest.fn(),
    deletePhoto: jest.fn(),
  },
}));

describe('AlbumsScreen Component Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    PhotoStorage.getPhotos.mockResolvedValue([]);
    PhotoStorage.updateAlbum.mockResolvedValue({});
    PhotoStorage.deleteAlbum.mockResolvedValue(true);
    PhotoStorage.savePhoto.mockResolvedValue(true);
    PhotoStorage.deletePhoto.mockResolvedValue(true);
  });

  it('renders empty state when no albums exist', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([]);
    const { findByText } = render(<AlbumsScreen />);
    expect(await findByText('No albums yet!')).toBeTruthy();
  });

  it('renders albums list with private lock indicator and responds to press', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([
      { id: '1', name: 'Vacation', photoCount: 5, isPrivate: false },
      { id: '2', name: 'Secret Nails', photoCount: 1, isPrivate: true },
    ]);
    const { findByText, findByLabelText } = render(<AlbumsScreen />);
    const albumCard = await findByText('Vacation');
    expect(albumCard).toBeTruthy();
    expect(await findByText('5 photos')).toBeTruthy();
    expect(await findByLabelText('Private photo')).toBeTruthy();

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

  it('creates a new public album and syncs to feed', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([]);
    PhotoStorage.createAlbum.mockResolvedValue({ id: '2', name: 'Nature', photoCount: 0 });

    const { getByText, getByPlaceholderText } = render(<AlbumsScreen />);
    fireEvent.press(getByText('+ New Album'));

    const input = getByPlaceholderText('Album title (e.g., Landscapes, Architecture)');
    fireEvent.changeText(input, 'Nature');
    fireEvent.press(getByText('Create'));

    await waitFor(() => {
      expect(PhotoStorage.createAlbum).toHaveBeenCalledWith('Nature');
      expect(PhotoStorage.savePhoto).toHaveBeenCalled();
    });
  });

  it('shows Look in Files and Public/Private Feed visibility choices in New Album modal', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([]);
    PhotoStorage.createAlbum.mockResolvedValue({ id: '3', name: 'Private Art', photoCount: 0 });

    const { getByText, getByPlaceholderText } = render(<AlbumsScreen />);
    fireEvent.press(getByText('+ New Album'));

    // Choice 1: Look in Files
    fireEvent.press(getByText('📁 Look in Files'));
    expect(getByText(/Selected: navy_gold_stars.jpg/i)).toBeTruthy();

    // Choice 2: Private Feed vs Public Feed
    fireEvent.press(getByText('🔒 Private Feed'));
    const input = getByPlaceholderText('Album title (e.g., Landscapes, Architecture)');
    fireEvent.changeText(input, 'Private Art');
    fireEvent.press(getByText('Create'));

    await waitFor(() => {
      expect(PhotoStorage.createAlbum).toHaveBeenCalledWith('Private Art');
      expect(PhotoStorage.updateAlbum).toHaveBeenCalledWith(
        '3',
        expect.objectContaining({ isPrivate: true })
      );
      expect(PhotoStorage.savePhoto).not.toHaveBeenCalled();
    });
  });

  it('handles social media word link clicks', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([]);
    jest.spyOn(Linking, 'canOpenURL').mockResolvedValue(true);
    jest.spyOn(Linking, 'openURL').mockResolvedValue(true);

    const { getByLabelText, getByText } = render(<AlbumsScreen />);
    expect(getByText('Instagram')).toBeTruthy();
    expect(getByText('Snapchat')).toBeTruthy();
    fireEvent.press(getByLabelText('Instagram profile'));

    await waitFor(() => {
      expect(Linking.canOpenURL).toHaveBeenCalledWith(
        'https://www.instagram.com/nailsbyolivia'
      );
    });
  });

  it('renders light blue circle avatar and omits Load Figma Portfolio Works button', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([]);
    const { findByLabelText, queryByText } = render(<AlbumsScreen />);

    expect(await findByLabelText('Olivia Pent light blue profile circle')).toBeTruthy();
    expect(queryByText('Load Figma Portfolio Works')).toBeNull();
  });

  it('Look in Files selects navy_gold_stars preset cleanly', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([]);
    const { getByText } = render(<AlbumsScreen />);
    fireEvent.press(getByText('+ New Album'));
    fireEvent.press(getByText('📁 Look in Files'));
    expect(getByText(/Selected: navy_gold_stars.jpg/i)).toBeTruthy();
  });

  it('allows toggling privacy and editing photo title in manage modal', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([
      { id: '1', name: 'Snoopy Art', photoCount: 1, isPrivate: false },
    ]);
    const { findByText, getByText, getByDisplayValue } = render(<AlbumsScreen />);

    const albumCard = await findByText('Snoopy Art');
    fireEvent.press(albumCard);

    expect(await findByText('manage photo')).toBeTruthy();

    // Toggle to Private Feed
    fireEvent.press(getByText('🔒 Make Private Feed'));
    await waitFor(() => {
      expect(PhotoStorage.updateAlbum).toHaveBeenCalledWith(
        '1',
        expect.objectContaining({ isPrivate: true })
      );
    });

    // Toggle back to Public Feed
    fireEvent.press(getByText('🌐 Make Public Feed'));
    await waitFor(() => {
      expect(PhotoStorage.updateAlbum).toHaveBeenCalledWith(
        '1',
        expect.objectContaining({ isPrivate: false })
      );
    });

    // Edit title
    fireEvent.press(getByText('✏️ Edit Photo Title'));
    const input = getByDisplayValue('Snoopy Art');
    fireEvent.changeText(input, 'Snoopy 3D Nails');
    fireEvent.press(getByText('Save'));

    expect(await findByText('Snoopy 3D Nails')).toBeTruthy();
  });

  it('deletes only the selected single photo while keeping other albums intact', async () => {
    PhotoStorage.getAlbums.mockResolvedValue([
      { id: 'item-del', name: 'DeleteMe', photoCount: 1 },
      { id: 'item-keep', name: 'KeepMe', photoCount: 1 },
    ]);

    jest.spyOn(Alert, 'alert').mockImplementation((title, msg, buttons) => {
      const destructiveBtn = buttons?.find((b) => b.text === 'Fleet / Delete');
      if (destructiveBtn && destructiveBtn.onPress) {
        destructiveBtn.onPress();
      }
    });

    const { findByText, getByText, queryByText } = render(<AlbumsScreen />);
    const albumCard = await findByText('DeleteMe');
    fireEvent.press(albumCard);

    expect(await findByText('manage photo')).toBeTruthy();
    fireEvent.press(getByText('🗑️ Fleet (Delete) Photo'));

    await waitFor(() => {
      expect(PhotoStorage.deleteAlbum).toHaveBeenCalledWith('item-del');
      expect(PhotoStorage.deletePhoto).toHaveBeenCalledWith('item-del');
    });

    expect(queryByText('DeleteMe')).toBeNull();
    expect(await findByText('KeepMe')).toBeTruthy();
  });
});
