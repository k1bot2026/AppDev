import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ThemeProvider } from '@/components/shared/ThemeProvider';
import { Button } from '../Button';
import * as Haptics from 'expo-haptics';

function wrap(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

test('renders label', () => {
  const { getByText } = wrap(<Button label="Test Button" />);
  expect(getByText('Test Button')).toBeTruthy();
});

test('calls onPress when pressed', () => {
  const onPress = jest.fn();
  const { getByRole } = wrap(<Button label="Tap Me" onPress={onPress} />);
  fireEvent.press(getByRole('button'));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('does not call onPress when disabled', () => {
  const onPress = jest.fn();
  const { getByRole } = wrap(<Button label="Disabled" onPress={onPress} disabled />);
  fireEvent.press(getByRole('button'));
  expect(onPress).not.toHaveBeenCalled();
});

test('calls haptic on press', () => {
  const { getByRole } = wrap(<Button label="Haptic" haptic="medium" />);
  fireEvent.press(getByRole('button'));
  expect(Haptics.impactAsync).toHaveBeenCalled();
});

test('no haptic when haptic=false', () => {
  (Haptics.impactAsync as jest.Mock).mockClear();
  const { getByRole } = wrap(<Button label="No Haptic" haptic={false} />);
  fireEvent.press(getByRole('button'));
  expect(Haptics.impactAsync).not.toHaveBeenCalled();
});
