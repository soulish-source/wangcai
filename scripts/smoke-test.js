const assert = require('assert');
const { startLevel, trySwap, findMatches, resolveBoard } = require('../utils/game');
const { getDefaultState } = require('../utils/storage');
const { syncGardenDerived } = require('../utils/garden');

const sequence = [0.05, 0.25, 0.45, 0.65, 0.85];
let cursor = 0;
const cycleRandom = () => {
  const value = sequence[cursor % sequence.length];
  cursor += 1;
  return value;
};

const board = [
  ['berry', 'leaf', 'sun', 'ocean', 'plum', 'sun'],
  ['leaf', 'berry', 'berry', 'plum', 'leaf', 'ocean'],
  ['plum', 'sun', 'leaf', 'berry', 'sun', 'plum'],
  ['ocean', 'leaf', 'berry', 'sun', 'leaf', 'berry'],
  ['sun', 'plum', 'leaf', 'ocean', 'berry', 'leaf'],
  ['berry', 'sun', 'plum', 'leaf', 'ocean', 'sun'],
].map((row, rowIndex) => row.map((color, colIndex) => ({ color, row: rowIndex, col: colIndex })));

assert.equal(findMatches(board).matches.length, 0, 'initial board should have no matches');

const testState = {
  ...startLevel(1),
  board,
  movesLeft: 5,
};

const swapped = trySwap(testState, { row: 2, col: 2 }, { row: 2, col: 3 }, cycleRandom);
assert.equal(swapped.status === 'playing' || swapped.status === 'won', true, 'valid swap should resolve');
assert.ok(swapped.score > 0, 'score should increase after valid swap');

const resolved = resolveBoard([
  [
    { color: 'berry' },
    { color: 'berry' },
    { color: 'berry' },
    { color: 'leaf' },
    { color: 'sun' },
    { color: 'ocean' }
  ],
  [
    { color: 'leaf' },
    { color: 'sun' },
    { color: 'plum' },
    { color: 'leaf' },
    { color: 'sun' },
    { color: 'ocean' }
  ],
  [
    { color: 'leaf' },
    { color: 'sun' },
    { color: 'plum' },
    { color: 'leaf' },
    { color: 'sun' },
    { color: 'ocean' }
  ],
  [
    { color: 'leaf' },
    { color: 'sun' },
    { color: 'plum' },
    { color: 'berry' },
    { color: 'plum' },
    { color: 'leaf' }
  ],
  [
    { color: 'sun' },
    { color: 'plum' },
    { color: 'leaf' },
    { color: 'ocean' },
    { color: 'berry' },
    { color: 'leaf' }
  ],
  [
    { color: 'berry' },
    { color: 'sun' },
    { color: 'plum' },
    { color: 'leaf' },
    { color: 'ocean' },
    { color: 'sun' }
  ],
]);
assert.ok(resolved.cleared >= 3, 'resolveBoard should clear matches');

const defaultState = getDefaultState();
const scoredGarden = syncGardenDerived(defaultState.garden);
assert.ok(scoredGarden.layoutScore >= 0, 'garden layout score should be defined');

console.log('smoke-test passed');
