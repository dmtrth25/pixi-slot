import type { SymbolId } from '../models/types'

export const PAYOUTS: Record<SymbolId, Record<number, number>> = {
  A: { 3: 10, 4: 20, 5: 40 },
  K: { 3: 12, 4: 24, 5: 48 },
  Q: { 3: 14, 4: 28, 5: 56 },
  J: { 3: 16, 4: 32, 5: 64 },
  STAR: { 3: 20, 4: 50, 5: 100 },
  SEVEN: { 3: 25, 4: 75, 5: 150 },
}
