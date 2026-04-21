export const GAME_CONFIG = {
  width: 1280,
  height: 720,
  background: 0x0f1020,

  reels: {
    columns: 5,
    rows: 3,
    cellWidth: 120,
    cellHeight: 110,
    gap: 16,
    x: 235,
    y: 155,
  },

  panel: {
    x: 210,
    y: 130,
    width: 860,
    height: 380,
  },

  hud: {
    y: 560,
  },

  spinButton: {
    x: 980,
    y: 585,
    width: 180,
    height: 64,
  },
} as const
