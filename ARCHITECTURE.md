# Party World: architecture

Plain HTML, CSS and JavaScript with no build step. `index.html` loads the scripts in this order:

| File | What it holds |
|---|---|
| `js/core.js` | State (`S`), icons, players and avatars, colours, shared UI helpers (player strip, `openMini`, `answerRound`, `duelResult`). |
| `js/registry.js` | The game registry: `registerGame()`, validation, `Games` queries, `CATEGORIES`. |
| `js/session.js` | The game lifecycle: `GameSession`, timers (`later`, `sleep`, `cancelLater`), `onCleanup`, `listen`, `clearT`, the shared result format, pause. |
| `js/input.js` | Shared input: keyboard and gamepad → the game's key handler, device detection, control prompts. |
| `js/net.js` | Party rooms (PeerJS, host-authoritative). |
| `js/games/*.js` | One file per game (some files hold several modes). The script order is the menu order. |
| `js/app.js` | Screens: home, hub, Free Play, intro, results, final, pause overlay, install button. |

## Adding a game

1. Create `js/games/mygame.js` with a `run(done)` function and a `registerGame({...})` call.
2. Add `<script src="js/games/mygame.js"></script>` before `js/app.js` in `index.html`.
3. Run `node tools/build-sw.mjs` so the file is available offline.

Nothing else needs editing: Free Play, the category tabs, Party Roulette, player-count checks, online support and the control prompts all read the registration.

### Registration

```js
registerGame({
  id:'mygame',                 // required, unique, lowercase letters/digits/dashes, never changes
  title:'My Game',             // required
  category:'ffa',              // required: ffa | 1v3 | 2v2 | duel
  description:'The rules.',    // required: shown on the intro and in Free Play
  players:{min:2,max:8},       // required: players per match (duels: 2; extra players sit out or pair up)
  controls:{                   // required: at least touch
    icon:'hand',               // icon next to the prompt
    touch:'Tap the button.',   // mouse wording is derived ("Tap" → "Click") unless controls.mouse is given
    keyboard:'Press SPACE.',   // optional: only if the game really supports it
    gamepad:'Press A.',        // optional: only if the game really supports it
    gamepadKeys:{a:'1',b:'2'}, // optional: gamepad buttons → keys (default: A = SPACE, D-pad = arrows)
  },
  art:[background,[[icon,x,y,size],…],painter], // required: Free Play card / intro art
  run(done){…},                // required: start the game; call done(order) once when it ends
  difficulty:2,                // optional, 1–3 stars (default 2)
  duration:60,                 // optional, rough seconds per match (default 60)
  modes:{party:true,online:false,pausable:false}, // optional (these are the defaults)
  group:{id:'mem',title:'Memory Pairs',mode:'Duel'}, // optional: several games shown as one card with a mode picker
});
```

- `modes.party`: Party Roulette may pick it.
- `modes.online`: it works in party rooms (see `net.js` helpers: `seeded`, `netSend`, `netOn`, `netGather`, `owned`).
- `modes.pausable`: solo play may freeze it. Only for games whose time comes entirely from `later()`/`sleep()` (turn-based games). Real-time games measure time themselves and must stay `false`.

Invalid registrations are refused with a message per problem: errors in the console and a toast while running on localhost, quiet warnings on the live site. Optional fields get the defaults above.

## Lifecycle

`app.js` runs every round through one `GameSession` (`js/session.js`):

1. `initialize(context)`: ends any other running game (never two at once), checks the game may run here (online support, player count), builds the context (`players`, `me`, `difficulty`, `online`, `round`, `input`). Throws with a readable message if it can't run.
2. Intro and 3-2-1 countdown (`playRound` in `app.js`).
3. `start()`: calls the game's `run(done)`. A throw, or a rejected promise from an async `run`, calls `fail()`: the game is cleaned up, a toast explains it, and the app returns to the menu (online: the round ends with no winner so the room isn't stuck).
4. `pause()` / `resume()`: only for `modes.pausable` games in solo play. Triggered by the app going to the background, ESC, or gamepad START. Timers from `later()`/`sleep()` freeze and continue with the time they had left; game input is ignored while paused. The overlay offers Resume, Restart (`playRound` again) and Quit.
5. `done(order)` → `finish()`: only the first call counts, and only from the run that is current (a late callback from an older run is ignored). Stops key input and stores the results.
6. `getResults()`: the shared result format (below).
7. `cleanup()` / `clearT()`: stops every timer, the frame loop (`S.raf`), the key handler (`S.key`) and runs every `onCleanup` callback. Called whenever a screen changes, so leaving a game at any point leaves nothing running.

`reset()` cleans up and starts the same game again with the same context.

### What a game must use

- Timers: `later(fn, ms)` / `await sleep(ms)`, cancel with `cancelLater(t)`. Never a bare `setTimeout` for game logic (it would survive cleanup and ignore pause).
- Frame loop: `S.raf=requestAnimationFrame(frame)`.
- Keys: `S.key=e=>{…}` (keyboard and gamepad arrive here as `{key, code}`); set it to `null` when not accepting input.
- Element handlers: `el.onpointerdown=…` on the game's own elements, cleared in `onCleanup`.
- Listeners on `window`/`document`: `listen(window,'pointermove',fn)`; removed automatically.
- Anything else to undo: `onCleanup(()=>{…})`.

### Players leaving

Online, a player who leaves becomes a bot run by the host, so a game never waits for them. Duels pair the remaining players. If the host leaves, the room closes and everyone returns home.

## Results

Games call `done(order)` with players best first: `[{p, txt, k?}]`.

- `txt`: the line shown under the name ("Won 2–0", "12 pts").
- `k` (optional): ranking key for ties. Equal `k` = same place = same points. `k:-1` or `txt:'Sat out'` = sat out (no place, 0 points).

`normalizeResults()` turns that into the format the results screen reads:

```js
{game:'rps', session:12, entries:[{id, player, label, k, place, satOut, pts}]}
```

Points: place 1 → 10, 2 → 7, 3 → 5, others 3; sat out 0.

## Input

- Touch and mouse: games use pointer events on their own elements, so one tap is never also a mouse click.
- Keyboard and gamepads: `input.js` sends both to `S.key`. Gamepad (standard mapping): A = SPACE, D-pad/left stick = arrows, START = pause; per-game `controls.gamepadKeys` overrides. Buttons already held when a game starts must be released first.
- Device in use (`Input.device`: touch, mouse, keyboard, gamepad) picks the control prompt on the intro and in Free Play; if the game can't be played with it, the prompt says so.
- While a game runs (`body.playing`): no text selection, long-press menu or page panning on the play area.
