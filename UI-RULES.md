# Party World UI rules

These rules apply to every minigame, current and new, so all games look and behave the same.

## 1. Full screen, fair boards
- The app fills the whole window. Text and menus scale with the window (`rem`), and phones in portrait get their own menu layout.
- **Fairness rule: boards look the same on every platform.**
  - Every board keeps a fixed shape and fills as much of the play area as it can.
  - Everything inside a board is sized relative to the board, never in `rem` or pixels. Use board coordinates, % of the board, or canvas world units.
  - That way a bigger or differently shaped screen only makes the board bigger; it never shows more of the game or makes pieces relatively bigger or smaller.
- Board sizes use container units (`cqw`/`cqh`) of the play area, never `vw`, `vh` or `dvh`.

## 2. Every minigame screen has the same four rows
```
┌──────────────── plank: game title ────────────────┐
│  player strip: every player, live score/status    │
│  game bar: one message + timer + action buttons   │
│                                                   │
│        play area: the board, centred              │
│                                                   │
│  hint (optional): how to control, one line        │
└───────────────────────────────────────────────────┘
```
- **Plank** (`.plank`): icon and game title.
- **Player strip** (`#pstrip`, added automatically by `show()`): the **only** place for player information.
  - **Score or status:** a tag next to each player's name, set with `stripTag(p, text)` (for example `12 pts`, `✓ 1.2s` or `Cat`).
  - **Whose turn it is:** `stripOn(p)` highlights that card.
  - **Players who are out or sitting out:** `stripOut(p)` dims the card. In duels, `stripDuel(pl)` marks everyone else `Sat out`.
  - **Pieces and teams:** use `stripTag(p, chip + text, '', true)`, where `chip` is the player's piece or team colour (`chipOf(col)`).
- **Game bar** (`.gbar`): one short message (`.gmsg`), plus an optional countdown (`.gtime`) and optional buttons (Roll, Resign, …).
- **Play area** (`.gplay`): takes the rest of the screen and centres the board.
  - It is a size container. Size boards with `cqw`/`cqh` so they keep their shape: `width:min(100cqw,100cqh*ratio)`.
- **Hint** (`.ghint`, optional): one line describing the controls.
- **Never:** side panels, scoreboards inside or next to the board, or a second list of players.

## 3. Board sizes
- **Square boards** (Chess, Ludo, Darts, Tic Tac Toe, Memory, Simon…) fill the play area height: `--bs:min(100cqw,100cqh)`.
- **Free-roam fields** (Target Pop, Cat & Mice) share one box, `.field`: **always landscape 16:10, on phones too**, as large as the play area allows.
- **Map games show a fixed window of the world:** Cat & Mice always shows 16 × 10 tiles on every device. Phones never see more above and below, and PCs never see more to the sides.
- **Targets and pieces scale with the board** (Target Pop targets are 11% of the field width).

## 4. Look
- **Outlines:** `#1b1b2f`, using the three line weights `--lk` (thick), `--lm` (medium) and `--ls` (small).
- **Background:** a flat colour with the white dot pattern, a different colour per game.
- **Panels and buttons:** white, with a thick outline and a soft drop shadow. The highlight colour is yellow `#ffd23f`; green `#7ee8a2` means right and red `#ff8a80` means wrong.
- **Big announcements** (`GOAL!`, `BOOM!`): white text with a thick dark outline, shown over the play area and gone after a moment.
- **Labels inside the game world** (a name under a seat or above a runner) are allowed, but scores never go there.

## 5. Bots and rules
- Every game's bots follow the Easy / Normal / Hard setting through `lvl(easy, normal, hard)`, and the setting must change how they play.
- **Duels:** you play one random bot, and everyone else is shown as `Sat out`.
- **Results:** `done([{p, txt}, …])`, best player first.
