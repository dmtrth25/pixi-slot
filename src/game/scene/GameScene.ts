import { Application, Container, Graphics, Text } from 'pixi.js'
import gsap from 'gsap'
import { GAME_CONFIG } from '../../app/config'
import { AudioManager } from '../../core/audio/AudioManager'
import { EventBus } from '../../core/events/EventBus'
import { EVENT_TYPES } from '../../core/events/eventTypes'
import { GameStateMachine } from '../../core/state/GameStateMachine'
import { GameState } from '../../core/state/gameStates'
import { PAYLINES } from '../../domain/config/paylines'
import { BalanceManager } from '../logic/BalanceManager'
import { SpinEngine } from '../logic/SpinEngine'
import { WinCalculator } from '../logic/WinCalculator'
import { ReelController } from '../reels/ReelController'
import { PaylineOverlay } from '../ui/PaylineOverlay'

type ToggleButtonView = {
  button: Graphics
  label: Text
  x: number
  y: number
  width: number
  height: number
}

export class GameScene {
  private root = new Container()

  private readonly app: Application
  private readonly eventBus: EventBus
  private readonly stateMachine: GameStateMachine

  private readonly audioManager = new AudioManager()

  private reelController = new ReelController(
    GAME_CONFIG.reels.columns,
    GAME_CONFIG.reels.rows,
    GAME_CONFIG.reels.cellWidth,
    GAME_CONFIG.reels.cellHeight,
    GAME_CONFIG.reels.gap,
  )

  private paylineOverlay = new PaylineOverlay()

  private spinEngine = new SpinEngine(GAME_CONFIG.reels.columns, GAME_CONFIG.reels.rows)

  private winCalculator = new WinCalculator()
  private balanceManager = new BalanceManager()

  private balanceText!: Text
  private betText!: Text
  private winText!: Text
  private statusText!: Text

  private spinButton!: Graphics
  private spinButtonLabel!: Text

  private plusBetButton!: Graphics
  private minusBetButton!: Graphics

  private autoplayView!: ToggleButtonView
  private turboView!: ToggleButtonView
  private soundView!: ToggleButtonView

  private autoplayEnabled = false
  private turboEnabled = false
  private autoplayTimer: number | null = null

