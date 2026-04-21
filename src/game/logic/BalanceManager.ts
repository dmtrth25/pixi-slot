export class BalanceManager {
  private balance = 1000
  private bet = 10
  private win = 0

  getBalance() {
    return this.balance
  }

  getBet() {
    return this.bet
  }

  getWin() {
    return this.win
  }

  increaseBet() {
    this.bet = Math.min(this.bet + 10, 100)
  }

  decreaseBet() {
    this.bet = Math.max(this.bet - 10, 10)
  }

  canSpin() {
    return this.balance >= this.bet
  }

  spendBet() {
    this.balance -= this.bet
    this.win = 0
  }

  applyWin(multiplier: number) {
    this.win = this.bet * multiplier
    this.balance += this.win
  }

  clearWin() {
    this.win = 0
  }
}
