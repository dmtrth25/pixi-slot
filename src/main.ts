import { Application, Container, Graphics, Text, TextStyle } from 'pixi.js'
import gsap from 'gsap'

const app = new Application()

async function init() {
  await app.init({
    width: 1280,
    height: 720,
    background: '#1e1e2f',
    resizeTo: window,
  })

  document.body.appendChild(app.canvas)

  const root = new Container()
  app.stage.addChild(root)

  const title = new Text({
    text: 'Slot Demo',
    style: new TextStyle({
      fill: '#ffffff',
      fontSize: 36,
      fontWeight: 'bold',
    }),
  })

  title.x = 40
  title.y = 30
  root.addChild(title)

  const reelArea = new Container()
  reelArea.x = 200
  reelArea.y = 150
  root.addChild(reelArea)

  for (let i = 0; i < 5; i++) {
    const reel = new Graphics().roundRect(i * 140, 0, 120, 360, 16).fill({ color: 0x2c2c44 })

    reelArea.addChild(reel)
  }

  const spinButton = new Graphics().roundRect(0, 0, 180, 64, 14).fill({ color: 0x00b894 })

  spinButton.x = 550
  spinButton.y = 580
  spinButton.eventMode = 'static'
  spinButton.cursor = 'pointer'

  const spinText = new Text({
    text: 'SPIN',
    style: new TextStyle({
      fill: '#ffffff',
      fontSize: 28,
      fontWeight: 'bold',
    }),
  })

  spinText.anchor.set(0.5)
  spinText.x = spinButton.x + 90
  spinText.y = spinButton.y + 32

  root.addChild(spinButton)
  root.addChild(spinText)

  spinButton.on('pointertap', () => {
    for (let i = 0; i < reelArea.children.length; i++) {
      const reel = reelArea.children[i]
      gsap.fromTo(
        reel,
        { y: 0 },
        {
          y: 30,
          duration: 0.15,
          repeat: 8 + i * 2,
          yoyo: true,
          ease: 'power1.inOut',
        },
      )
    }
  })
}

init()
