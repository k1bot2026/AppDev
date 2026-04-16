import { useUiStore } from '../uiStore';

beforeEach(() => {
  useUiStore.setState({ activeGameId: null, toast: null });
});

test('setActiveGameId updates activeGameId', () => {
  useUiStore.getState().setActiveGameId('game-1');
  expect(useUiStore.getState().activeGameId).toBe('game-1');
});

test('showToast sets toast with default kind info', () => {
  useUiStore.getState().showToast('hello');
  expect(useUiStore.getState().toast).toEqual({ message: 'hello', kind: 'info' });
});

test('showToast accepts explicit kind', () => {
  useUiStore.getState().showToast('oops', 'error');
  expect(useUiStore.getState().toast?.kind).toBe('error');
});

test('dismissToast clears toast', () => {
  useUiStore.getState().showToast('bye');
  useUiStore.getState().dismissToast();
  expect(useUiStore.getState().toast).toBeNull();
});
