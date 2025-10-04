import { Image, ImageProps, Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export interface OptimizedImageProps extends Omit<ImageProps, 'source'> {
  source: {
    uri: string;
    width?: number;
    height?: number;
    priority?: 'high' | 'normal' | 'low';
  };
  enableLazyLoading?: boolean;
  enableProgressiveLoading?: boolean;
  quality?: 'low' | 'medium' | 'high';
  resizeMode?: 'cover' | 'contain' | 'stretch' | 'repeat' | 'center';
}

export class ImageOptimizer {
  private static instance: ImageOptimizer;
  private imageCache = new Map<string, string>();
  private preloadQueue: Array<{ uri: string; priority: string }> = [];
  private isPreloading = false;

  static getInstance(): ImageOptimizer {
    if (!ImageOptimizer.instance) {
      ImageOptimizer.instance = new ImageOptimizer();
    }
    return ImageOptimizer.instance;
  }

  // Optimize image URI with size and quality parameters
  optimizeImageUri(
    uri: string,
    options: {
      width?: number;
      height?: number;
      quality?: number;
      format?: 'webp' | 'jpeg' | 'png';
    } = {}
  ): string {
    if (!uri) return uri;

    try {
      // Simple string-based parameter addition for React Native
      const params: string[] = [];

      if (options.width) params.push(`w=${options.width}`);
      if (options.height) params.push(`h=${options.height}`);
      if (options.quality) params.push(`q=${options.quality}`);
      if (options.format) params.push(`f=${options.format}`);

      // Add timestamp to bust cache when needed
      params.push(`t=${Date.now()}`);

      const separator = uri.includes('?') ? '&' : '?';
      return params.length > 0 ? `${uri}${separator}${params.join('&')}` : uri;
    } catch {
      // Return original URI if processing fails
      return uri;
    }
  }

  // Get optimal image dimensions based on screen size and layout
  getOptimalDimensions(
    originalWidth: number,
    originalHeight: number,
    maxWidth?: number,
    maxHeight?: number
  ): { width: number; height: number } {
    const maxW = maxWidth || screenWidth;
    const maxH = maxHeight || screenHeight;

    const aspectRatio = originalWidth / originalHeight;

    let width = maxW;
    let height = width / aspectRatio;

    if (height > maxH) {
      height = maxH;
      width = height * aspectRatio;
    }

    return {
      width: Math.round(width),
      height: Math.round(height),
    };
  }

  // Preload critical images
  async preloadImages(uris: string[], priority: 'high' | 'normal' | 'low' = 'normal'): Promise<void> {
    const validUris = uris.filter(uri => uri && !this.imageCache.has(uri));

    if (validUris.length === 0) return;

    this.preloadQueue.push(
      ...validUris.map(uri => ({ uri, priority }))
    );

    this.processPreloadQueue();
  }

  private async processPreloadQueue(): Promise<void> {
    if (this.isPreloading || this.preloadQueue.length === 0) return;

    this.isPreloading = true;

    // Sort by priority
    this.preloadQueue.sort((a, b) => {
      const priorityOrder: Record<string, number> = { high: 0, normal: 1, low: 2 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });

    const batchSize = 3; // Preload 3 images at a time

    while (this.preloadQueue.length > 0) {
      const batch = this.preloadQueue.splice(0, batchSize);

      const preloadPromises = batch.map(({ uri }) =>
        this.preloadSingleImage(uri)
      );

      await Promise.allSettled(preloadPromises);

      // Small delay between batches to avoid overwhelming the network
      if (this.preloadQueue.length > 0) {
        await new Promise<void>(resolve => setTimeout(resolve, 100));
      }
    }

    this.isPreloading = false;
  }

  private async preloadSingleImage(uri: string): Promise<void> {
    return new Promise((resolve) => {
      const img = Image.prefetch(uri);
      img.then(() => {
        this.imageCache.set(uri, 'loaded');
        resolve();
      }).catch(() => {
        // Silently fail for preload
        resolve();
      });
    });
  }

  // Get cached image URI or original if not cached
  getCachedImageUri(uri: string): string {
    return this.imageCache.get(uri) || uri;
  }

  // Clear image cache
  clearImageCache(): void {
    this.imageCache.clear();
  }

  // Get cache statistics
  getCacheStats(): { size: number; uris: string[] } {
    return {
      size: this.imageCache.size,
      uris: Array.from(this.imageCache.keys()),
    };
  }

  // Create optimized image component props
  getOptimizedImageProps(
    source: { uri: string; width?: number; height?: number },
    options: {
      maxWidth?: number;
      maxHeight?: number;
      quality?: 'low' | 'medium' | 'high';
      enableLazyLoading?: boolean;
      priority?: 'high' | 'normal' | 'low';
    } = {}
  ): Partial<OptimizedImageProps> {
    const {
      maxWidth = screenWidth,
      maxHeight = screenHeight,
      quality = 'medium',
      enableLazyLoading = true,
      priority = 'normal',
    } = options;

    // Calculate optimal dimensions
    const optimalDimensions = source.width && source.height
      ? this.getOptimalDimensions(source.width, source.height, maxWidth, maxHeight)
      : { width: maxWidth, height: maxHeight };

    // Optimize URI based on quality
    const qualityMap = { low: 60, medium: 80, high: 95 };
    const optimizedUri = this.optimizeImageUri(source.uri, {
      width: optimalDimensions.width,
      height: optimalDimensions.height,
      quality: qualityMap[quality],
      format: 'webp', // Prefer WebP for better compression
    });

    return {
      source: {
        uri: optimizedUri,
        width: optimalDimensions.width,
        height: optimalDimensions.height,
        priority,
      },
      enableLazyLoading,
      enableProgressiveLoading: quality === 'low',
      quality,
      resizeMode: 'cover',
    };
  }

  // Batch optimize multiple images
  batchOptimizeImages(
    sources: Array<{ uri: string; width?: number; height?: number }>,
    options: {
      maxWidth?: number;
      maxHeight?: number;
      quality?: 'low' | 'medium' | 'high';
    } = {}
  ): Array<Partial<OptimizedImageProps>> {
    return sources.map(source =>
      this.getOptimizedImageProps(source, options)
    );
  }
}