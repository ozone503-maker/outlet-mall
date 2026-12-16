# Kudoken Meadows

A zone, not a page. It sits behind the Outlet Mall, reached through the
arcade's rear exit, and it's built as a walk you scroll through, ending at the
door into the live game at monkeyjockey.space.

    /meadows/                      the walk
    /meadows/gift-shop/            Kudoken Gift Shop
    /meadows/data/                 riders.json, dogs.json
    /meadows/assets/               art for the walk (see slots below)
    /units/arcade/monkey-jockey/   old mount point, now points at monkeyjockey.space

## The walk

Each stop is a `<section class="stop" data-stop="Name">` in `index.html`, in
walking order. The trail on the right edge builds itself from `data-stop`, so
adding or reordering stops needs no script change.

1. Back door: out of the arcade, one lamp
2. Back lot: wet basalt, pavement running out
3. The gate: "You are entering Kudoken Meadows"
4. The path: ʻōhiʻa, ginger, monstera
5. Old signage: 2021 Kudoken posters, kept up
6. The paddock: one stall per dog (plays the game's Ghostbuster loop)
7. The track: Punahēle Sprint (plays the game's road loop) and the track board
8. The starting gate: MONKEY JOCKEY, brought to you by the Kudoken, door to the game
9. Also out here: gift shop, results board, ticket balance

The track board unlocks Rainforest Run on Jan 1, 2027 and Kīlauea Long Run on
Feb 14, 2027 by itself (midnight Hawaiʻi time). Locked tracks stay visible and
dark.

## Art slots

Every scene asks for a file in `/meadows/assets/`. Until the file exists the
scene shows a dashed, labeled slot naming the file and what goes in it. Drop a
file in under that exact name and the slot fills. No code change.

| File | Where | What goes there |
|------|-------|-----------------|
| `back-door.jpg` | Back door | The arcade's rear service door from outside, at night, one lamp on |
| `back-lot.jpg` | Back lot | Wet basalt and pavement running out into green |
| `gate.jpg` | The gate | Wide establishing shot of the gate; the one view where a volcano belongs |
| `path.jpg` | The path | A path through ʻōhiʻa, ginger and monstera |
| `poster-2021-1.jpg` | Old signage | 2021 Kudoken poster |
| `poster-2021-2.jpg` | Old signage | 2021 Meadows race ad |
| `poster-2021-3.jpg` | Old signage | 2021 Kudoken poster |
| `dogs/<id>.jpg` | Paddock stalls | One photo per dog: meatball, beaux, kira, penny, mike, diva, noodle, ghostbuster |
| `paddock.jpg` | Paddock | Only shows if the game's Ghostbuster loop can't load |
| `track.jpg` | The track | Only shows if the game's road loop can't load |
| `starting-gate.jpg` | Starting gate | Only shows if the game's title video and share card can't load |

## Video

The paddock, track and starting gate play the game's own loops straight from
monkeyjockey.space (`assets/video/ghostbuster-loop.mp4`, `road-loop.mp4`,
`title-5.mp4`). If the game moves those files, those three scenes fall back to
the still art above. Mall video pattern is followed: poster and video are both
positioned layers, play() is called from loadeddata/canplay/canplaythrough/
playing plus a 350ms fallback, and `video-governor.js` caps decoders on phones.

## Paddock roster

Stalls come from `data/dogs.json` once it has dogs in it. Until then the
launch eight are listed by name in `PADDOCK` at the top of `meadows.js`.

## Adding a lot

Add a record to `LOTS` at the top of `meadows.js`:

    { id, name, state: "open" | "soon", href, ico, desc }

## Tickets

The Meadows display the balance and never change it. Only games award and only
stores spend, both through `MallTickets`. Kudokens are separate
(`mall-kudokens.js`).

## Restraint

The Kudoken is not explained. "Brought to you by the Kudoken" appears as
branding and is left to do its work. 2021 material stays up as period signage.
