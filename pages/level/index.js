const { startLevel, trySwap, COLOR_ICONS } = require('../../utils/game');
const { getGameState, updateGameState } = require('../../utils/storage');

function boardForView(board, selected) {
  return board.map((row, rowIndex) => row.map((cell, colIndex) => ({
    ...cell,
    row: rowIndex,
    col: colIndex,
    selected: !!(selected && selected.row === rowIndex && selected.col === colIndex),
    colorClass: `tile-${cell.color}`,
    icon: cell.icon || COLOR_ICONS[cell.color],
  })));
}

Page({
  data: {
    board: [],
    score: 0,
    movesLeft: 0,
    targetScore: 0,
    level: 1,
    status: 'playing',
    selected: null,
    message: '',
    rewards: { stars: 0, coins: 0, tokens: 0 },
    infiniteMode: false,
    modeLabel: '常规模式',
    resultTitle: '',
    resultHint: '',
  },
  onLoad() {
    this.bootstrap();
  },
  bootstrap() {
    const state = getGameState();
    const level = state.progression.currentLevel;
    const session = startLevel(level, { infiniteMode: state.player.infiniteMode });
    this.session = session;
    this.hasGrantedReward = false;
    this.setData({
      board: boardForView(session.board, null),
      score: session.score,
      movesLeft: session.movesLeft,
      targetScore: session.config.targetScore,
      level: session.config.level,
      status: session.status,
      selected: null,
      message: session.message,
      rewards: session.config.reward,
      infiniteMode: state.player.infiniteMode,
      modeLabel: state.player.infiniteMode ? '无限模式' : '常规模式',
      resultTitle: '',
      resultHint: '',
    });
  },
  tapTile(event) {
    if (this.data.status !== 'playing') return;
    const row = Number(event.currentTarget.dataset.row);
    const col = Number(event.currentTarget.dataset.col);
    const tapped = { row, col };
    const selected = this.data.selected;

    if (!selected) {
      this.setData({
        selected: tapped,
        board: boardForView(this.session.board, tapped),
        message: '已选中一个方块，再点相邻方块交换。',
      });
      return;
    }

    if (selected.row === tapped.row && selected.col === tapped.col) {
      this.setData({
        selected: null,
        board: boardForView(this.session.board, null),
        message: '已取消选择。',
      });
      return;
    }

    const nextSession = trySwap(this.session, selected, tapped);
    this.session = nextSession;
    this.setData({
      board: boardForView(nextSession.board, null),
      score: nextSession.score,
      movesLeft: nextSession.movesLeft,
      status: nextSession.status,
      selected: null,
      message: nextSession.message,
      resultTitle: nextSession.status === 'won' ? '结算：通关成功' : (nextSession.status === 'lost' ? '结算：挑战失败' : ''),
      resultHint: nextSession.status === 'won' ? '进度已写入本地存档，可继续装修。' : (nextSession.status === 'lost' ? '可以重开继续冲分。' : ''),
    });

    if (nextSession.status === 'won') {
      this.grantRewards();
    }
  },
  grantRewards() {
    if (this.hasGrantedReward) return;
    const reward = this.session.config.reward;
    updateGameState((current) => ({
      ...current,
      player: {
        ...current.player,
        stars: current.player.stars + reward.stars,
        coins: current.player.coins + reward.coins,
        tokens: current.player.tokens + reward.tokens,
        bestScore: Math.max(current.player.bestScore, this.session.score),
        levelsWon: current.player.levelsWon + 1,
        lastRewards: reward,
      },
      progression: {
        ...current.progression,
        currentLevel: current.progression.currentLevel + 1,
        unlockedLevels: Math.max(current.progression.unlockedLevels, current.progression.currentLevel + 1),
        lastPlayedAt: Date.now(),
      },
    }));
    this.hasGrantedReward = true;
    this.setData({
      message: `通关成功！获得 ${reward.stars} 星 / ${reward.coins} 金币 / ${reward.tokens} 装修点。`,
      rewards: reward,
      resultTitle: '结算：通关成功',
      resultHint: '进度已写入本地存档，可继续装修。',
    });
  },
  restartLevel() {
    this.bootstrap();
  },
  goGarden() {
    wx.switchTab({ url: '/pages/garden/index' });
  },
});
