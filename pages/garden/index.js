const { getGameState, updateGameState } = require('../../utils/storage');
const { DECORATION_SLOTS, FREE_ITEMS, getOptionMeta } = require('../../utils/garden');

function getNextTask(tasks = []) {
  return tasks.find((task) => !task.done) || null;
}

function buildGardenView(state) {
  const { player, garden } = state;
  const slotViews = DECORATION_SLOTS.map((slot) => ({
    key: slot.key,
    name: slot.name,
    description: slot.description,
    current: getOptionMeta(slot.key, garden.slots[slot.key]),
  }));
  return {
    player,
    nextTask: getNextTask(garden.tasks),
    modeLabel: player.infiniteMode ? '无限模式：任务免星星消耗' : '常规模式',
    slotViews,
    freeGrid: garden.freeGrid.map((row, rowIndex) => row.map((cell, colIndex) => ({
      row: rowIndex,
      col: colIndex,
      label: cell ? `${cell.icon}` : '＋',
      name: cell ? cell.name : '空地',
      filled: !!cell,
      cellKey: `${rowIndex}-${colIndex}`,
    }))),
    placedCount: garden.freeGrid.flat().filter(Boolean).length,
    layoutScore: garden.layoutScore,
    availableItemsText: FREE_ITEMS.map((item) => `${item.icon}${item.name}`).join(' '),
  };
}

Page({
  data: {
    player: {},
    nextTask: null,
    modeLabel: '',
    slotViews: [],
    freeGrid: [],
    placedCount: 0,
    layoutScore: 0,
    availableItemsText: '',
  },
  onShow() {
    const state = getGameState();
    this.setData(buildGardenView(state));
  },
  goLevel() {
    wx.navigateTo({ url: '/pages/level/index' });
  },
  openSlot(event) {
    const { slot } = event.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/decorate/index?slot=${slot}` });
  },
  openDecorate() {
    wx.navigateTo({ url: '/pages/decorate/index' });
  },
  finishTask() {
    const state = getGameState();
    const task = getNextTask(state.garden.tasks);
    if (!task) {
      wx.showToast({ title: '任务都做完了', icon: 'none' });
      return;
    }
    if (!state.player.infiniteMode && state.player.stars < task.needStars) {
      wx.showToast({ title: '星星还不够，先去闯关', icon: 'none' });
      return;
    }
    const next = updateGameState((current) => {
      const draft = JSON.parse(JSON.stringify(current));
      const target = draft.garden.tasks.find((item) => item.id === task.id);
      if (target && !target.done) {
        target.done = true;
        if (!draft.player.infiniteMode) {
          draft.player.stars = Math.max(0, draft.player.stars - target.needStars);
        }
        draft.player.coins += target.rewardCoins;
      }
      return draft;
    });
    this.setData(buildGardenView(next));
    wx.showToast({ title: '任务完成，奖励已到账', icon: 'success' });
  },
});
