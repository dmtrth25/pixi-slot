import { Application } from 'pixi.js'
import { GAME_CONFIG } from './config'
import { EventBus } from '../core/events/EventBus'
import { GameStateMachine } from '../core/state/GameStateMachine'
import { GameScene } from '../game/scene/GameScene'

export class GameApp {
  private app = new Application()
  private eventBus = new EventBus()
  private stateMachine = new GameStateMachine()

  async init() {
    await this.app.init({
      width: GAME_CONFIG.width,
      height: GAME_CONFIG.height,
      background: GAME_CONFIG.background,
      resizeTo: window,
      antialias: true,
    })

    const root = document.getElementById('app')
    if (!root) {
      throw new Error('Root element #app not found')
    }

    root.appendChild(this.app.canvas)

    const scene = new GameScene(this.app, this.eventBus, this.stateMachine)
    scene.init()

    window.addEventListener('resize', () => {
      scene.layout()
    })
  }
}
