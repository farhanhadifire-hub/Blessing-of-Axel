# Blessing of Axel — lighting pipeline update

This update keeps the existing multi-file script architecture and the original 480x270 indexed-palette renderer.

## Included
- Optional WebGL2 final canvas pass with nearest-neighbour sampling; the original 2D canvas remains the fallback.
- `?fxtest` pass-through readback check, reporting `FX OK` or `FX FAIL <count>` in the document title when WebGL2 is available.
- Frame-rate-independent camera-height easing using the existing clamped frame delta and the original >48px snap.
- Palette-safe character shadow helper with airborne radius reduction, applied to player/NPC/monster combat characters while leaving prop shadows unchanged.
- Selective gold/gem bloom and highlight tone roll-off during active gameplay; title/menu/interface states use the pass-through path.
- Pure helper tests for layer splitting, camera easing, tone curve, light capping, and character shadows.

## Checks
Run from this folder:

```sh
node --test tests/*.test.js
```

All JavaScript files also pass `node --check`.

## Scope notes
The project did not include `rendering-design.md`. This implementation deliberately avoids rewriting the renderer or moving art into new files. The current room lightmap remains intact as the no-WebGL fallback and is still responsible for the existing torch/fire pools. `splitLayers` and `pickLights` are implemented and tested as pure helpers, but the current legacy renderer does not expose a clean independent world/hero/UI render target, so this update does not claim a complete per-pixel world/hero layer compositor or directional character rim-light pass. Those require a separate render-layer integration and browser validation on the target device.

WebGL2 could not be exercised in the headless build environment; the fallback path and pure tests were checked here. Test `?fxtest` in a WebGL2-capable browser to verify pass-through readback on the target machine.
