import React from 'react';
import { render } from '@testing-library/react-native';
import { ThemeProvider } from '@/components/shared/ThemeProvider';
import { SeatView } from '../Seat';
import type { Seat } from '@/engine';

function wrap(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

const seat: Seat = {
  seatIndex: 0,
  playerId: 'p0',
  displayName: 'Alice',
  avatarId: 'a',
  color: '#ff0000',
  stack: 950,
  currentBet: 50,
  status: 'active',
  hasActedThisRound: false,
};

test('renders player name', () => {
  const { getByText } = wrap(
    <SeatView seat={seat} isDealer={false} isSB={false} isBB={false} isActing={false} />,
  );
  expect(getByText('Alice')).toBeTruthy();
});

test('shows dealer badge when isDealer', () => {
  const { getByText } = wrap(
    <SeatView seat={seat} isDealer={true} isSB={false} isBB={false} isActing={false} />,
  );
  expect(getByText('D')).toBeTruthy();
});

test('shows acting ring label when isActing', () => {
  const { getByLabelText } = wrap(
    <SeatView seat={seat} isDealer={false} isSB={false} isBB={false} isActing={true} />,
  );
  expect(getByLabelText(/Alice/)).toBeTruthy();
});

test('renders empty seat', () => {
  const { getByText } = wrap(
    <SeatView seat={null} isDealer={false} isSB={false} isBB={false} isActing={false} />,
  );
  expect(getByText('Empty')).toBeTruthy();
});

test('shows stack in full layout', () => {
  const { getByText } = wrap(
    <SeatView seat={seat} isDealer={false} isSB={false} isBB={false} isActing={false} layout="full" />,
  );
  expect(getByText('950')).toBeTruthy();
});
