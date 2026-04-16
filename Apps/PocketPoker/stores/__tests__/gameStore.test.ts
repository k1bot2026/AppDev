import { useGameStore } from '../gameStore';
import type { GameState } from '@/engine';

const minState = { phase: 'lobby', seats: [] } as unknown as GameState;

function makeHostSession(state = minState) {
  const listeners: Array<(s: GameState) => void> = [];
  return {
    getState: jest.fn(() => state),
    stop: jest.fn(),
    applyLocalIntent: jest.fn(),
    onStateChange: jest.fn((l: any) => { listeners.push(l); return () => {}; }),
    _notifyState: (s: GameState) => listeners.forEach((l) => l(s)),
  };
}

function makeClientSession() {
  return {
    sendIntent: jest.fn(),
    close: jest.fn(),
    requestSnapshot: jest.fn(),
  };
}

beforeEach(() => {
  useGameStore.setState({ role: 'idle', state: null, assignedPlayerId: null, error: null });
});

test('attachHost sets role to host and initial state', () => {
  const session = makeHostSession();
  useGameStore.getState().attachHost(session);
  expect(useGameStore.getState().role).toBe('host');
  expect(useGameStore.getState().state).toBe(minState);
});

test('host state change propagates to store', () => {
  const session = makeHostSession();
  useGameStore.getState().attachHost(session);
  const newState = { ...minState, phase: 'preflop' } as unknown as GameState;
  session._notifyState(newState);
  expect(useGameStore.getState().state?.phase).toBe('preflop');
});

test('attachClient sets role to client and playerId', () => {
  const session = makeClientSession();
  useGameStore.getState().attachClient(session, 'p42');
  expect(useGameStore.getState().role).toBe('client');
  expect(useGameStore.getState().assignedPlayerId).toBe('p42');
});

test('sendIntent routes to host when role is host', () => {
  const session = makeHostSession();
  useGameStore.getState().attachHost(session);
  useGameStore.getState().sendIntent({ kind: 'START_HAND' });
  expect(session.applyLocalIntent).toHaveBeenCalledWith({ kind: 'START_HAND' });
});

test('sendIntent routes to client when role is client', () => {
  const session = makeClientSession();
  useGameStore.getState().attachClient(session, 'p1');
  useGameStore.getState().sendIntent({ kind: 'FOLD', playerId: 'p1' });
  expect(session.sendIntent).toHaveBeenCalledWith({ kind: 'FOLD', playerId: 'p1' });
});

test('detach resets state and stops sessions', () => {
  const host = makeHostSession();
  useGameStore.getState().attachHost(host);
  useGameStore.getState().detach();
  expect(host.stop).toHaveBeenCalled();
  expect(useGameStore.getState().role).toBe('idle');
  expect(useGameStore.getState().state).toBeNull();
});
