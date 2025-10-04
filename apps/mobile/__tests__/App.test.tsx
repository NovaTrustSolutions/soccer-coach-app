/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

describe('App Component', () => {
  test('renders correctly', async () => {
    await ReactTestRenderer.act(() => {
      ReactTestRenderer.create(<App />);
    });
  });

  test('renders without crashing', () => {
    const tree = ReactTestRenderer.create(<App />).toJSON();
    expect(tree).toBeTruthy();
  });
});
