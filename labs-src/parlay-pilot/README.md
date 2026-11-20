# Parlay Pilot

A sportsbook-themed take on the classic "Aviator" Three.js flyer. Original code, written from scratch on current Three.js (r187); the Codrops tutorial was used as a design reference only.

## Run it

```
npm install
npm run dev        # live preview at the address it prints
npm run build      # makes one self-contained file: dist/index.html
```

Open `dist/index.html` directly to play the built version (no server needed).

## How it plays

- Move the mouse, drag, or use arrow keys / WASD. Further right = faster.
- **Boosts** top up your bankroll. They change with the sport: a football, basketball, racing tyre, hockey puck or tennis ball. **Yellow cards** (small hit) and **red cards** (big hit) drain it and knock you back.
- Bankroll also drains slowly as you fly. At zero it's full time.
- Every 1,000 distance is a new **matchday**: faster, more cards, and the scenery switches sport (Football, Basketball, Grand Prix, Ice Hockey, Tennis).

## Where things live

| File | What it holds |
| --- | --- |
| `src/config.js` | All tuning numbers (speed, damage, spawn rates) and the sport themes (colours) |
| `src/models.js` | The plane, pilot, ground, clouds, boosts, cards and particle bursts |
| `src/main.js` | Game loop, controls, spawning, collisions, matchdays |
| `src/hud.js` | Score, bankroll bar, messages |
| `src/style.css` | HUD and panel styling |

## Easy changes

- **Add a sport:** add a line to `THEMES` in `src/config.js` (two ground colours, two sky colours, and a pickup). New pickup shapes go in `SPORT_PICKUPS` in `src/models.js`.
- **Make it harder or easier:** change `redDamage`, `yellowDamage`, `speedPerLevel`, `cardEvery` in `src/config.js`.
- **Rename / rebrand:** the title is in `index.html`; the colours are in `src/config.js`.

## Notes

- Best distance is saved in the browser's local storage (if available).
- This is a free-to-play prototype with no real-money mechanics.
