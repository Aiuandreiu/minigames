# Party World

A party of quick minigames for phones and computers. Play solo against bots, or create a party room and share the 4-letter code so friends can join from their own devices.

**Play:** open the GitHub Pages link for this repository. To install it as an app, press **Install app** on the home screen (on iPhone: Share → Add to Home Screen). Once installed it works offline (solo play).

## How it is built
- Plain HTML, CSS and JavaScript. No build step: `index.html` loads `js/core.js`, `js/net.js`, one file per game in `js/games/`, then `js/app.js`.
- `UI-RULES.md`: the layout rules every minigame follows.
- Online rooms: peer-to-peer with [PeerJS](https://peerjs.com/) (its free public server only introduces the devices). The host's device runs the room.
- Offline support: `sw.js` (service worker) and `manifest.webmanifest`.

## Updating
After adding or changing files, refresh the offline file list, then commit and push:

```
node tools/build-sw.mjs
```

## Running locally
Any static file server works, for example `python -m http.server 8123` in this folder, then open http://localhost:8123.
