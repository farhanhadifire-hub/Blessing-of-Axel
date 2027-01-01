# Sprite frame specs
Art is drawn by code in index.html. No PNG sheets exist; these are the sizes to use if you redraw in pixelart.studio.

| Animation | Frames | FPS | Cell (px) | Rows |
|---|---|---|---|---|
| idle (+ blink, still) | 2 (+1, +1) | by timer | 48x64 | front, back |
| walk | 16 | 20 | 48x64 | front, back |
| run | 16 | 28 | 48x64 | front, back |
| cape wave, standing | 16 | 10 | 48x64 | 3 colours |
| cape wave, moving | 16 | 20 | 48x64 | 3 colours |
| equip / unequip | 8 | 16.7 | 48x72 | made live from any item |
| page turn | 30 (0.5 s) | 60 | 444x240 | made live |

Anchor: feet, bottom centre. Standing hero with cape is about 27x49 px.
Draw order: front view = cape, body, clothes, hair, hat. Back view = body, clothes, cape, then head and hair.
Left-facing frames are mirrored.
