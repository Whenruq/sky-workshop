# Sky Workshop

One small room floating above the clouds. Click the workbench, the round
window, and the map table; each station opens a different world. Activate
all three and the workshop becomes a cockpit. Mira the mechanic stands by
the shelf; click her to talk.

Built for the V2Fun "One Room, Infinite Worlds" hackathon. All eight
models in the room were generated with V2Fun AI 3D (AI 3D Model Pro) on
2026-12-11 and installed the same day:

| File | Asset | Where it sits |
| --- | --- | --- |
| `assets/room.glb` | Workshop interior | Diorama against the right wall (the generated interior is a narrow vertical slice, so it is displayed as a model of the room) |
| `assets/drone.glb` | Salvage drone | Docks on the workbench, circles the room when launched |
| `assets/map-table.glb` | Holographic map table | Right station, floating isles above the table |
| `assets/mechanic.glb` | Sky mechanic | Mira, the clickable NPC |
| `assets/window.glb` | Steampunk porthole window | Back wall; the living sky view plays inside its glass |
| `assets/shelf.glb` | Apothecary shelf | Left wall |
| `assets/chair.glb` | Pilot chair | Front right |
| `assets/lantern.glb` | Crystal lantern | Hangs from the ceiling beam, swings and flickers |

The raw V2Fun exports were about 500k faces with 8K textures each
(362 MB total). The files in `assets/` are web-optimized versions:
geometry simplified, textures resized to 1024, meshopt compression,
5.2 MB total, so the room loads on a phone.

## Run locally

Any static server works, for example:

```
cd ~/workspace/v2fun/sky-workshop
python3 -m http.server 8000
```

Then open http://localhost:8000 in a browser. Three.js loads from CDN,
so an internet connection is needed. Drag to orbit (limited), scroll or
pinch to zoom, click/tap a station to activate it.

## Asset slots

Each GLB in `assets/` replaces its placeholder automatically; a missing
file keeps the placeholder, so the page always runs. Scale, anchor, and
rotation per slot live in `ASSET_SLOTS` at the top of `main.js`.
