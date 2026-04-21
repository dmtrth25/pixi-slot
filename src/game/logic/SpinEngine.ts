import { SYMBOLS } from '../../domain/config/symbols'
import type { SpinResult, SymbolId } from '../../domain/models/types'

export class SpinEngine {
  private readonly columns: number
  private readonly rows: number

  constructor(columns: number, rows: number) {
    this.columns = columns
    this.rows = rows
  }

  spin(): SpinResult {
    const result: SymbolId[][] = []

    for (let col = 0; col < this.columns; col++) {
      const column: SymbolId[] = []

      for (let row = 0; row < this.rows; row++) {
        const randomIndex = Math.floor(Math.random() * SYMBOLS.length)
        column.push(SYMBOLS[randomIndex].id)
      }

      result.push(column)
    }

    return { columns: result }
  }
}
