import { GameState } from './gameStates'

export class GameStateMachine {
  private currentState: GameState = GameState.BOOT

  getState() {
    return this.currentState
  }

  setState(next: GameState) {
    this.currentState = next
  }

  is(state: GameState) {
    return this.currentState === state
  }
}
