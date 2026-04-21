import { PAYLINES } from '../../domain/config/paylines'
import { PAYOUTS } from '../../domain/config/payouts'
import type { SpinResult, SymbolId, WinResult } from '../../domain/models/types'

export class WinCalculator {
  calculate(result: SpinResult): WinResult {
    let totalMultiplier = 0
    const winningLines: number[] = []
    let winningSymbol: SymbolId | null = null
    let matchedCount = 0

    PAYLINES.forEach((line, lineIndex) => {
      const firstSymbol = result.columns[0][line[0]]
      let count = 1

      for (let col = 1; col < result.columns.length; col++) {
        const currentSymbol = result.columns[col][line[col]]
        if (currentSymbol === firstSymbol) {
          count++
        } else {
          break
        }
      }

      const linePayout = PAYOUTS[firstSymbol]?.[count] ?? 0

      if (linePayout > 0) {
        totalMultiplier += linePayout
        winningLines.push(lineIndex)
        winningSymbol = firstSymbol
        matchedCount = Math.max(matchedCount, count)
      }
    })

    return {
      amount: totalMultiplier,
      winningLines,
      winningSymbol,
      matchedCount,
    }
  }
}
