import { Application, Container, Graphics, Text } from 'pixi.js'
import { gsap } from 'gsap'
import { GAME_CONFIG } from '../../app/config'
import { EventBus } from '../../core/events/EventBus'
import { EVENT_TYPES } from '../../core/events/eventTypes'
import { GameStateMachine } from '../../core/state/GameStateMachine'
import { GameState } from '../../core/state/gameStates'
import { ReelController } from '../reels/ReelController'
import { SpinEngine } from '../logic/SpinEngine'
import { WinCalculator } from '../logic/WinCalculator'
import { BalanceManager } from '../logic/BalanceManager'
import { PAYLINES } from '../../domain/config/paylines'

export class GameScene {
  private root = new Container()
  private reelController = new ReelController(
    GAME_CONFIG.reels.columns,
    GAME_CONFIG.reels.rows,
    GAME_CONFIG.reels.cellWidth,
    GAME_CONFIG.reels.cellHeight,
    GAME_CONFIG.reels.gap,
  )

  private spinEngine = new SpinEngine(GAME_CONFIG.reels.columns, GAME_CONFIG.reels.rows)

  private winCalculator = new WinCalculator()
  private balanceManager = new BalanceManager()

  private balanceText!: Text
  private betText!: Text
  private winText!: Text
  private statusText!: Text
  private spinButton!: Graphics
  private plusBetButton!: Graphics
  private minusBetButton!: Graphics

  constructor(
    private readonly app: Application,
    private readonly eventBus: EventBus,
    private readonly stateMachine: GameStateMachine,
  ) {}

  init() {
    this.app.stage.addChild(this.root)
    this.drawBackground()
    this.drawHeader()
    this.drawPanel()
    this.drawReels()
    this.drawHud()
    this.drawButtons()
    this.bindEvents()

    const initial = this.spinEngine.spin()
    this.reelController.setResult(initial)

    this.refreshHud()
    this.stateMachine.setState(GameState.IDLE)
    this.setStatus('Ready to spin')
    this.layout()
  }

  layout() {
    this.root.x = Math.max(0, (this.app.screen.width - GAME_CONFIG.width) / 2)
    this.root.y = Math.max(0, (this.app.screen.height - GAME_CONFIG.height) / 2)
  }

  private drawBackground() {
    const bg = new Graphics().rect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height).fill(0x0f1020)

    const topGlow = new Graphics().roundRect(120, 40, 1040, 90, 24).fill(0x171a33)

