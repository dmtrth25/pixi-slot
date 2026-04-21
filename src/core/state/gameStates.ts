export const GameState = {
  BOOT: 'BOOT',
  IDLE: 'IDLE',
  SPINNING: 'SPINNING',
  EVALUATING: 'EVALUATING',
  WIN_PRESENTATION: 'WIN_PRESENTATION',
} as const

export type GameState = (typeof GameState)[keyof typeof GameState]
