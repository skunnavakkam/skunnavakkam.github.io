# Haven Cat

[Haven Cat](../../static/haven-cat/) is a single-player WebGL 2 adventure set in a hand-built version of Lighthaven in Berkeley. A new story begins in the courtyard. Walk up to the moth by the gazebo to start investigating. You can explore at any time. The five opening chapters lead into a larger story, with other places to visit after dawn.

## Put it on the website

Play [Haven Cat on sudarsh.com](https://sudarsh.com/haven-cat/). The site uses Zola. Its existing build copies the entire `static/haven-cat/` folder to `/haven-cat/`. Include the generated `web/` files, asset folders, credits and license files. The site needs no extra build tools, account service or game server. Keep the scripts alongside the source in the repository.

To check the site locally from the repository root, use an unused output directory.

```sh
preview=$(mktemp -d)
zola build --output-dir "$preview/site"
python3 -m http.server 8791 --bind 127.0.0.1 --directory "$preview/site"
```

Open the [website build](http://127.0.0.1:8791/haven-cat/?release). For a faster edit loop, serve `static` directly with `python3 -m http.server 8791 --bind 127.0.0.1 --directory static`. On loopback addresses the [source version](http://127.0.0.1:8791/haven-cat/) loads individual modules. Public hosts use the prebuilt bundle. The full directory also works on other static HTTP hosts.

## Play

The opening shows the number of textures and models ready. The rest of the progress bar covers building and lighting the campus and drawing the first frame. It advances on completed work, so a warm cache can skip past some labels. The title uses a separate animated scene against a dusk view captured in the courtyard. Time, quests and autosaves wait until you start or continue a story.

Choose **New Game** for the first free file or **Save Files** to choose one yourself. **Continue** shows the last playable file. If all four slots are taken, **New Game** opens the file picker so you can export a backup or explicitly restart a story. Use the arrow keys and Enter, a pointer, or the controller stick and A. On the title, **M** plays or stops *Night Bus*. Choose **Title screen** from the pause menu to return without reloading the campus.

| Action | Input |
| --- | --- |
| Walk | WASD, arrows or click the ground |
| Run or stalk | Hold Shift or C |
| Look, recenter, zoom | Drag, R, scroll wheel |
| Lock the mouse or switch view | L or V |
| Jump | Space |
| Talk, inspect, advance | E or select the prompt |
| Meow or squeak | F |
| Change shape | Double-click your animal or press T. A rat needs room overhead to change back. |
| Nap or wake | G |
| Open the map, select a lead | M. For a Window Society investigation, open Show leads and select one to pin it. |
| Walk to a search area or stop | Q or the button beside the active lead on the map. Steering cancels the walk. |
| Save files, field notes, bets | P, N, B |
| Pause, hide the display | Escape, H |
| Choose music at the piano | Left or right, P to listen, E to play |
| Play the four piano lanes | D, F, J, K or tap the lanes |
| Examine a photograph in Cantor | Drag the grips, click to mark or erase. Keyboard players can use WASD for the glass, arrows for the pencil and E to mark. Space lifts the glass, F checks the print and Escape puts it down. |
| Deploy the glider once available | Jump again in the air or use the launch prompt |

On touchscreens, move with the paw stick and push to the rim to run. Swipe to look, pinch to zoom and double-tap your animal to transform. Tap the map to open the journal. With a standard gamepad the sticks move and look, RT runs, A jumps, B interacts, X calls, Y transforms, LB naps and clicking the right stick changes view.

### Saves and previews

The four story files live in the browser on the current origin. Use **P** to change files. Open a file’s options to rename it or export a JSON backup. Import into an empty slot. A site address, local server and offline copy can have separate saves. If the journal says **Temporary**, export before closing the tab.

The public game keeps developer shortcuts out of the Controls tab. Add `?dev#play` to the game URL to access them. Open [scene select](http://127.0.0.1:8791/haven-cat/?dev#play) to rehearse any part of the story. Use F2 to reopen the directory. [Jump to the piano](http://127.0.0.1:8791/haven-cat/?dev#play/rhythm) and press E to browse. These previews keep changes in memory. They leave normal saves, high scores and the selected slot alone. Omit `?dev` to resume normal play.

## Build and test after edits

Use Node 22.7 or newer and pnpm in `scripts/haven-cat`. The game already contains its generated files. Rebuild them after changing any code or media. The browser checks use Chrome or Chromium with WebGL 2 and a fresh profile. Set `CHROME_BIN` to a local executable if needed. Keep the source server above running. Set `GAME_URL` for another loopback port.

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm revision
pnpm verify
pnpm check
pnpm test 20 30 60
pnpm music
```

- `pnpm revision` updates media versions, the local import map and the public JavaScript bundle. `node revision.mjs --check` detects stale outputs without writing.
- `pnpm verify` also checks progress with two delayed assets, a failed download and retry, title navigation, temporary saves, desktop and emulated phone inputs, graphics recovery and audio compatibility. `pnpm check` exercises saves, story access, mana and the campus.
- `pnpm test` checks controls, gait, the five opening chapters, naps and reloading. Numbers select simulation rates in Hz. `node windows-tests.mjs 0` runs a full later story path. Use 1 and 2 for the other histories.
- `node investigation-tests.mjs` covers the blind, optional clues, old checkpoints, the two lanterns and the bells. [Two lanterns](http://127.0.0.1:8791/haven-cat/?dev#play/windows-4-6) opens the pod in the rose garden.
- `node mirror-tests.mjs` checks the Cantor glass on mouse, keyboard, gamepad and touch, including an older save, a reload, optional map leads and screen rotation. [In the mirror](http://127.0.0.1:8791/haven-cat/?dev#play/windows-3-2) opens an isolated rehearsal. `node cantor-photo.mjs` bakes the photographic source from Ash’s game model and the room assets.
- `pnpm music` plays the charts with timed key presses, checks pause and latency, and measures the music bus with no notes played.
- `pnpm archive` uses zip and unzip to make `Haven-Cat-web.zip`. Extract the included `haven-cat` folder into a static site. `pnpm offline` builds a single `Haven-Cat.html` that can open from disk, including its credits. Both commands accept an optional output path.

## Playtest notes

- [x] **The Witness — Bayes sunroom blind.** The old red cloth lay on the carpet. A woven blind now hangs at the west window beside the wicker sofa. Both observations use the same tassel. Checked from both entrances at cat height, through the conversation with May and after the sash clears.

## Art, sound and lighting

The scene uses metres with +X toward Telegraph Avenue and +Z toward Stuart Street. The campus layout, furniture and room dimensions are approximations. See [credits and licenses](../../static/haven-cat/credits.html) for sources. Register new runtime assets in `assets.js` and check `assets-list.mjs` for any new asset categories.

The piano book reads the same arrangements used to render the backing tracks. Night Bus keeps its original recording. To render the other eleven, edit `events/piano-scores.js` and use `piano-band.py` with FluidSynth, FFmpeg, Python packages mido, numpy, scipy and soundfile, and [GeneralUser GS](https://github.com/mrbumpy409/GeneralUser-GS). The SoundFont stays outside the site.

```sh
python3 piano-band.py /path/to/GeneralUser-GS.sf2
pnpm audio
pnpm revision
```

The audio command uses FFmpeg and ffprobe to generate MP3 alternatives for ambience and animal voices. Both the site and offline game load one original Ogg recording per performance. A browser that cannot play Vorbis natively loads a local worker to decode it. The worker and ZIP reader are built from pinned dependencies by `pnpm revision`.

## Compressed scenery

The nine standard ZIPs in `static/haven-cat/assets/scene/` contain the original models and JPEG textures. The title backdrop stays separate so it can preload immediately. No unpacking is needed to play, run tests or publish. To change a single asset, extract it under `static/haven-cat/assets/` or put the replacement there, keeping its relative path such as `m/rat.glb` or `t/groundao_d.jpg`. Run `pnpm revision` after edits. It takes loose replacements first, pulls all other files from the existing archives and checks that each expected file appears once. Only the archives, the backdrop and regenerated website files need to ship. The build uses the game’s existing art and audio licenses in `credits.html`.

After moving static walls or furniture, update both ambient occlusion textures with the source server running.

```sh
python3 -m venv .venv
.venv/bin/python -m pip install numpy scipy pillow embreex
PYTHON=.venv/bin/python pnpm bake
pnpm revision
```

The baker exports geometry before batching and writes `groundao_d.jpg` and `volumeao_d.jpg`. Keep the bounds and slice layout in sync with `shadows.js`.
