const { getGameState } = require('../../utils/storage');

function getNextTask(tasks = []) {
  return tasks.find((task) => !task.done) || null;
}

Page({
  data: {
    player: {},
    progression: {},
    garden: {},
    nextTask: null,
    modeLabel: '常规推进模式',
  },
  onShow() {
    const state = getGameState();
    this.setData({
      player: state.player,
      progression: state.progression,
      garden: state.garden,
      nextTask: getNextTask(state.garden.tasks),
      modeLabel: state.player.infiniteMode ? '无限模式已开启' : '常规推进模式',
    });
  },
  goLevel() {
    wx.navigateTo({ url: '/pages/level/index' });
  },
  goGarden() {
    wx.switchTab({ url: '/pages/garden/index' });
  },
  goSettings() {
    wx.switchTab({ url: '/pages/settings/index' });
  },
});
