import './style.css'
import { GameApp } from './app/GameApp'

async function bootstrap() {
  const game = new GameApp()
  await game.init()
}

bootstrap()
