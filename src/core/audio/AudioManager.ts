export class AudioManager {
  private enabled = true
  private audioContext: AudioContext | null = null

  private getContext() {
    if (!this.audioContext) {
      const AudioContextClass =
        window.AudioContext ||
        // @ts-expect-error webkit fallback
        window.webkitAudioContext

      this.audioContext = new AudioContextClass()
    }

    return this.audioContext
  }

  private async ensureUnlocked() {
    const context = this.getContext()

    if (context.state === 'suspended') {
      await context.resume()
    }
  }

  isEnabled() {
    return this.enabled
  }

  async toggle() {
    this.enabled = !this.enabled

    if (this.enabled) {
      await this.ensureUnlocked()
    }

    return this.enabled
  }

  async playClick() {
    if (!this.enabled) return
    await this.ensureUnlocked()
    this.playTone(520, 0.05, 'square', 0.03)
  }

  async playSpin() {
    if (!this.enabled) return
    await this.ensureUnlocked()
    this.playTone(220, 0.08, 'sawtooth', 0.025)
    window.setTimeout(() => this.playTone(180, 0.08, 'sawtooth', 0.02), 70)
    window.setTimeout(() => this.playTone(140, 0.1, 'sawtooth', 0.018), 140)
  }

  async playWin() {
    if (!this.enabled) return
    await this.ensureUnlocked()
    this.playTone(523.25, 0.12, 'sine', 0.04)
    window.setTimeout(() => this.playTone(659.25, 0.12, 'sine', 0.04), 120)
    window.setTimeout(() => this.playTone(783.99, 0.18, 'sine', 0.045), 240)
  }

  private playTone(frequency: number, duration: number, type: OscillatorType, volume: number) {
    const context = this.getContext()
    const oscillator = context.createOscillator()
    const gain = context.createGain()

    oscillator.type = type
    oscillator.frequency.setValueAtTime(frequency, context.currentTime)

    gain.gain.setValueAtTime(0.0001, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(volume, context.currentTime + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration)

    oscillator.connect(gain)
    gain.connect(context.destination)

    oscillator.start()
    oscillator.stop(context.currentTime + duration)
  }
}
