import React from 'react';
import { render } from '@testing-library/react-native';
import { ThemeProvider } from '@/components/shared/ThemeProvider';
import { ChipStack } from '../ChipStack';

function wrap(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

test('renders amount as text', () => {
  const { getByText } = wrap(<ChipStack amount={500} />);
  expect(getByText('500')).toBeTruthy();
});

test('formats 1000 as 1,000', () => {
  const { getByText } = wrap(<ChipStack amount={1000} />);
  expect(getByText('1,000')).toBeTruthy();
});

test('renders with sm size', () => {
  const { getByLabelText } = wrap(<ChipStack amount={50} size="sm" />);
  expect(getByLabelText('50 chips')).toBeTruthy();
});
