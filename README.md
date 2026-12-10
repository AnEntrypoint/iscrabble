# I-Scrabble (static port)

Classic Scrabble on a full 15x15 board, played entirely in the browser.
Take on Purl the bot at three levels, pass a phone between friends, play
the Daily tiles, or challenge another player in a rated online match.
The 172,000-word dictionary, hints, radar and move review are all built in.

This folder is the GitHub Pages build of the Spawn game
`@lanmower/i-scrabble`. It runs in the browser with no game server:
solo, pass & play and daily play are fully local; online matches run
peer to peer over WebRTC (Nostr signaling) with a referee running in
one of the players' browsers.

## Play

Open `index.html` through any static server (for example
`python3 -m http.server` in this folder), or use the published GitHub Pages
site for this repository.

Useful URL options:

- `?name=YourName` sets your lobby display name (kept in this browser).
- `?hostonly` skips STUN and uses host-only ICE candidates. Handy for
  same-machine testing; not needed for normal play.

Type to play: tap a rack tile and a board square, or type letters at the
crosshair — Enter plays, Backspace lifts, arrows move the crosshair,
Shift+letter spends a blank, Up shuffles the rack, Esc recalls.

## Develop

- Edit the game in the `i-scrabble` clone, never the generated files
  here, then regenerate: `scripts/sync.sh /path/to/i-scrabble`.
  Everything under `lexi/` is generated (comments stripped).
- Validate the whole port (syntax, dictionary decode, move judging, bot
  legality, sync drift): `scripts/validate.sh`.
- Rebuild the multiplayer bundle after changing wireweave:
  `scripts/build-net.sh /path/to/wireweave` (from the chess port's build).

`runtime.js` supplies the Spawn globals the game uses (`spawn`, `on`,
`canvas`, `pointer`, `pointers`, `files`, `storage`, `time`, `me`)
on the DOM, including the keyboard thing (`lexi/keys`) fed by real key
events. `net/sync.js` stands in for Spawn shared state over wireweave:
seats are per-player records, match/rack/bag records replicate to every
peer, and the peer with the smallest pubkey runs the referee (matchmaking,
dealing hidden racks, judging every play) — if it leaves, the next peer
takes over. Definitions (`lexi/define`) and feats (trophies/leaderboards)
are Spawn server jobs and are not ported: definitions come back empty and
feats are not recorded. Known limits of the peer-to-peer referee: a
determined player can inspect replicated bag/rack records in their own
browser traffic (the referee still judges every play, so no illegal move
can land), and a match dies if both players leave.

Lobby namespace `iscrabble`. Identity is a Nostr key kept in localStorage
per browser; the display name is localStorage `iscrabble.name`
(default `guest xxxx`).

Licensed under the MIT License (see LICENSE).
