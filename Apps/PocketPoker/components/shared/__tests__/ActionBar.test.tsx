import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { ThemeProvider } from '@/components/shared/ThemeProvider';
import { ActionBar } from '../ActionBar';
import type { GameState } from '@/engine';

function wrap(ui: React.ReactElement) {
  return render(<ThemeProvider>{ui}</ThemeProvider>);
}

function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    phase: 'preflop',
    currentBet: 10,
    minRaise: 10,
    actingSeat: 0,
    seats: [
      {
        seatIndex: 0,
        playerId: 'p0',
        displayName: 'Alice',
        avatarId: 'a',
        color: '#f00',
        stack: 990,
        currentBet: 0,
        status: 'active',
        hasActedThisRound: false,
      },
      null, null, null, null, null, null, null,
    ],
    ...overrides,
  } as unknown as GameState;
}

test('shows Fold, Call X, Raise when currentBet > myBet', () => {
  const { getByText } = wrap(
    <ActionBar
      gameState={makeState()}
      myPlayerId="p0"
      onFold={jest.fn()}
      onCheckOrCall={jest.fn()}
      onRaise={jest.fn()}
    />,
  );
  expect(getByText('Fold')).toBeTruthy();
  expect(getByText('Call 10')).toBeTruthy();
  expect(getByText('Raise')).toBeTruthy();
});

test('shows Check when currentBet is 0', () => {
  const { getByText } = wrap(
    <ActionBar
      gameState={makeState({ currentBet: 0 })}
      myPlayerId="p0"
      onFold={jest.fn()}
      onCheckOrCall={jest.fn()}
      onRaise={jest.fn()}
    />,
  );
  expect(getByText('Check')).toBeTruthy();
});

test('calls onFold when fold pressed', () => {
  const onFold = jest.fn();
  const { getByText } = wrap(
    <ActionBar
      gameState={makeState()}
      myPlayerId="p0"
      onFold={onFold}
      onCheckOrCall={jest.fn()}
      onRaise={jest.fn()}
    />,
  );
  fireEvent.press(getByText('Fold'));
  expect(onFold).toHaveBeenCalled();
});

test('returns null when not my turn', () => {
  const { queryByText } = wrap(
    <ActionBar
      gameState={makeState({ actingSeat: 1 })}
      myPlayerId="p0"
      onFold={jest.fn()}
      onCheckOrCall={jest.fn()}
      onRaise={jest.fn()}
    />,
  );
  expect(queryByText('Fold')).toBeNull();
});
