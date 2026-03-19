const { ensureGameState, getGameState } = require('./utils/storage');

App({
  globalData: {
    state: null,
  },
  onLaunch() {
    ensureGameState();
    this.globalData.state = getGameState();
  },
  refreshState() {
    this.globalData.state = getGameState();
    return this.globalData.state;
  },
});
