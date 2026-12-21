# ZHS AR Zone: Hot Shot

Browser-based augmented reality laser tag. Your phone is the gun. No app store, just open the link.

## Deploy on Fly.io

```bash
flyctl auth login
flyctl launch --copy-config
flyctl deploy
```

## Run locally

```bash
npm install
npm start
```

Open `http://localhost:3000` on your computer, then `http://<your-ip>:3000` on phones on the same Wi-Fi.

## How to play

1. Open on 2+ phones
2. One phone taps **HOST** to get a 4-letter squad code
3. Others enter the code and tap **JOIN**
4. Safety check (18+ + surroundings)
5. Host taps **START MATCH**
6. Toggle **AIM ON**, tilt phone to aim, tap **FIRE** or screen to shoot
7. Last player standing wins

## Tech

- Three.js (AR camera background overlay)
- Socket.io (multiplayer)
- Node.js (server)
- PWA-ready, no build step
