const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  transformer: {
    getTransformOptions: async () => ({
      transform: {
        experimentalImportSupport: false,
        inlineRequires: true,
      },
    }),
    // Enable optimized transformer for better performance
    minifierPath: 'metro-minifier-terser',
    minifierConfig: {
      // Terser options for better minification
      compress: {
        drop_console: true, // Remove console.log in production
        drop_debugger: true,
        pure_funcs: ['console.log', 'console.info', 'console.debug'],
      },
      mangle: {
        safari10: true,
      },
      format: {
        comments: false,
      },
    },
  },
  resolver: {
    // Optimize module resolution
    unstable_enableSymlinks: true,
    unstable_enablePackageExports: true,
  },
  serializer: {
    // Optimize bundle serialization
    experimentalSerializerHook: (graph, options) => {
      // Custom serialization logic can be added here
      return null;
    },
  },
  maxWorkers: 2, // Limit workers for better memory usage
  resetCache: false,
  // Enable source maps for better debugging in development
  ...(process.env.NODE_ENV === 'development' && {
    transformer: {
      ...config.transformer,
      minifierConfig: {
        ...config.transformer.minifierConfig,
        compress: {
          ...config.transformer.minifierConfig.compress,
          drop_console: false, // Keep console.log in development
        },
      },
    },
  }),
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