    this.root.addChild(bg, topGlow)
  }

  private drawHeader() {
    const title = new Text({
      text: 'Florida Spin Demo',
      style: {
        fill: 0xffffff,
        fontSize: 36,
        fontWeight: 'bold',
      },
    })

    title.x = 140
    title.y = 64

    const subtitle = new Text({
      text: 'TypeScript + Pixi.js + GSAP',
      style: {
        fill: 0xaab2ff,
        fontSize: 18,
      },
    })

    subtitle.x = 145
    subtitle.y = 104

    this.root.addChild(title, subtitle)
  }

  private drawPanel() {
    const panel = new Graphics()
      .roundRect(
        GAME_CONFIG.panel.x,
        GAME_CONFIG.panel.y,
        GAME_CONFIG.panel.width,
        GAME_CONFIG.panel.height,
        28,
      )
      .fill(0x171a33)

    this.root.addChild(panel)
  }

  private drawReels() {
    this.reelController.x = GAME_CONFIG.reels.x
    this.reelController.y = GAME_CONFIG.reels.y
    this.root.addChild(this.reelController)
  }

  private drawHud() {
    this.balanceText = new Text({
      text: '',
      style: { fill: 0xffffff, fontSize: 24, fontWeight: 'bold' },
    })

    this.betText = new Text({
      text: '',
      style: { fill: 0xffffff, fontSize: 24, fontWeight: 'bold' },
    })

    this.winText = new Text({
      text: '',
      style: { fill: 0xffffff, fontSize: 24, fontWeight: 'bold' },
    })

    this.statusText = new Text({
      text: '',
      style: { fill: 0x9fd3ff, fontSize: 20 },
    })

    this.balanceText.x = 160
    this.balanceText.y = GAME_CONFIG.hud.y

    this.betText.x = 160
    this.betText.y = GAME_CONFIG.hud.y + 42

    this.winText.x = 420
    this.winText.y = GAME_CONFIG.hud.y

    this.statusText.x = 420
    this.statusText.y = GAME_CONFIG.hud.y + 42

    this.root.addChild(this.balanceText, this.betText, this.winText, this.statusText)
  }

  private createSmallButton(x: number, y: number, label: string) {
    const btn = new Graphics().roundRect(x, y, 52, 44, 12).fill(0x2b2f5c)

    btn.eventMode = 'static'
    btn.cursor = 'pointer'

    const txt = new Text({
      text: label,
      style: {
        fill: 0xffffff,
        fontSize: 28,
        fontWeight: 'bold',
      },
    })

    txt.anchor.set(0.5)
    txt.x = x + 26
    txt.y = y + 22

    this.root.addChild(btn, txt)

    return btn
  }

  private drawButtons() {
    this.minusBetButton = this.createSmallButton(300, 600, '-')
    this.plusBetButton = this.createSmallButton(370, 600, '+')

    this.spinButton = new Graphics()
      .roundRect(
        GAME_CONFIG.spinButton.x,
        GAME_CONFIG.spinButton.y,
        GAME_CONFIG.spinButton.width,
        GAME_CONFIG.spinButton.height,
        16,
      )
      .fill(0x00b894)

    this.spinButton.eventMode = 'static'
    this.spinButton.cursor = 'pointer'

    const spinText = new Text({
      text: 'SPIN',
      style: {
        fill: 0xffffff,
        fontSize: 28,
        fontWeight: 'bold',
      },
    })

    spinText.anchor.set(0.5)
    spinText.x = GAME_CONFIG.spinButton.x + GAME_CONFIG.spinButton.width / 2
    spinText.y = GAME_CONFIG.spinButton.y + GAME_CONFIG.spinButton.height / 2

    this.root.addChild(this.spinButton, spinText)

    this.spinButton.on('pointertap', () => {
      this.eventBus.emit(EVENT_TYPES.SPIN_REQUESTED)
    })

    this.plusBetButton.on('pointertap', () => {
      if (!this.stateMachine.is(GameState.IDLE)) return
      this.balanceManager.increaseBet()
      this.refreshHud()
    })

    this.minusBetButton.on('pointertap', () => {
      if (!this.stateMachine.is(GameState.IDLE)) return
      this.balanceManager.decreaseBet()
      this.refreshHud()
    })
  }

  private bindEvents() {
    this.eventBus.on(EVENT_TYPES.SPIN_REQUESTED, async () => {
      if (!this.stateMachine.is(GameState.IDLE)) return
      if (!this.balanceManager.canSpin()) {
        this.setStatus('Not enough balance')
        return
      }

      this.stateMachine.setState(GameState.SPINNING)
      this.balanceManager.spendBet()
      this.refreshHud()
      this.setStatus('Spinning...')
      this.animateSpinButton()

      const result = this.spinEngine.spin()
      await this.reelController.animateSpin()
      this.reelController.setResult(result)

      this.stateMachine.setState(GameState.EVALUATING)

      const win = this.winCalculator.calculate(result)

      if (win.amount > 0) {
        this.balanceManager.applyWin(win.amount)
        this.refreshHud()
        this.stateMachine.setState(GameState.WIN_PRESENTATION)
        this.setStatus(`Win! ${win.amount}`)

        win.winningLines.forEach(lineIndex => {
          this.reelController.highlightLine(PAYLINES[lineIndex])
        })

        await gsap.fromTo(
          this.winText.scale,
          { x: 1, y: 1 },
          { x: 1.1, y: 1.1, duration: 0.2, repeat: 3, yoyo: true },
        )
      } else {
        this.balanceManager.clearWin()
        this.refreshHud()
        this.setStatus('No win, try again')
      }

      this.stateMachine.setState(GameState.IDLE)
    })
  }

  private animateSpinButton() {
    gsap.fromTo(
      this.spinButton.scale,
      { x: 1, y: 1 },
      { x: 0.96, y: 0.96, duration: 0.08, repeat: 1, yoyo: true },
    )
  }

  private refreshHud() {
    this.balanceText.text = `Balance: ${this.balanceManager.getBalance()}`
    this.betText.text = `Bet: ${this.balanceManager.getBet()}`
    this.winText.text = `Win: ${this.balanceManager.getWin()}`
  }

  private setStatus(text: string) {
    this.statusText.text = text
  }
}
