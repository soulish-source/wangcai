const { getGameState, updateGameState, resetGameState } = require('../../utils/storage');

function buildView(state) {
  return {
    player: state.player,
    progression: state.progression,
    garden: state.garden,
    completedTaskCount: state.garden.tasks.filter((item) => item.done).length,
  };
}

Page({
  data: {
    player: {},
    progression: {},
    garden: {},
    completedTaskCount: 0,
  },
  onShow() {
    const state = getGameState();
    this.setData(buildView(state));
  },
  toggleInfinite(event) {
    const value = !!event.detail.value;
    const next = updateGameState((current) => ({
      ...current,
      player: {
        ...current.player,
        infiniteMode: value,
        energy: value ? 999 : current.player.energy,
      },
    }));
    this.setData(buildView(next));
    wx.showToast({ title: value ? '无限模式开启' : '无限模式关闭', icon: 'none' });
  },
  resetAll() {
    wx.showModal({
      title: '重置存档',
      content: '会清空当前本地进度，是否继续？',
      success: (res) => {
        if (!res.confirm) return;
        const next = resetGameState();
        this.setData(buildView(next));
        wx.showToast({ title: '存档已重置', icon: 'success' });
      },
    });
  },
});
