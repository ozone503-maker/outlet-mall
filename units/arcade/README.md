# arcade

Image-first unit. Layout keys off aspect ratio: wide viewports (desktop and a
phone held sideways) get the full-bleed treatment, portrait gets a single column.

## Files
- `index.html` - the room
- `arcade.css` - unit styling, inherits tokens from `/outletmall/mall.css`
- `arcade.js` - keeps the entrance and claw videos playing while they are on screen.
  There is no entrance gate and no room music any more.
- `cabinets.js` / `cabinets.css` - the Modern cabinets and the Slot machine wall. Both are drawn
  from the `MODERN` and `SLOTS` lists at the top of `cabinets.js`. To add a game, copy one entry
  and change its name, live address, attract picture, blurb and glow colour. Each game loads in
  its cabinet only when someone taps the screen. Set `embed: false` if a game ever refuses to
  run inside a frame; the cabinet then opens it full screen instead.
  A game that is not finished gets its own logo and a bold Coming soon badge: set `soon: true`
  and give it `art`. An entry with `soon: true` and no `art` is an empty bay.
- `assets/logos/` - the game logos from the kudoken-arcade repo, shrunk to web size, plus the
  Night Driver title screen (that game has no logo in the repo)
- `assets/cabinets/` - the Kudoken Credit Union picture for the kiosk
- `reels.js` / `reels.css` - the earlier single Kudoken Reels cabinet, kept for reference but no
  longer loaded by `index.html`. Kudoken Reels now sits on the Slot machine wall.
- `assets/` - the entrance and claw videos and their posters. The vintage cabinet clips and the
  old room music files are still here but no longer used by the page.

## Swapping a shot
Drop a replacement into `assets/` under the same filename. No code change.

## Assets
- `aisle-poster.jpg`
- `aisle.mp4`
- `approach-poster.jpg`
- `approach.mp4`
- `cab01.jpg`
- `cab01.mp4`
- `cab02.jpg`
- `cab02.mp4`
- `cab03.jpg`
- `cab03.mp4`
- `cab04.jpg`
- `cab04.mp4`
- `cab05.jpg`
- `cab05.mp4`
- `cab06.jpg`
- `cab06.mp4`
- `cab07.jpg`
- `cab07.mp4`
- `cab08.jpg`
- `cab08.mp4`
- `cab09.jpg`
- `cab09.mp4`
- `claw-poster.jpg`
- `claw.mp4`
- `grab-poster.jpg`
- `grab.mp4`
- `pinball-poster.jpg`
- `pinball.mp4`
- `play01-poster.jpg`
- `play01.mp4`
- `play02-poster.jpg`
- `play02.mp4`
- `play03-poster.jpg`
- `play03.mp4`
- `punchout-audio.mp3`
- `punchout-poster.jpg`
- `punchout.mp4`
- `roomtone.mp3`
- `row-poster.jpg`
- `row.mp4`
- `walk-poster.jpg`
- `walk.mp4`
