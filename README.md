# Sky Workshop

One small room floating above the clouds. Click the workbench, the round
window, and the map table; each station opens a different world. Activate
all three and the workshop becomes a cockpit.

Skeleton build for the V2Fun "One Room, Infinite Worlds" hackathon
(built 2026-12-09, before registration approval). Placeholder geometry
stands in for every V2Fun asset.

## Run locally

Any static server works, for example:

```
cd ~/workspace/v2fun/sky-workshop
python3 -m http.server 8000
```

Then open http://localhost:8000 in a browser. Three.js loads from CDN,
so an internet connection is needed. Drag to orbit (limited), scroll or
pinch to zoom, click/tap a station to activate it.

## Dropping in V2Fun GLB assets

Save generated models into `assets/` with these names and reload; each one
replaces its placeholder automatically (missing files keep placeholders):

| File | Asset |
| --- | --- |
| `assets/room.glb` | Workshop room (slot reserved, opt-in in code) |
| `assets/drone.glb` | Salvage drone |
| `assets/map-table.glb` | Map table |
| `assets/mechanic.glb` | Sky mechanic character |
| `assets/window.glb` | Round porthole window |
| `assets/shelf.glb` | Tool shelf |
| `assets/chair.glb` | Pilot chair |
| `assets/lantern.glb` | Hanging lantern |

Scale and offset per slot live in `ASSET_SLOTS` at the top of `main.js`;
tune after seeing each generated model's real size and origin.
