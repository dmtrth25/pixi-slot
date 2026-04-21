import { Container } from 'pixi.js'
import { Reel } from './Reel'
import type { SpinResult } from '../../domain/models/types'

export class ReelController extends Container {
  private reels: Reel[] = []

  constructor(
    private readonly columns: number,
    private readonly rows: number,
    private readonly cellWidth: number,
    private readonly cellHeight: number,
    private readonly gap: number,
  ) {
    super()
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

  async animateSpin() {
    for (let i = 0; i < this.reels.length; i++) {
      await this.reels[i].playSpinAnimation(i * 0.08)
    }
  }

  highlightLine(line: number[]) {
    this.reels.forEach((reel, reelIndex) => {
      reel.pulseWin([line[reelIndex]])
    })
  }
}
