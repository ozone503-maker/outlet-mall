# fly-hawaii-hangar

The Fly Hawaii Hangar. An exhibit room, like the Museum, Wet Pets and Bad Habitats:
nothing for sale, every door opens a real site in a new tab. The launch button and the
three mission bays open the Fly Hawaii game; the three side windows open live views of
the real island.

## Game address
One line at the top of `fly-hawaii-hangar.js`: `GAME_URL`. Every launch button follows it.

## Art slots
Each picture shows a painted stand-in marked "Art goes here" until a file with that
exact name is in `assets/`. Drop the file in, the stand-in disappears. No code change.

| File | What goes there |
|------|-----------------|
| `storefront.jpg` | Hangar doors from the mall hallway, the ship's dome showing inside |
| `ship.jpg` | The ship on the pad, bubble dome up, doors open behind it |
| `bay-free-flight.jpg` | The ship cruising over the island, wide shot |
| `bay-time-trial.jpg` | A time trial run, clock on screen |
| `bay-defend.jpg` | Defend mode, mantis in the windshield |
| `map-wall.jpg` | The Big Island map from the game, business pins and FlashTown HQ on it |
| `window-kilauea.jpg` | View out the left window: the volcano glowing |
| `window-maunakea.jpg` | View out the right window: summit domes above the clouds |
| `window-park.jpg` | View down through the floor: the crater from above |

The hallway card uses `/assets/fly-hawaii-hangar.jpg` (a painted stand-in for now).
Replace it with the storefront shot when it exists.
