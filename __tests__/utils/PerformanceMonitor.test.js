import { PerformanceMonitor } from '../../utils/PerformanceMonitor';

describe('PerformanceMonitor Utility Tests', () => {
  beforeEach(() => {
    PerformanceMonitor.reset();
  });

  it('tracks render start and end time', () => {
    PerformanceMonitor.startRender('GalleryScreen');
    const elapsed = PerformanceMonitor.endRender('GalleryScreen');
    expect(typeof elapsed).toBe('number');
  });

  it('handles warning if endRender called without startRender', () => {
    const elapsed = PerformanceMonitor.endRender('NonExistent');
    expect(elapsed).toBe(0);
  });

  it('logs memory warning and summarizes metrics', () => {
    PerformanceMonitor.logMemoryWarning();
    PerformanceMonitor.logMemoryWarning();

    const summary = PerformanceMonitor.getSummary();
    expect(summary.memoryWarnings).toBe(2);
    expect(summary.activeRenders).toBe(0);
  });

  it('resets metrics correctly', () => {
    PerformanceMonitor.logMemoryWarning();
    PerformanceMonitor.reset();
    const summary = PerformanceMonitor.getSummary();
    expect(summary.memoryWarnings).toBe(0);
  });
});
