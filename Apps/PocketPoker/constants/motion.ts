export const motion = {
  durations: {
    instant: 80,
    fast: 150,
    base: 220,
    slow: 320,
    slower: 480,
  },
  springs: {
    snappy: { damping: 18, stiffness: 260, mass: 0.9 },
    gentle: { damping: 22, stiffness: 160, mass: 1 },
    chunky: { damping: 14, stiffness: 220, mass: 1.2 },
  },
} as const;