  constructor(app: Application, eventBus: EventBus, stateMachine: GameStateMachine) {
    this.app = app
    this.eventBus = eventBus
    this.stateMachine = stateMachine
  }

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
    this.refreshToggleButtons()
    this.stateMachine.setState(GameState.IDLE)
    this.setStatus('Ready to spin')
    this.layout()
  }

  layout() {
    this.root.x = Math.max(0, (this.app.screen.width - GAME_CONFIG.width) / 2)
    this.root.y = Math.max(0, (this.app.screen.height - GAME_CONFIG.height) / 2)
  }

  private drawBackground() {
    const bg = new Graphics()
    bg.rect(0, 0, GAME_CONFIG.width, GAME_CONFIG.height)
    bg.fill(0x0f1020)

    const topGlow = new Graphics()
    topGlow.roundRect(120, 40, 1040, 90, 24)
    topGlow.fill(0x171a33)

    const bottomPanel = new Graphics()
    bottomPanel.roundRect(120, 540, 1040, 120, 24)
    bottomPanel.fill(0x14172b)

    this.root.addChild(bg, topGlow, bottomPanel)
  }

  private drawHeader() {
    const title = new Text({
      text: 'Florida Spin',
      style: {
        fill: 0xffffff,
        fontSize: 36,
        fontWeight: 'bold',
      },
    })

    title.x = 140
    title.y = 62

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
    const panelShadow = new Graphics()
    panelShadow.roundRect(
      GAME_CONFIG.panel.x + 8,
      GAME_CONFIG.panel.y + 10,
      GAME_CONFIG.panel.width,
      GAME_CONFIG.panel.height,
      28,
    )
    panelShadow.fill({ color: 0x0a0c18, alpha: 0.45 })

    const panel = new Graphics()
    panel.roundRect(
      GAME_CONFIG.panel.x,
      GAME_CONFIG.panel.y,
      GAME_CONFIG.panel.width,
      GAME_CONFIG.panel.height,
      28,
    )
    panel.fill(0x171a33)

    this.root.addChild(panelShadow, panel)
  }

  private drawReels() {
    this.reelController.x = GAME_CONFIG.reels.x
    this.reelController.y = GAME_CONFIG.reels.y

    this.paylineOverlay.x = GAME_CONFIG.reels.x
    this.paylineOverlay.y = GAME_CONFIG.reels.y

    this.root.addChild(this.reelController)
    this.root.addChild(this.paylineOverlay)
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
      style: { fill: 0xffd166, fontSize: 24, fontWeight: 'bold' },
    })

    this.statusText = new Text({
      text: '',
      style: { fill: 0x9fd3ff, fontSize: 20 },
    })

    this.balanceText.x = 150
    this.balanceText.y = 565

    this.betText.x = 150
    this.betText.y = 605

    this.winText.x = 430
    this.winText.y = 565

    this.statusText.x = 430
    this.statusText.y = 605

    this.root.addChild(this.balanceText, this.betText, this.winText, this.statusText)
  }

  private createSmallButton(x: number, y: number, label: string) {
    const btn = new Graphics()
    btn.roundRect(x, y, 52, 44, 12)
    btn.fill(0x2b2f5c)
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

  private createToggleButton(
    x: number,
    y: number,
    width: number,
    height: number,
    label: string,
  ): ToggleButtonView {
    const button = new Graphics()
    button.roundRect(x, y, width, height, 12)
    button.fill(0x2b2f5c)
    button.eventMode = 'static'
    button.cursor = 'pointer'

    const text = new Text({
      text: label,
      style: {
        fill: 0xffffff,
        fontSize: 16,
        fontWeight: 'bold',
      },
    })

    text.anchor.set(0.5)
    text.x = x + width / 2
    text.y = y + height / 2

    this.root.addChild(button, text)

    return {
      button,
      label: text,
      x,
      y,
      width,
      height,
    }
  }

  private redrawToggle(view: ToggleButtonView, color: number) {
    view.button.clear()
    view.button.roundRect(view.x, view.y, view.width, view.height, 12)
    view.button.fill(color)
  }

  private drawButtons() {
    this.minusBetButton = this.createSmallButton(300, 600, '-')
    this.plusBetButton = this.createSmallButton(370, 600, '+')

    this.autoplayView = this.createToggleButton(620, 598, 120, 44, 'AUTOPLAY')
    this.turboView = this.createToggleButton(750, 598, 100, 44, 'TURBO')
    this.soundView = this.createToggleButton(860, 598, 120, 44, 'SOUND ON')

    this.spinButton = new Graphics()
    this.spinButton.roundRect(
      GAME_CONFIG.spinButton.x,
      GAME_CONFIG.spinButton.y,
      GAME_CONFIG.spinButton.width,
      GAME_CONFIG.spinButton.height,
      16,
    )
    this.spinButton.fill(0x00b894)
    this.spinButton.eventMode = 'static'
    this.spinButton.cursor = 'pointer'

    this.spinButtonLabel = new Text({
      text: 'SPIN',
      style: {
        fill: 0xffffff,
        fontSize: 28,
        fontWeight: 'bold',
      },
    })

    this.spinButtonLabel.anchor.set(0.5)
    this.spinButtonLabel.x = GAME_CONFIG.spinButton.x + GAME_CONFIG.spinButton.width / 2
    this.spinButtonLabel.y = GAME_CONFIG.spinButton.y + GAME_CONFIG.spinButton.height / 2

    this.root.addChild(this.spinButton, this.spinButtonLabel)

    this.spinButton.on('pointertap', () => {
      void this.audioManager.playClick()
      this.eventBus.emit(EVENT_TYPES.SPIN_REQUESTED)
    })

    this.plusBetButton.on('pointertap', () => {
      if (!this.stateMachine.is(GameState.IDLE)) return
      void this.audioManager.playClick()
      this.balanceManager.increaseBet()
      this.refreshHud()
    })

    this.minusBetButton.on('pointertap', () => {
      if (!this.stateMachine.is(GameState.IDLE)) return
      void this.audioManager.playClick()
      this.balanceManager.decreaseBet()
      this.refreshHud()
    })

    this.autoplayView.button.on('pointertap', () => {
      if (!this.stateMachine.is(GameState.IDLE)) return

      void this.audioManager.playClick()
      this.autoplayEnabled = !this.autoplayEnabled
      this.refreshToggleButtons()

      if (this.autoplayEnabled) {
        this.setStatus('Autoplay enabled')
        this.scheduleNextAutoplaySpin()
      } else {
        this.clearAutoplayTimer()
        this.setStatus('Autoplay disabled')
      }
    })

    this.turboView.button.on('pointertap', () => {
      if (!this.stateMachine.is(GameState.IDLE)) return

      void this.audioManager.playClick()
      this.turboEnabled = !this.turboEnabled
      this.refreshToggleButtons()
      this.setStatus(this.turboEnabled ? 'Turbo enabled' : 'Turbo disabled')
    })

    this.soundView.button.on('pointertap', () => {
      void this.audioManager.toggle()
      this.refreshToggleButtons()
      this.setStatus(this.audioManager.isEnabled() ? 'Sound enabled' : 'Sound disabled')
    })
  }

  private bindEvents() {
    this.eventBus.on(EVENT_TYPES.SPIN_REQUESTED, async () => {
      if (!this.stateMachine.is(GameState.IDLE)) return

      this.clearAutoplayTimer()
      this.paylineOverlay.clearLines()

      if (!this.balanceManager.canSpin()) {
        this.autoplayEnabled = false
        this.refreshToggleButtons()
        this.setStatus('Not enough balance')
        return
      }

      this.stateMachine.setState(GameState.SPINNING)
      this.reelController.clearEffects()
      this.balanceManager.spendBet()
      this.refreshHud()
      this.setStatus(this.turboEnabled ? 'Turbo spin...' : 'Spinning...')
      this.animateSpinButton()
      void this.audioManager.playSpin()

      const result = this.spinEngine.spin()
      await this.reelController.animateSpin(this.turboEnabled)
      this.reelController.setResult(result)

      this.stateMachine.setState(GameState.EVALUATING)

      const win = this.winCalculator.calculate(result)

      if (win.amount > 0) {
        this.balanceManager.applyWin(win.amount)
        this.refreshHud()
        this.stateMachine.setState(GameState.WIN_PRESENTATION)
        this.setStatus(`Win! ${this.balanceManager.getWin()}`)
        void this.audioManager.playWin()

        win.winningLines.forEach(lineIndex => {
          const line = PAYLINES[lineIndex]

          this.reelController.highlightLine(line)

          const points = this.reelController.getCellCenterPoints(line)
          this.paylineOverlay.showLine(points, 0xffffff)
        })

        await gsap.fromTo(
          this.winText.scale,
          { x: 1, y: 1 },
          {
            x: 1.1,
            y: 1.1,
            duration: 0.2,
            repeat: 3,
            yoyo: true,
          },
        )
      } else {
        this.balanceManager.clearWin()
        this.refreshHud()
        this.setStatus('No win, try again')
      }

      this.stateMachine.setState(GameState.IDLE)

      if (this.autoplayEnabled) {
        if (this.balanceManager.canSpin()) {
          this.scheduleNextAutoplaySpin()
        } else {
          this.autoplayEnabled = false
          this.refreshToggleButtons()
          this.setStatus('Autoplay stopped: low balance')
        }
      }
    })
  }

  private scheduleNextAutoplaySpin() {
    this.clearAutoplayTimer()

    const delay = this.turboEnabled ? 350 : 900

    this.autoplayTimer = window.setTimeout(() => {
      if (!this.stateMachine.is(GameState.IDLE)) return
      this.eventBus.emit(EVENT_TYPES.SPIN_REQUESTED)
    }, delay)
  }

  private clearAutoplayTimer() {
    if (this.autoplayTimer !== null) {
      window.clearTimeout(this.autoplayTimer)
      this.autoplayTimer = null
    }
  }

  private animateSpinButton() {
    gsap.fromTo(
      this.spinButton.scale,
      { x: 1, y: 1 },
      {
        x: 0.96,
        y: 0.96,
        duration: 0.08,
        repeat: 1,
        yoyo: true,
      },
    )
  }

  private refreshHud() {
    this.balanceText.text = `Balance: ${this.balanceManager.getBalance()}`
    this.betText.text = `Bet: ${this.balanceManager.getBet()}`
    this.winText.text = `Win: ${this.balanceManager.getWin()}`
  }

  private refreshToggleButtons() {
    this.redrawToggle(this.autoplayView, this.autoplayEnabled ? 0x6c5ce7 : 0x2b2f5c)
    this.redrawToggle(this.turboView, this.turboEnabled ? 0xe17055 : 0x2b2f5c)
    this.redrawToggle(this.soundView, this.audioManager.isEnabled() ? 0x00b894 : 0x2b2f5c)

    this.autoplayView.label.text = this.autoplayEnabled ? 'AUTOPLAY ON' : 'AUTOPLAY'
    this.turboView.label.text = this.turboEnabled ? 'TURBO ON' : 'TURBO'
    this.soundView.label.text = this.audioManager.isEnabled() ? 'SOUND ON' : 'SOUND OFF'
  }

  private setStatus(text: string) {
    this.statusText.text = text
  }
}
