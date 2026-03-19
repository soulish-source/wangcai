const { getGameState, updateGameState } = require('../../utils/storage');
const { DECORATION_SLOTS, FREE_ITEMS, getSlotMeta } = require('../../utils/garden');

const SLOT_TABS = DECORATION_SLOTS.map((slot) => ({ key: slot.key, label: slot.name }));

function buildView(state, activeSlotKey, selectedFreeItemId) {
  const slot = getSlotMeta(activeSlotKey) || DECORATION_SLOTS[0];
  return {
    player: state.player,
    slotTabs: SLOT_TABS.map((item) => ({ ...item, active: item.key === slot.key })),
    activeSlotKey: slot.key,
    activeSlotName: slot.name,
    modeLabel: state.player.infiniteMode ? '无限模式已开启' : '常规模式',
    slotOptions: slot.options.map((option) => ({
      ...option,
      selected: state.garden.slots[slot.key] === option.id,
      purchasedText: state.garden.purchasedOptions.includes(option.id) ? '· 已购' : '',
    })),
    freeItems: FREE_ITEMS.map((item) => ({
      ...item,
      selected: item.id === selectedFreeItemId,
    })),
    freeGrid: state.garden.freeGrid.map((row, rowIndex) => row.map((cell, colIndex) => ({
      row: rowIndex,
      col: colIndex,
      filled: !!cell,
      icon: cell ? cell.icon : '＋',
      name: cell ? cell.name : '空地',
      cellKey: `${rowIndex}-${colIndex}`,
    }))),
  };
}

Page({
  data: {
    player: {},
    slotTabs: [],
    activeSlotKey: 'gate',
    activeSlotName: '',
    modeLabel: '',
    slotOptions: [],
    freeItems: [],
    freeGrid: [],
    selectedFreeItemId: 'pot_yellow',
  },
  onLoad(query) {
    const activeSlotKey = query.slot || 'gate';
    const selectedFreeItemId = 'pot_yellow';
    const state = getGameState();
    this.setData({
      ...buildView(state, activeSlotKey, selectedFreeItemId),
      selectedFreeItemId,
    });
  },
  refresh() {
    const state = getGameState();
    this.setData(buildView(state, this.data.activeSlotKey, this.data.selectedFreeItemId));
  },
  switchSlot(event) {
    const activeSlotKey = event.currentTarget.dataset.slot;
    const state = getGameState();
    this.setData(buildView(state, activeSlotKey, this.data.selectedFreeItemId));
  },
  selectSlotOption(event) {
    const optionId = event.currentTarget.dataset.option;
    const activeSlotKey = this.data.activeSlotKey;
    const state = getGameState();
    const slot = DECORATION_SLOTS.find((item) => item.key === activeSlotKey);
    const option = slot.options.find((item) => item.id === optionId);
    const purchased = state.garden.purchasedOptions.includes(optionId);
    if (!purchased && !state.player.infiniteMode) {
      if (state.player.coins < option.cost || state.player.stars < option.stars) {
        wx.showToast({ title: '金币或星星不足', icon: 'none' });
        return;
      }
    }
    updateGameState((current) => {
      const draft = JSON.parse(JSON.stringify(current));
      draft.garden.slots[activeSlotKey] = optionId;
      if (!draft.garden.purchasedOptions.includes(optionId)) {
        draft.garden.purchasedOptions.push(optionId);
        if (!draft.player.infiniteMode) {
          draft.player.coins = Math.max(0, draft.player.coins - option.cost);
          draft.player.stars = Math.max(0, draft.player.stars - option.stars);
        }
      }
      return draft;
    });
    this.refresh();
    wx.showToast({ title: '装修已应用', icon: 'success' });
  },
  selectFreeItem(event) {
    const selectedFreeItemId = event.currentTarget.dataset.item;
    const state = getGameState();
    this.setData({
      selectedFreeItemId,
      ...buildView(state, this.data.activeSlotKey, selectedFreeItemId),
    });
  },
  tapCell(event) {
    const { row, col } = event.currentTarget.dataset;
    const itemId = this.data.selectedFreeItemId;
    const itemMeta = FREE_ITEMS.find((item) => item.id === itemId);
    const state = getGameState();
    const cell = state.garden.freeGrid[row][col];

    if (cell) {
      updateGameState((current) => {
        const draft = JSON.parse(JSON.stringify(current));
        draft.garden.freeGrid[row][col] = null;
        return draft;
      });
      this.refresh();
      wx.showToast({ title: '已移除摆件', icon: 'success' });
      return;
    }

    if (!state.player.infiniteMode) {
      if (state.player.coins < itemMeta.cost || state.player.tokens < itemMeta.tokens) {
        wx.showToast({ title: '金币或装修点不足', icon: 'none' });
        return;
      }
    }

    updateGameState((current) => {
      const draft = JSON.parse(JSON.stringify(current));
      draft.garden.freeGrid[row][col] = {
        id: itemMeta.id,
        name: itemMeta.name,
        icon: itemMeta.icon,
      };
      if (!draft.player.infiniteMode) {
        draft.player.coins = Math.max(0, draft.player.coins - itemMeta.cost);
        draft.player.tokens = Math.max(0, draft.player.tokens - itemMeta.tokens);
      }
      return draft;
    });
    this.refresh();
    wx.showToast({ title: '摆放成功', icon: 'success' });
  },
});
