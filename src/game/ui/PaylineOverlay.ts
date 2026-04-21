import { Container, Graphics } from 'pixi.js'

export class PaylineOverlay extends Container {
  private linesLayer = new Container()

  constructor() {
    super()
    this.addChild(this.linesLayer)
  }

  clearLines() {
    this.linesLayer.removeChildren()
  }

  showLine(points: { x: number; y: number }[], color = 0xffffff) {
    const line = new Graphics()
    line.moveTo(points[0].x, points[0].y)

    for (let i = 1; i < points.length; i++) {
      line.lineTo(points[i].x, points[i].y)
    }

    line.stroke({
      width: 4,
      color,
      alpha: 0.95,
    })

    this.linesLayer.addChild(line)
  }
}
