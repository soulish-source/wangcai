const { createInitialGarden, syncGardenDerived } = require('./garden');

const STORAGE_KEY = 'wangcai-game-state';
const VERSION = 1;

const hasWx = typeof wx !== 'undefined';
const memoryStore = {};

function getStorageSync(key) {
  if (hasWx) return wx.getStorageSync(key);
  return memoryStore[key];
}

function setStorageSync(key, value) {
  if (hasWx) return wx.setStorageSync(key, value);
  memoryStore[key] = value;
}

function getDefaultState() {
  return {
    version: VERSION,
    player: {
      name: '旺财管家',
      coins: 120,
      stars: 0,
      tokens: 2,
      energy: 5,
      infiniteMode: false,
      bestScore: 0,
      lastRewards: null,
      levelsWon: 0,
    },
    progression: {
      currentLevel: 1,
      unlockedLevels: 1,
      lastPlayedAt: null,
    },
    garden: syncGardenDerived(createInitialGarden()),
  };
}

function normalizeState(input) {
  const base = getDefaultState();
  const merged = {
    ...base,
    ...(input || {}),
    player: {
      ...base.player,
      ...((input || {}).player || {}),
    },
    progression: {
      ...base.progression,
      ...((input || {}).progression || {}),
    },
    garden: syncGardenDerived({
      ...base.garden,
      ...((input || {}).garden || {}),
      slots: {
        ...base.garden.slots,
        ...((((input || {}).garden || {}).slots) || {}),
      },
      freeGrid: (((input || {}).garden || {}).freeGrid) || base.garden.freeGrid,
      tasks: (((input || {}).garden || {}).tasks) || base.garden.tasks,
      purchasedOptions: (((input || {}).garden || {}).purchasedOptions) || base.garden.purchasedOptions,
    }),
  };
  merged.version = VERSION;
  return merged;
}

function ensureGameState() {
  const existing = getStorageSync(STORAGE_KEY);
  if (!existing) {
    const defaultState = getDefaultState();
    setStorageSync(STORAGE_KEY, defaultState);
    return defaultState;
  }
  const normalized = normalizeState(existing);
  setStorageSync(STORAGE_KEY, normalized);
  return normalized;
}

function getGameState() {
  return normalizeState(getStorageSync(STORAGE_KEY) || getDefaultState());
}

function updateGameState(updater) {
  const current = getGameState();
  const next = typeof updater === 'function' ? updater(current) : updater;
  const normalized = normalizeState(next);
  setStorageSync(STORAGE_KEY, normalized);
  return normalized;
}

function resetGameState() {
  const next = getDefaultState();
  setStorageSync(STORAGE_KEY, next);
  return next;
}

module.exports = {
  STORAGE_KEY,
  getDefaultState,
  ensureGameState,
  getGameState,
  updateGameState,
  resetGameState,
};
