import React from 'react';
import { Image } from 'react-native';
import { render, fireEvent } from '@testing-library/react-native';
import PhotoCard from '../../components/PhotoCard';

describe('PhotoCard Component Tests', () => {
  it('renders photo and title correctly without person emoji', () => {
    const mockPhoto = { id: '1', uri: 'https://test.com/photo.jpg', title: 'Sunset Beach', author: 'Bobby' };
    const { getByText, queryByText } = render(<PhotoCard photo={mockPhoto} onPress={jest.fn()} />);

    expect(getByText('Sunset Beach')).toBeTruthy();
    expect(getByText('Bobby')).toBeTruthy();
    expect(queryByText('👤')).toBeNull();
  });

  it('triggers onPress with photo when tapped', () => {
    const mockPhoto = { id: '1', uri: 'https://test.com/photo.jpg', title: 'Sunset Beach' };
    const mockPress = jest.fn();
    const { getByText, getByLabelText } = render(
      <PhotoCard item={mockPhoto} onPress={mockPress} />
    );

    fireEvent.press(getByText('Sunset Beach'));
    expect(mockPress).toHaveBeenCalledWith(mockPhoto);

    // Also tap image wrapper
    fireEvent.press(getByLabelText('View full size of Sunset Beach'));
    expect(mockPress).toHaveBeenCalledTimes(2);
  });

  it('returns null if no photo is provided', () => {
    const { toJSON } = render(<PhotoCard />);
    expect(toJSON()).toBeNull();
  });

  it('toggles pink like button text and increments like count', () => {
    const mockPhoto = { id: '2', uri: 'https://test.com/nails.jpg', title: 'Chrome Nails', likes: 10 };
    const { getByLabelText, getByText, queryByText } = render(<PhotoCard item={mockPhoto} />);

    const likeBtn = getByLabelText(/Like button/i);
    expect(getByText('like 10')).toBeTruthy();
    expect(queryByText('🖤')).toBeNull();

    fireEvent.press(likeBtn);
    expect(getByText('liked 11')).toBeTruthy();
    expect(queryByText('❤️')).toBeNull();

    // Press again to unlike
    fireEvent.press(likeBtn);
    expect(getByText('like 10')).toBeTruthy();
  });

  it('handles pink comment button press without emoji', () => {
    const mockPhoto = { id: '3', uri: 'https://test.com/stripes.jpg', title: 'Stripes', comments: 5 };
    const mockCommentPress = jest.fn();
    const { getByLabelText, getByText, queryByText } = render(
      <PhotoCard item={mockPhoto} onCommentPress={mockCommentPress} />
    );

    expect(getByText('comment 5')).toBeTruthy();
    expect(queryByText('💬')).toBeNull();
    fireEvent.press(getByLabelText('Add comment'));
    expect(mockCommentPress).toHaveBeenCalledWith(mockPhoto);
  });

  it('handles author profile press', () => {
    const mockPhoto = { id: '4', uri: 'https://test.com/pop.jpg', author: 'Jessica Lee' };
    const mockAuthorPress = jest.fn();
    const { getByLabelText } = render(
      <PhotoCard item={mockPhoto} onAuthorPress={mockAuthorPress} />
    );

    fireEvent.press(getByLabelText('View profile of Jessica Lee'));
    expect(mockAuthorPress).toHaveBeenCalledWith(mockPhoto);
  });

  it('keeps description static when pressed', () => {
    const mockPhoto = { id: '5', uri: 'https://test.com/glitter.jpg', description: 'Original text' };
    const { getByText } = render(<PhotoCard item={mockPhoto} />);

    const descNode = getByText('Original text');
    fireEvent.press(descNode);
    expect(getByText('Original text')).toBeTruthy();
  });

  it('fits frameless image edge-to-edge on load', () => {
    const mockPhoto = { id: '6', uri: 'https://test.com/portrait.jpg', title: 'Portrait Nails' };
    const { UNSAFE_getByType } = render(<PhotoCard item={mockPhoto} index={1} />);

    const img = UNSAFE_getByType(Image);
    fireEvent(img, 'load', { nativeEvent: { source: { width: 800, height: 1000 } } });
    expect(img.props.resizeMode).toBe('cover');
  });
});
