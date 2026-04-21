# Florida Spin

A slot-style front-end casino game demo built with TypeScript, Pixi.js, and GSAP

## Stack

- TypeScript
- Pixi.js
- GSAP
- Vite

## Features

- 5x3 reel layout
- spin flow
- autoplay mode
- turbo mode
- balance / bet / win display
- payline overlay rendering
- mock symbol textures
- sound toggle architecture
- event-driven flow
- simple state machine

## Architecture

The project is organized into:

- rendering layer with Pixi.js
- animation layer with GSAP
- domain configuration for symbols, payouts, paylines
- game logic for spins, balance, and win calculation
- event bus and game state machine
- UI overlays and controls

## Run locally

```bash
npm install
npm run dev
```
