import { Container, Graphics, Text } from 'pixi.js'
import gsap from 'gsap'
import { SYMBOLS } from '../../domain/config/symbols'
import type { SymbolId } from '../../domain/models/types'

export class Reel extends Container {
  private cells: Container[] = []
  private backgrounds: Graphics[] = []
  private labels: Text[] = []

  private readonly rows: number
  private readonly cellWidth: number
  private readonly cellHeight: number

  constructor(rows: number, cellWidth: number, cellHeight: number) {
    super()
    this.rows = rows
    this.cellWidth = cellWidth
    this.cellHeight = cellHeight
    this.build()
  }

  private build() {
    for (let row = 0; row < this.rows; row++) {
      const cell = new Container()
      cell.y = row * this.cellHeight

      const bg = new Graphics()
      bg.roundRect(0, 0, this.cellWidth, this.cellHeight - 8, 14)
      bg.fill(0x24263f)

      const text = new Text({
        text: '?',
        style: {
          fill: 0xffffff,
          fontSize: 40,
          fontWeight: 'bold',
        },
      })

      text.anchor.set(0.5)
      text.x = this.cellWidth / 2
      text.y = (this.cellHeight - 8) / 2

      cell.addChild(bg)
      cell.addChild(text)

      this.backgrounds.push(bg)
      this.labels.push(text)
      this.cells.push(cell)
      this.addChild(cell)
    }
  }

  setSymbols(symbols: SymbolId[]) {
    this.cells.forEach((cell, index) => {
      const symbol = SYMBOLS.find(item => item.id === symbols[index])

      const bg = this.backgrounds[index]
      const text = this.labels[index]

      bg.clear()
      bg.roundRect(0, 0, this.cellWidth, this.cellHeight - 8, 14)
      bg.fill(symbol?.color ?? 0x24263f)

      text.text = symbol?.label ?? '?'
    })
  }

  async playSpinAnimation(isTurbo = false) {
    const startY = this.y
    const distance = isTurbo ? 10 : 18
    const duration = isTurbo ? 0.07 : 0.12
    const repeat = isTurbo ? 5 : 8

    await gsap.fromTo(
      this,
      { y: startY },
      {
        y: startY + distance,
        duration,
        repeat,
        yoyo: true,
        ease: 'power1.inOut',
      },
    )
  }

  pulseWin(rows: number[]) {
    rows.forEach(rowIndex => {
      const cell = this.cells[rowIndex]
      const bg = this.backgrounds[rowIndex]

      gsap.fromTo(
        cell.scale,
        { x: 1, y: 1 },
        {
          x: 1.08,
          y: 1.08,
          duration: 0.22,
          repeat: 4,
          yoyo: true,
          ease: 'power1.inOut',
        },
      )

      gsap.fromTo(
        bg,
        { alpha: 1 },
        {
          alpha: 0.72,
          duration: 0.18,
          repeat: 5,
          yoyo: true,
          ease: 'power1.inOut',
        },
      )
    })
  }

  clearEffects() {
    this.cells.forEach(cell => {
      gsap.killTweensOf(cell.scale)
      cell.scale.set(1, 1)
    })

    this.backgrounds.forEach(bg => {
      gsap.killTweensOf(bg)
      bg.alpha = 1
    })
  }
}
