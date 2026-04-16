export type Suit = 'h' | 'd' | 's' | 'c';
export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | 'T' | 'J' | 'Q' | 'K' | 'A';

export type Card = `${Rank}${Suit}`;

export type PlayerId = string;

export type Seat = {
  seatIndex: number;
  playerId: PlayerId;
  displayName: string;
  avatarId: string;
  color: string;
  stack: number;
  currentBet: number;
  status: 'active' | 'folded' | 'allIn' | 'sittingOut' | 'disconnected';
  holeCards?: [Card, Card];
  hasActedThisRound: boolean;
};

export type SidePot = {
  amount: number;
  eligibleSeats: number[];
};

export type Phase =
  | 'lobby'
  | 'hand_setup'
  | 'preflop'
  | 'flop'
  | 'turn'
  | 'river'
  | 'showdown'
  | 'paused'
  | 'ended';

export type Mode = 'physical' | 'virtual' | 'tracked';

export type GameConfig = {
  blinds: { sb: number; bb: number };
  ante: number;
  startingStack: number;
  maxPlayers: number;
  mode: Mode;
};

export type ActionRecord = {
  handNumber: number;
  phase: Phase;
  seatIndex: number;
  kind: IntentKind;
  amount?: number;
  timestamp: number;
};

export type PendingPlayer = {
  playerId: PlayerId;
  displayName: string;
  avatarId: string;
  color: string;
};

export type GameState = {
  gameId: string;
  phase: Phase;
  config: GameConfig;
  seats: (Seat | null)[];
  pendingPlayers: Record<PlayerId, PendingPlayer>;
  dealerSeat: number;
  smallBlindSeat: number;
  bigBlindSeat: number;
  actingSeat: number | null;
  pot: { main: number; sidePots: SidePot[] };
  currentBet: number;
  minRaise: number;
  lastAggressorSeat: number | null;
  board: { flop?: [Card, Card, Card]; turn?: Card; river?: Card };
  deck?: Card[];
  handNumber: number;
  actionHistory: ActionRecord[];
  pausedReason?: { type: 'disconnect' | 'manual'; playerIds: PlayerId[] };
  previousState?: GameState;
};

// ---- Intents (client → host) ----

export type IntentKind =
  | 'JOIN'
  | 'LEAVE'
  | 'SIT_DOWN'
  | 'READY'
  | 'START_HAND'
  | 'CHECK'
  | 'CALL'
  | 'RAISE'
  | 'FOLD'
  | 'ALL_IN'
  | 'ADVANCE_PHASE'
  | 'DECLARE_WINNER'
  | 'UNDO_LAST_HAND'
  | 'PAUSE'
  | 'RESUME'
  | 'KICK'
  | 'ADJUST_STACK'
  | 'UPDATE_BLINDS';

export type Intent =
  | { kind: 'JOIN'; playerId: PlayerId; displayName: string; avatarId: string; color: string }
  | { kind: 'LEAVE'; playerId: PlayerId }
  | { kind: 'SIT_DOWN'; playerId: PlayerId; seatIndex: number }
  | { kind: 'READY'; playerId: PlayerId }
  | { kind: 'START_HAND' }
  | { kind: 'CHECK'; playerId: PlayerId }
  | { kind: 'CALL'; playerId: PlayerId }
  | { kind: 'RAISE'; playerId: PlayerId; amount: number }
  | { kind: 'FOLD'; playerId: PlayerId }
  | { kind: 'ALL_IN'; playerId: PlayerId }
  | { kind: 'ADVANCE_PHASE'; playerId: PlayerId }
  | { kind: 'DECLARE_WINNER'; playerId: PlayerId; winnerSeatIndex: number }
  | { kind: 'UNDO_LAST_HAND'; playerId: PlayerId }
  | { kind: 'PAUSE'; playerId: PlayerId; reason: 'manual' | 'disconnect'; affectedPlayerIds?: PlayerId[] }
  | { kind: 'RESUME'; playerId: PlayerId }
  | { kind: 'KICK'; playerId: PlayerId; targetPlayerId: PlayerId }
  | { kind: 'ADJUST_STACK'; playerId: PlayerId; targetSeatIndex: number; delta: number }
  | { kind: 'UPDATE_BLINDS'; playerId: PlayerId; sb: number; bb: number; ante: number };

// ---- Events (host → clients, informational) ----

export type GameEvent =
  | { kind: 'PLAYER_JOINED'; playerId: PlayerId }
  | { kind: 'PLAYER_LEFT'; playerId: PlayerId }
  | { kind: 'HAND_STARTED'; handNumber: number }
  | { kind: 'BET_POSTED'; seatIndex: number; amount: number; reason: 'blind_small' | 'blind_big' | 'ante' }
  | { kind: 'ACTION_TAKEN'; seatIndex: number; action: IntentKind; amount?: number }
  | { kind: 'PHASE_ADVANCED'; from: Phase; to: Phase }
  | { kind: 'POT_AWARDED'; winnerSeatIndex: number; amount: number }
  | { kind: 'HAND_ENDED'; handNumber: number }
  | { kind: 'PAUSED'; reason: string }
  | { kind: 'RESUMED' }
  | { kind: 'ERROR'; code: string; message: string };

// ---- Reducer contract ----

export type ReduceResult =
  | { ok: true; state: GameState; events: GameEvent[] }
  | { ok: false; error: { code: string; message: string } };
