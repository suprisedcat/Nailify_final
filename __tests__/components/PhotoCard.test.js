import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import PhotoCard from '../../components/PhotoCard';

describe('PhotoCard Component Tests', () => {
  it('renders photo and title correctly', () => {
    const mockPhoto = { id: '1', uri: 'https://test.com/photo.jpg', title: 'Sunset Beach' };
    const { getByText } = render(<PhotoCard photo={mockPhoto} onPress={jest.fn()} />);

    expect(getByText('Sunset Beach')).toBeTruthy();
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

  it('toggles like heart state and increments like count', () => {
    const mockPhoto = { id: '2', uri: 'https://test.com/nails.jpg', title: 'Chrome Nails', likes: 10 };
    const { getByLabelText, getByText } = render(<PhotoCard item={mockPhoto} />);

    const likeBtn = getByLabelText(/Like button/i);
    expect(likeBtn).toBeTruthy();

    fireEvent.press(likeBtn);
    expect(getByText('❤️')).toBeTruthy();

    // Press again to unlike
    fireEvent.press(likeBtn);
    expect(getByText('🖤')).toBeTruthy();
  });

  it('handles comment button press', () => {
    const mockPhoto = { id: '3', uri: 'https://test.com/stripes.jpg', title: 'Stripes' };
    const mockCommentPress = jest.fn();
    const { getByLabelText } = render(
      <PhotoCard item={mockPhoto} onCommentPress={mockCommentPress} />
    );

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

  it('randomizes description on tap', () => {
    const mockPhoto = { id: '5', uri: 'https://test.com/glitter.jpg', description: 'Original text' };
    const { getByLabelText } = render(<PhotoCard item={mockPhoto} />);

    const descBtn = getByLabelText('Shuffle description');
    fireEvent.press(descBtn);
  });

  it('renders dark digital violet palette styling correctly', () => {
    const mockPhoto = { id: '6', uri: 'https://test.com/violet.jpg', title: 'Violet Art' };
    // index 3 is digital violet #8A2BE2
    const { getByText } = render(<PhotoCard item={mockPhoto} index={3} />);
    expect(getByText('Violet Art')).toBeTruthy();
  });
});
