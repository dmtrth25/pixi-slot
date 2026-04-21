import { Container } from 'pixi.js'
import { Reel } from './Reel'
import type { SpinResult } from '../../domain/models/types'

export class ReelController extends Container {
  private reels: Reel[] = []

  private readonly columns: number
  private readonly rows: number
  private readonly cellWidth: number
  private readonly cellHeight: number
  private readonly gap: number

  constructor(columns: number, rows: number, cellWidth: number, cellHeight: number, gap: number) {
    super()
    this.columns = columns
    this.rows = rows
    this.cellWidth = cellWidth
    this.cellHeight = cellHeight
    this.gap = gap
    this.build()
  }

  private build() {
    for (let col = 0; col < this.columns; col++) {
      const reel = new Reel(this.rows, this.cellWidth, this.cellHeight)
      reel.x = col * (this.cellWidth + this.gap)
      this.reels.push(reel)
      this.addChild(reel)
    }
  }

  setResult(result: SpinResult) {
    this.reels.forEach((reel, index) => {
      reel.setSymbols(result.columns[index])
    })
  }

  clearEffects() {
    this.reels.forEach(reel => reel.clearEffects())
  }

  async animateSpin(isTurbo = false) {
    for (let i = 0; i < this.reels.length; i++) {
      await this.reels[i].playSpinAnimation(isTurbo)
    }
  }

  highlightLine(line: number[]) {
    this.reels.forEach((reel, reelIndex) => {
      reel.pulseWin([line[reelIndex]])
    })
  }
}
