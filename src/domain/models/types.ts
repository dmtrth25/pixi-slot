export type SymbolId = 'A' | 'K' | 'Q' | 'J' | 'STAR' | 'SEVEN'

export interface SymbolConfig {
  id: SymbolId
  label: string
  color: number
}

export interface SpinResult {
  columns: SymbolId[][]
}

export interface WinResult {
  amount: number
  winningLines: number[]
  winningSymbol: SymbolId | null
  matchedCount: number
}
