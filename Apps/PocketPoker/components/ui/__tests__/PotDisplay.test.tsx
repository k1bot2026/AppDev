import React from 'react';
import { render } from '@testing-library/react-native';
import { ThemeProvider } from '@/components/shared/ThemeProvider';
import { PotDisplay } from '../PotDisplay';

function wrap(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

test('renders pot amount', () => {
  const { getByText } = wrap(<PotDisplay amount={450} />);
  expect(getByText('450')).toBeTruthy();
});

test('renders POT label', () => {
  const { getByText } = wrap(<PotDisplay amount={0} />);
  expect(getByText('POT')).toBeTruthy();
});

test('formats large amounts', () => {
  const { getByText } = wrap(<PotDisplay amount={2500} />);
  expect(getByText('2,500')).toBeTruthy();
});

test('has accessibility label', () => {
  const { getByLabelText } = wrap(<PotDisplay amount={300} />);
  expect(getByLabelText('Pot 300')).toBeTruthy();
});
