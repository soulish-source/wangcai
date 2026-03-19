const { DECORATION_SLOTS, FREE_ITEMS } = require('../data/decorations');

const DEFAULT_SLOTS = DECORATION_SLOTS.reduce((acc, slot) => {
  acc[slot.key] = slot.options[0].id;
  return acc;
}, {});

const DEFAULT_TASKS = [
  {
    id: 'task_gate',
    title: '把花园入口收拾得像样一点',
    slot: 'gate',
    needStars: 1,
    rewardCoins: 30,
    done: false,
  },
  {
    id: 'task_bench',
    title: '给旺财安排一个午睡角落',
    slot: 'bench',
    needStars: 2,
    rewardCoins: 45,
    done: false,
  },
  {
    id: 'task_flowerbed',
    title: '让中央花坛真正亮起来',
    slot: 'flowerbed',
    needStars: 4,
    rewardCoins: 80,
    done: false,
  },
];

const createDefaultFreeGrid = () => Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => null));

const clone = (data) => JSON.parse(JSON.stringify(data));

const getSlotMeta = (slotKey) => DECORATION_SLOTS.find((slot) => slot.key === slotKey);

const getOptionMeta = (slotKey, optionId) => {
  const slot = getSlotMeta(slotKey);
  return slot ? slot.options.find((option) => option.id === optionId) : null;
};

const getFreeItemMeta = (itemId) => FREE_ITEMS.find((item) => item.id === itemId);

const createInitialGarden = () => ({
  slots: { ...DEFAULT_SLOTS },
  purchasedOptions: Object.values(DEFAULT_SLOTS),
  freeGrid: createDefaultFreeGrid(),
  tasks: clone(DEFAULT_TASKS),
  layoutScore: 0,
});

const calculateLayoutScore = (garden) => {
  const filled = garden.freeGrid.flat().filter(Boolean).length;
  const upgradedSlots = Object.entries(garden.slots).filter(([slotKey, optionId]) => {
    const slot = getSlotMeta(slotKey);
    return slot && optionId !== slot.options[0].id;
  }).length;
  return filled * 10 + upgradedSlots * 25;
};

const syncGardenDerived = (garden) => ({
  ...garden,
  layoutScore: calculateLayoutScore(garden),
});

module.exports = {
  DECORATION_SLOTS,
  FREE_ITEMS,
  DEFAULT_TASKS,
  DEFAULT_SLOTS,
  createDefaultFreeGrid,
  createInitialGarden,
  getSlotMeta,
  getOptionMeta,
  getFreeItemMeta,
  syncGardenDerived,
};
