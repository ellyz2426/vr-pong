# 🏓 VR Pong

**3D Pong in VR — inside a holodeck-style tunnel.**

A WebXR pong game built with [IWSDK](https://iwsdk.dev). Step into a neon-lit rectangular tunnel, grab your paddle, and volley a glowing ball against an AI opponent. Designed for Meta Quest.

## 🎮 Play It

**[▶ Launch in browser](https://ellyz2426.github.io/vr-pong/)** — open on your Quest browser and tap "Enter VR".

![Screenshot](screenshot.png)

## Features

- **Holodeck-style tunnel** — dark arena with cyan grid lines and glowing edges
- **Plane-constrained paddle** — your right controller maps directly onto the goal plane; move naturally to block the ball
- **3 AI difficulty levels** — easy, medium (default), and hard, parameterized for quick tuning
- **Wall bounce effects** — expanding light rings pulse at every impact point
- **Ongoing scoring** — score display above the tunnel, automatic ball reset after each point
- **Progressive speed** — ball speeds up slightly on each paddle hit, capped at 8 m/s

## Getting Started

```bash
npm install
npm run dev
```

The dev server starts at `https://localhost:8081/`. Open it on your Quest browser or use the IWSDK CLI tools for headless testing.

### Production Build

```bash
npm run build
```

Outputs a self-contained static site in `dist/`.

## Project Structure

```
src/
├── index.ts      # World setup, scene assembly, system registration
├── tunnel.ts     # Tunnel geometry — grid lines, glowing edges, wall panels
├── ball.ts       # Ball movement, wall/paddle collision, bounce effects
├── paddle.ts     # Player paddle — tracks controller, constrained to goal plane
├── ai.ts         # AI paddle — 3 difficulty levels with parameterized tracking
└── scoring.ts    # Score tracking, canvas-rendered scoreboard display
```

## Game Design

- **Tunnel**: 1.2m × 1.2m cross-section, 5m deep
- **Paddles**: 0.3m × 0.3m square
- **Ball**: 0.06m radius, starts at 3 m/s
- **Player** stands at one end, AI defends the other
- Ball bounces off all four interior walls
- Miss the ball → opponent scores, ball resets with a brief pause

### AI Difficulty

The AI paddle tracks the ball with configurable parameters:

| Level    | Lerp Factor | Random Offset | Reaction Delay |
|----------|-------------|---------------|----------------|
| Easy     | ~0.02       | High          | Slow           |
| Medium   | ~0.05       | Moderate      | Moderate       |
| Hard     | ~0.10       | Minimal       | Fast           |

Edit `src/ai.ts` to adjust or add difficulty presets.

## Built With

- [IWSDK](https://iwsdk.dev) v0.3.2 — Meta's Immersive Web SDK
- [Three.js](https://threejs.org) r181
- [EliCS](https://github.com/elics-ecs/elics) v3.4.2 — Entity Component System
- [Vite](https://vite.dev) v7

## License

MIT
