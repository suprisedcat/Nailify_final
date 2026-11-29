import React from 'react';
import { render, waitFor, fireEvent } from '@testing-library/react-native';
import CameraScreen from '../../screens/CameraScreen';
import { PhotoStorage } from '../../utils/PhotoStorage';
import { ImageOptimizer } from '../../utils/ImageOptimizer';
import * as ExpoCamera from 'expo-camera';

jest.mock('../../utils/PhotoStorage', () => ({
  PhotoStorage: {
    savePhoto: jest.fn().mockResolvedValue(true),
  },
}));

jest.mock('../../utils/ImageOptimizer', () => ({
  ImageOptimizer: {
    optimizeForList: jest.fn((uri) => Promise.resolve(`opt_${uri}`)),
  },
}));

describe('CameraScreen Component Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders requesting permission state initially if permission is null', () => {
    jest.spyOn(ExpoCamera, 'requestCameraPermissionsAsync').mockImplementation(() => new Promise(() => {}));
    const { getByText } = render(<CameraScreen />);
    expect(getByText('Requesting camera permission...')).toBeTruthy();
  });

  it('renders denied permission state and handles retry button', async () => {
    jest.spyOn(ExpoCamera, 'requestCameraPermissionsAsync')
      .mockResolvedValueOnce({ status: 'denied' })
      .mockResolvedValueOnce({ status: 'granted' });

    const { findByText } = render(<CameraScreen />);
    expect(await findByText('Camera Access Denied')).toBeTruthy();

    const retryBtn = await findByText('Request Again');
    fireEvent.press(retryBtn);

    await waitFor(() => {
      expect(ExpoCamera.requestCameraPermissionsAsync).toHaveBeenCalledTimes(2);
    });
  });

  it('renders live camera view when permission is granted', async () => {
    jest.spyOn(ExpoCamera, 'requestCameraPermissionsAsync').mockResolvedValue({ status: 'granted' });
    const { findByLabelText } = render(<CameraScreen />);
    expect(await findByLabelText('Shutter button')).toBeTruthy();
  });

  it('captures and saves photo when shutter is pressed', async () => {
    jest.spyOn(ExpoCamera, 'requestCameraPermissionsAsync').mockResolvedValue({ status: 'granted' });
    const mockNavigate = jest.fn();
    const { findByLabelText } = render(<CameraScreen navigation={{ navigate: mockNavigate }} />);

    const shutterBtn = await findByLabelText('Shutter button');
    fireEvent.press(shutterBtn);

    await waitFor(() => {
      expect(ImageOptimizer.optimizeForList).toHaveBeenCalled();
      expect(PhotoStorage.savePhoto).toHaveBeenCalled();
    });
  });
});
