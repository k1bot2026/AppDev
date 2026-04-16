let counter = 0;
module.exports = {
  nanoid: () => `test-id-${++counter}-${Math.random().toString(36).slice(2)}`,
  customAlphabet: (_alphabet, defaultSize = 21) => (size) => `custom-id-${++counter}`.slice(0, size ?? defaultSize),
};
