const COLORS = ['berry', 'leaf', 'sun', 'ocean', 'plum'];
const COLOR_ICONS = {
  berry: '🍓',
  leaf: '🍀',
  sun: '🍋',
  ocean: '💧',
  plum: '🍇',
};
const LEVEL_BASE = {
  size: 6,
  baseMoves: 14,
  baseTarget: 260,
};

function randomColor(random = Math.random) {
  return COLORS[Math.floor(random() * COLORS.length)];
}

function cloneBoard(board) {
  return board.map((row) => row.map((cell) => ({ ...cell })));
}

function createCell(color, row, col) {
  return {
    id: `${row}-${col}-${color}-${Math.random().toString(36).slice(2, 7)}`,
    color,
    row,
    col,
    icon: COLOR_ICONS[color],
  };
}

function normalizeBoard(board) {
  return board.map((row, rowIndex) => row.map((cell, colIndex) => createCell(cell.color || cell, rowIndex, colIndex)));
}

function hasMatchAt(board, row, col) {
  const color = board[row][col].color;
  let horizontal = 1;
  let left = col - 1;
  while (left >= 0 && board[row][left].color === color) {
    horizontal += 1;
    left -= 1;
  }
  let right = col + 1;
  while (right < board[row].length && board[row][right].color === color) {
    horizontal += 1;
    right += 1;
  }
  if (horizontal >= 3) return true;

  let vertical = 1;
  let up = row - 1;
  while (up >= 0 && board[up][col].color === color) {
    vertical += 1;
    up -= 1;
  }
  let down = row + 1;
  while (down < board.length && board[down][col].color === color) {
    vertical += 1;
    down += 1;
  }
  return vertical >= 3;
}

function createBoard(size = LEVEL_BASE.size, random = Math.random) {
  const board = [];
  for (let row = 0; row < size; row += 1) {
    const currentRow = [];
    for (let col = 0; col < size; col += 1) {
      let color = randomColor(random);
      while (
        (col >= 2 && currentRow[col - 1].color === color && currentRow[col - 2].color === color)
        || (row >= 2 && board[row - 1][col].color === color && board[row - 2][col].color === color)
      ) {
        color = randomColor(random);
      }
      currentRow.push(createCell(color, row, col));
    }
    board.push(currentRow);
  }
  return board;
}

function findMatches(board) {
  const matched = new Set();
  const groups = [];
  const size = board.length;

  for (let row = 0; row < size; row += 1) {
    let start = 0;
    while (start < size) {
      let end = start + 1;
      while (end < size && board[row][end].color === board[row][start].color) end += 1;
      if (end - start >= 3) {
        const cells = [];
        for (let col = start; col < end; col += 1) {
          const key = `${row}-${col}`;
          matched.add(key);
          cells.push({ row, col, color: board[row][col].color });
        }
        groups.push({ axis: 'row', cells });
      }
      start = end;
    }
  }

  for (let col = 0; col < size; col += 1) {
    let start = 0;
    while (start < size) {
      let end = start + 1;
      while (end < size && board[end][col].color === board[start][col].color) end += 1;
      if (end - start >= 3) {
        const cells = [];
        for (let row = start; row < end; row += 1) {
          const key = `${row}-${col}`;
          matched.add(key);
          cells.push({ row, col, color: board[row][col].color });
        }
        groups.push({ axis: 'col', cells });
      }
      start = end;
    }
  }

  return {
    matches: Array.from(matched).map((key) => {
      const [row, col] = key.split('-').map(Number);
      return { row, col, color: board[row][col].color };
    }),
    groups,
  };
}

function swapCells(board, first, second) {
  const next = cloneBoard(board);
  const a = next[first.row][first.col];
  const b = next[second.row][second.col];
  next[first.row][first.col] = createCell(b.color, first.row, first.col);
  next[second.row][second.col] = createCell(a.color, second.row, second.col);
  return next;
}

