import React, { ReactElement } from 'react';
// import { render, RenderOptions } from '@testing-library/react-native';
import { ThemeProvider } from '../../theme/ThemeProvider';
import { SoccerTheme } from '../../theme/SoccerTheme';

// Mock theme provider for tests
const MockThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <ThemeProvider theme={SoccerTheme}>{children}</ThemeProvider>
);

// Custom render function that includes theme provider
// const customRender = (
//   ui: ReactElement,
//   options?: Omit<RenderOptions, 'wrapper'>,
// ) => render(ui, { wrapper: MockThemeProvider, ...options });

// Re-export everything from testing library
// export * from '@testing-library/react-native';

// Override render method
// export { customRender as render };

// Common test helpers
export const createMockNavigation = () => ({
  navigate: jest.fn(),
  goBack: jest.fn(),
  reset: jest.fn(),
  setParams: jest.fn(),
  dispatch: jest.fn(),
});

export const mockApiResponse = (data: any) => ({
  data,
  status: 200,
  statusText: 'OK',
  headers: {},
  config: {},
});

export const mockApiError = (message: string, status: number = 400) => ({
  response: {
    data: { message },
    status,
    statusText: 'Error',
    headers: {},
    config: {},
  },
});

export const waitForNextTick = () => new Promise<void>(resolve => setImmediate(resolve));

// Helper to mock timers
export const mockTimers = () => {
  jest.useFakeTimers();
  return () => jest.useRealTimers();
};

// Helper to mock AsyncStorage
export const mockAsyncStorage = () => {
  const mockStorage: { [key: string]: string } = {};

  return {
    getItem: jest.fn((key: string) => Promise.resolve(mockStorage[key] || null)),
    setItem: jest.fn((key: string, value: string) => {
      mockStorage[key] = value;
      return Promise.resolve();
    }),
    removeItem: jest.fn((key: string) => {
      delete mockStorage[key];
      return Promise.resolve();
    }),
    clear: jest.fn(() => {
      Object.keys(mockStorage).forEach(key => delete mockStorage[key]);
      return Promise.resolve();
    }),
    getAllKeys: jest.fn(() => Promise.resolve(Object.keys(mockStorage))),
    multiGet: jest.fn((keys: string[]) =>
      Promise.resolve(keys.map(key => [key, mockStorage[key] || null]))
    ),
    multiSet: jest.fn((pairs: [string, string][]) => {
      pairs.forEach(([key, value]) => {
        mockStorage[key] = value;
      });
      return Promise.resolve();
    }),
  };
};