# arcade

Image-first unit. Layout keys off aspect ratio: wide viewports (desktop and a
phone held sideways) get the full-bleed treatment, portrait gets a single column.

## Files
- `index.html` - the room
- `arcade.css` - unit styling, inherits tokens from `/outletmall/mall.css`
- `arcade.js` - behaviour
- `cabinets.js` / `cabinets.css` - the Modern cabinets and the Slot machine wall. Both are drawn
  from the `MODERN` and `SLOTS` lists at the top of `cabinets.js`. To add a game, copy one entry
  and change its name, live address, attract picture, blurb and glow colour. Each game loads in
  its cabinet only when someone taps the screen. Set `embed: false` if a game ever refuses to
  run inside a frame; the cabinet then opens it full screen instead.
- `assets/cabinets/` - attract pictures for the cabinets, taken from each game's own screens
- `reels.js` / `reels.css` - the earlier single Kudoken Reels cabinet, kept for reference but no
  longer loaded by `index.html`. Kudoken Reels now sits on the Slot machine wall.
- `assets/` - 20 video, 2 audio, 20 image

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
