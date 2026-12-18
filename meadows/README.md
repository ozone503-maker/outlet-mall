# Kudoken Meadows

The district behind the Outlet Mall, and the virtual home of
[monkeyjockey.space](https://monkeyjockey.space/). You get here through the
arcade's rear exit and walk out to the race.

## The place is data

Everything about the walk lives in `data/walk.json`. Each stop is a spot on
the ground:

| field | what it is |
|---|---|
| `pos` | where the stop sits, in metres. `x` east, `z` north, the mall's back door at 0,0 |
| `facing` | which way you look from there, degrees from north |
| `sky` | which painted scene sits underneath (dusk, afternoon, wide, canopy, road, gold) |
| `layers` | art you see from there, each with a `depth` in metres |
| `kind` | which fixture the stop gets: scene, gate, signage, paddock, track, start |
| `video` / `poster` | a loop from the game's own site |

`meadows.js` turns that into the scrolling walk, the map in the corner, and
the parallax (layers drift by their depth). A VR or 3D build reads the same
file: put the camera at `pos`, turn it to `facing`, hang each layer `depth`
metres away. Nothing about the walk is written into the page itself.

Add a stop by adding an object to `stops` in walking order. Move one by
changing its `pos`; the map follows.

## Art slots

Every stop is painted in CSS, so the walk reads as a place with no art at
all. Drop a file into `/meadows/assets/` with the name below and it covers
the painting. Until then the stop shows a small "Art goes here" note naming
the file.

| file | stop | what goes there |
|---|---|---|
| `back-door.jpg` | Back door | The arcade's rear service door, seen from outside |
| `back-lot.jpg` | Back lot | Wet basalt, pavement running out into green |
| `gate.jpg` | The gate | Wide establishing shot of the gate; the one view where a volcano belongs, far off |
| `path.jpg` | The path | ʻŌhiʻa, ginger and monstera over a path |
| `poster-2021-1.jpg`, `-2`, `-3` | Old signs | The 2021 Kudoken posters and ads |
| `dogs/<id>.jpg` | Paddock | One photo per dog (`meatball`, `beaux`, `kira`, `penny`, `mike`, `diva`, `noodle`, `ghostbuster`) |
| `paddock.jpg` | Paddock | Only shows if the game's Ghostbuster loop can't load |
| `track.jpg` | The track | Only shows if the game's road loop can't load |
| `starting-gate.jpg` | Starting gate | Only shows if the game's title video can't load |

## Video

The paddock, the track and the starting gate play the game's own loops
straight from monkeyjockey.space (`ghostbuster-loop.mp4`, `road-loop.mp4`,
`title-5.mp4`), using the mall video pattern. If the game's site can't be
reached, the still art (or the painting) shows instead.

## The rest

- **Paddock:** names come from the launch roster in `meadows.js` until
  `data/dogs.json` has records; then dogs.json wins.
- **Track board:** reads the tracks and their opening dates from walk.json.
  Locked tracks open on their own on the date, Hawaiʻi time.
- **Around the grounds:** the gift shop and the results board, plus the
  arcade ticket balance (read only).
- **Getting here:** the arcade's rear exit, `kudoken.outletmall.space`, or
  the hallway door.

Kudoken stays a little mysterious on purpose. The signs say it was here in
2021. Nobody explains more than that.
