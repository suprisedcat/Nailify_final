import { ImageOptimizer } from '../../utils/ImageOptimizer';
import * as ImageManipulator from 'expo-image-manipulator';

jest.mock('expo-image-manipulator', () => ({
  manipulateAsync: jest.fn(),
  SaveFormat: {
    JPEG: 'jpeg',
    PNG: 'png',
  },
}));

describe('ImageOptimizer Utility Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('calculates size reduction correctly', () => {
    const reduction = ImageOptimizer.estimateSizeReduction(1000, 400, 0.7);
    expect(reduction).toBe(89);
  });

  it('optimizes image for list rendering', async () => {
    ImageManipulator.manipulateAsync.mockResolvedValue({
      uri: 'file://optimized.jpg',
      width: 400,
    });

    const result = await ImageOptimizer.optimizeForList('file://orig.jpg', 400, 0.7);

    expect(result).toBe('file://optimized.jpg');
    expect(ImageManipulator.manipulateAsync).toHaveBeenCalledWith(
      'file://orig.jpg',
      [{ resize: { width: 400 } }],
      { compress: 0.7, format: 'jpeg' }
    );
  });

  it('creates thumbnail with correct dimensions', async () => {
    ImageManipulator.manipulateAsync.mockResolvedValue({
      uri: 'file://thumb.jpg',
    });

    const result = await ImageOptimizer.createThumbnail('file://orig.jpg');

    expect(result).toBe('file://thumb.jpg');
    expect(ImageManipulator.manipulateAsync).toHaveBeenCalledWith(
      'file://orig.jpg',
      [{ resize: { width: 100 } }],
      { compress: 0.5, format: 'jpeg' }
    );
  });

  it('optimizes image for full-screen display', async () => {
    ImageManipulator.manipulateAsync.mockResolvedValue({
      uri: 'file://fullscreen.jpg',
    });

    const result = await ImageOptimizer.optimizeForFullScreen('file://orig.jpg');
    expect(result).toBe('file://fullscreen.jpg');
    expect(ImageManipulator.manipulateAsync).toHaveBeenCalledWith(
      'file://orig.jpg',
      [{ resize: { width: 1080 } }],
      { compress: 0.85, format: 'jpeg' }
    );
  });

  it('returns original uri if full-screen optimization fails', async () => {
    ImageManipulator.manipulateAsync.mockRejectedValue(new Error('Resize error'));
    const result = await ImageOptimizer.optimizeForFullScreen('file://orig.jpg');
    expect(result).toBe('file://orig.jpg');
  });

  it('batch optimizes multiple images', async () => {
    ImageManipulator.manipulateAsync.mockImplementation((uri) =>
      Promise.resolve({ uri: `opt_${uri}` })
    );

    const results = await ImageOptimizer.batchOptimize(['img1.jpg', 'img2.jpg']);
    expect(results).toEqual(['opt_img1.jpg', 'opt_img2.jpg']);
  });

  it('optimizes image with high quality settings', async () => {
    ImageManipulator.manipulateAsync.mockResolvedValue({
      uri: 'file://hq.jpg',
    });

    const result = await ImageOptimizer.optimizeHighQuality('file://orig.jpg');
    expect(result).toBe('file://hq.jpg');
    expect(ImageManipulator.manipulateAsync).toHaveBeenCalledWith(
      'file://orig.jpg',
      [{ resize: { width: 1440 } }],
      { compress: 0.92, format: 'jpeg' }
    );
  });

  it('returns original URI when high quality optimization fails', async () => {
    ImageManipulator.manipulateAsync.mockRejectedValue(new Error('HQ error'));
    const result = await ImageOptimizer.optimizeHighQuality('file://orig.jpg');
    expect(result).toBe('file://orig.jpg');
  });

  it('picks preset fallback on non-web platforms via pickImageFromFiles', () => {
    const onSelected = jest.fn();
    const preset = { name: 'test.jpg', title: 'Test', uri: 'file://test.jpg' };
    ImageOptimizer.pickImageFromFiles(onSelected, preset);
    expect(onSelected).toHaveBeenCalledWith(preset);
  });

  it('returns original URI when optimization fails', async () => {
    ImageManipulator.manipulateAsync.mockRejectedValue(new Error('Corrupt image'));
    const result = await ImageOptimizer.optimizeForList('broken.jpg');
    expect(result).toBe('broken.jpg');
  });
});
