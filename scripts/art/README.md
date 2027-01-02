How the Summit pictures were made. Not part of the build; only needed to remake or add one.

Needs Python with `bpy` (Blender as a module), numpy, scipy, numba, pillow. Copy this folder to /tmp/art and run there:
`mtn.py 1500 1200 36 mtn_big.png` (the peak), `scenes.py <gym|mind|aura|money|combat|football|padel|uni> 1100 620 36` (one picture per section),
`body.py` (the lit figure from `pts.json`, sampled from react-muscle-highlighter, MIT), then `pack.py`, which grades and tints them and writes
`src/assets/summit/*.webp` and `src/data/bodyMap.ts` (set its output paths to the repo first).
