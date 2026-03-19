const DECORATION_SLOTS = [
  {
    key: 'gate',
    name: '花园大门',
    description: '主线装修点位，影响花园第一印象。',
    options: [
      { id: 'gate_basic', name: '奶油木门', cost: 0, stars: 0, preview: '🚪' },
      { id: 'gate_blossom', name: '开花拱门', cost: 80, stars: 2, preview: '🌸' },
      { id: 'gate_sun', name: '金边晴空门', cost: 150, stars: 4, preview: '✨' }
    ]
  },
  {
    key: 'bench',
    name: '休息长椅',
    description: '让旺财有地方趴着晒太阳。',
    options: [
      { id: 'bench_basic', name: '白色长椅', cost: 0, stars: 0, preview: '🪑' },
      { id: 'bench_floral', name: '花藤长椅', cost: 60, stars: 1, preview: '🌿' },
      { id: 'bench_cushion', name: '软垫长椅', cost: 120, stars: 3, preview: '🛋️' }
    ]
  },
  {
    key: 'flowerbed',
    name: '中央花坛',
    description: '主线装修核心区域。',
    options: [
      { id: 'flowerbed_basic', name: '圆形花坛', cost: 0, stars: 0, preview: '🌼' },
      { id: 'flowerbed_rose', name: '玫瑰花坛', cost: 90, stars: 2, preview: '🌹' },
      { id: 'flowerbed_fountain', name: '喷泉花坛', cost: 180, stars: 5, preview: '⛲' }
    ]
  }
];

const FREE_ITEMS = [
  { id: 'pot_yellow', name: '黄花盆栽', cost: 20, tokens: 1, icon: '🪴' },
  { id: 'lamp_soft', name: '暖光小灯', cost: 35, tokens: 1, icon: '🏮' },
  { id: 'hedge_round', name: '圆角灌木', cost: 45, tokens: 2, icon: '🌳' },
  { id: 'tile_heart', name: '爱心地砖', cost: 25, tokens: 1, icon: '🧩' }
];

module.exports = {
  DECORATION_SLOTS,
  FREE_ITEMS,
};