function areAdjacent(first, second) {
  return Math.abs(first.row - second.row) + Math.abs(first.col - second.col) === 1;
}

function collapseBoard(board, random = Math.random) {
  const size = board.length;
  const next = Array.from({ length: size }, () => Array.from({ length: size }, () => null));
  for (let col = 0; col < size; col += 1) {
    const survivors = [];
    for (let row = size - 1; row >= 0; row -= 1) {
      if (board[row][col]) survivors.push(board[row][col].color);
    }
    for (let row = size - 1, index = 0; row >= 0; row -= 1, index += 1) {
      const color = survivors[index] || randomColor(random);
      next[row][col] = createCell(color, row, col);
    }
  }
  return next;
}

function resolveBoard(board, random = Math.random) {
  let current = normalizeBoard(board);
  let combo = 0;
  let totalCleared = 0;
  let totalScore = 0;
  const clearedByColor = {};
  const waves = [];

  while (true) {
    const { matches, groups } = findMatches(current);
    if (!matches.length) break;
    combo += 1;
    totalCleared += matches.length;
    const comboScore = matches.length * 20 * combo;
    totalScore += comboScore;
    matches.forEach((match) => {
      clearedByColor[match.color] = (clearedByColor[match.color] || 0) + 1;
    });
    waves.push({ combo, cleared: matches.length, score: comboScore, groups });
    const removed = cloneBoard(current);
    matches.forEach(({ row, col }) => {
      removed[row][col] = null;
    });
    current = collapseBoard(removed, random);
  }

  return {
    board: current,
    combo,
    cleared: totalCleared,
    score: totalScore,
    clearedByColor,
    waves,
  };
}

function createLevelConfig(level = 1, infiniteMode = false) {
  return {
    level,
    size: LEVEL_BASE.size,
    targetScore: LEVEL_BASE.baseTarget + (level - 1) * 80,
    moves: infiniteMode ? 999 : Math.max(10, LEVEL_BASE.baseMoves - Math.floor(level / 3) + 1),
    reward: {
      stars: infiniteMode ? 2 : 1 + Math.floor(level / 3),
      coins: 40 + level * 12,
      tokens: level % 2 === 0 ? 2 : 1,
    },
  };
}

function startLevel(level = 1, options = {}) {
  const config = createLevelConfig(level, !!options.infiniteMode);
  return {
    config,
    board: createBoard(config.size, options.random || Math.random),
    score: 0,
    status: 'playing',
    selected: null,
    movesLeft: config.moves,
    rewardGranted: false,
    message: '选中两个相邻方块交换，拼出三连吧。',
  };
}

function trySwap(state, first, second, random = Math.random) {
  if (!areAdjacent(first, second)) {
    return {
      ...state,
      message: '只能交换相邻方块。',
    };
  }
  const swapped = swapCells(state.board, first, second);
  const initialMatches = findMatches(swapped).matches;
  if (!initialMatches.length) {
    return {
      ...state,
      board: normalizeBoard(state.board),
      message: '这一步没有形成消除，已撤回。',
    };
  }
  const resolved = resolveBoard(swapped, random);
  const movesLeft = Math.max(0, state.movesLeft - 1);
  const score = state.score + resolved.score;
  const status = score >= state.config.targetScore ? 'won' : (movesLeft <= 0 ? 'lost' : 'playing');
  return {
    ...state,
    board: resolved.board,
    score,
    movesLeft,
    selected: null,
    status,
    resolution: resolved,
    message: status === 'won'
      ? `通关！连消 ${resolved.combo} 波，拿下 ${resolved.score} 分。`
      : status === 'lost'
        ? `步数用完啦，本局累计 ${score} 分。`
        : `完成 ${resolved.cleared} 个方块消除，继续冲分。`,
  };
}

module.exports = {
  COLORS,
  COLOR_ICONS,
  createBoard,
  createLevelConfig,
  startLevel,
  findMatches,
  resolveBoard,
  trySwap,
  areAdjacent,
  normalizeBoard,
};
