import { Container, Graphics, Text } from 'pixi.js'
import { gsap } from 'gsap'
import { SYMBOLS } from '../../domain/config/symbols'
import type { SymbolId } from '../../domain/models/types'

export class Reel extends Container {
  private cells: Container[] = []

  constructor(
    private readonly rows: number,
    private readonly cellWidth: number,
    private readonly cellHeight: number,
  ) {
    super()
    this.build()
  }

  private build() {
    for (let row = 0; row < this.rows; row++) {
      const cell = new Container()
      cell.y = row * this.cellHeight

      const bg = new Graphics()
        .roundRect(0, 0, this.cellWidth, this.cellHeight - 8, 14)
        .fill(0x24263f)

      const text = new Text({
        text: '?',
        style: {
          fill: 0xffffff,
          fontSize: 42,
          fontWeight: 'bold',
        },
      })

      text.anchor.set(0.5)
      text.x = this.cellWidth / 2
      text.y = (this.cellHeight - 8) / 2

      cell.addChild(bg)
      cell.addChild(text)

      this.cells.push(cell)
      this.addChild(cell)
    }
  }

  setSymbols(symbols: SymbolId[]) {
    this.cells.forEach((cell, index) => {
      const text = cell.children[1] as Text
      const bg = cell.children[0] as Graphics
      const symbol = SYMBOLS.find(item => item.id === symbols[index])

      text.text = symbol?.label ?? '?'

      bg.clear()
      bg.roundRect(0, 0, this.cellWidth, this.cellHeight - 8, 14)
      bg.fill(symbol?.color ?? 0x24263f)
    })
  }

  async playSpinAnimation(delay = 0) {
    await gsap.fromTo(
      this,
      { y: this.y },
      {
        y: this.y + 16,
        duration: 0.12,
        repeat: 7,
        yoyo: true,
        ease: 'power1.inOut',
        delay,
      },
    )
  }

  pulseWin(rows: number[]) {
    rows.forEach(rowIndex => {
      const cell = this.cells[rowIndex]
      gsap.fromTo(
        cell.scale,
        { x: 1, y: 1 },
        {
          x: 1.08,
          y: 1.08,
          duration: 0.25,
          repeat: 3,
          yoyo: true,
          ease: 'power1.inOut',
        },
      )
    })
  }
}
