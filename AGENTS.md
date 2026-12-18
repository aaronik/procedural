# Working on Astra

These instructions apply throughout this repository. Astra is a client-side Three.js universe explorer. Read [README.md](README.md) for the player-facing behavior, controls, hosting and asset credits. Treat the current code and tests as the source of truth when they disagree with the guide.

## Working locally

- Check `git status -sb` before editing. Preserve unrelated work. Use npm and the committed lockfile; use Node 22.12+ and `npm ci` for a clean install.
- Run `npm run dev` and open the URL Vite prints. Use a hardware-accelerated WebGL 2 browser for rendering work. A labeled Canvas preview is **not** evidence that the shaders work.
- Use ES modules and the surrounding style. Keep changes focused; avoid unrelated formatting churn in generated geometry or shaders. There is no separate lint script.
- Edit source, not `dist/` or `node_modules/`. Vite copies `public/` to the site root. Keep runtime assets local. Do not regenerate textures or captures as a side effect of a code change.
- `npm run deploy` and `npm run release` **publish to origin/gh-pages**. Never use them as verification. Only publish when requested. For local production checks use `npm run build` followed by `npx vite preview`.

## Where to change things

| Area | Start here |
| --- | --- |
| HUD, settings, controls, world catalogue, transitions, photos | `index.html`, `style.css`, `main.js`, `graphics.js` |
| Free flight, orbital rendering, non-WebGL fallback | `cruise.js`, `orbit.glsl`, `preview.js` |
| Surface camera, clearance, scene lifetime, render passes | `surface.js`, `glow.js` |
| Grids, rocks, caves, materials | `terrain.js`, `landscape.glsl`, `geology.js`, `erosion.js`, `outcrops.js`, `crystals.js`, `caverns.js`, `minerals.glsl` |
| Sky, weather, vents, floating islands, waterfalls | `firmament.glsl`, `weatherFront.glsl`, `weather.js`, `vents.js`, `archipelago.js`, `geodes.js`, `cascades.js` |
| Reefs, underwater visibility and water | `pelagic.js`, `ocean.glsl`, `landscape.glsl` |
| Vegetation and root signals | `ecology.js`, `canopy.js`, `lanterns.js`, `tidegarden.js`, `mycelium.js` |
| Shared wildlife and whale tracking | `wildlife.js`, `drifters.js`, `pollinators.js`, `caveLife.js`, `ribbons.js`, `leviathan.js` |
| Native anatomy and guide | `life/catalog.js`, `life/specimen.js`, `life/body.js`, `life/animals.js`, `life/flora.js`, `life/exotics.js`, `life/adaptations.js`, `life/guide.js`, `life/guide.css` |
| Population, movement and light responses | `life/population.js`, `life/behavior.js`, `life/native.glsl`, `resonance.js`, `resonance.glsl` |
| Rare formations and persistence | `wonders.js`, `journal.js` |
| Opt-in audio | `ambience.js`, `pad.worker.js` |

## Contracts to preserve

### Worlds and navigation

- Generate repeatable scenery from system, world and site seeds. Avoid unseeded randomness in placement. Changing the order of seeded draws can move everything downstream. Compare identical seeds, viewpoints, times and light presets when reviewing visual changes.
- World `kind` is a cross-module index: 0 Aurelia, 1 Vesper, 2 Nivara, 3 Thyra, 4 Sylva, 5 Ilyra, 6 Zephora, 7 Nerith, 8 Solenne. Generated names vary. Check JS, GLSL, tests and numbered preview assets before changing the order.
- `site` advances beyond 3. `site % 4` selects the habitat; zone 3 is a separate cavern. Preserve the full site for generation and discoveries. Native species IDs use `kind * 20 + zone * 5 + guild`; reordering can silently reassign sightings.
- Keep `astra.sightings.v1` (shared across systems), `astra.discoveries.1` (system/world/site) and `astra.invert` (legacy fallback: `astra.invert.x` / `astra.invert.y`) compatible. Handle unavailable storage. Do not reset user records to fix a schema change.
- Free flight is uninterrupted by close approaches. Preserve the cruise camera across orbit/surface visits. Wildlife and whale cameras must restore the prior viewpoint. One inversion checkbox reverses both steering axes for mouse and touch together, default on. Respect modal focus and keyboard button activation.

### Rendering and performance

- Keep CPU `height()` in `surface.js` and GPU `heightAt()` in `landscape.glsl` in sync, including atlas coordinates, trenches and cave floors. Clearance and placement depend on them. World-aligned nested grids morph **height**, not horizontal positions. Keep plants, rocks and animals at fixed physical scale across distances.
- `surface.js` assembles raw GLSL using `// SKY_MODULE`, `// OCEAN_MODULE`, `// BIO_MODULE` and `// MINERALS_MODULE`. Preserve insertion points and check affected shader variants in a real browser. A successful Vite build does not compile GLSL on the GPU.
- Graphics quality (`astra.graphics`) is manual only. Preserve Ultra as the full-detail default. Test changes on Low and Ultra and switch in flight. Adjust decorative counts after generation, not seeded placement.
- Account for the sunlight depth pass, mirrored reflection (skipped underwater) and main scene with bloom. Restore visibility and render targets between passes. Check cutouts, reflection artifacts and underwater visibility. On travel, dispose owned geometry, materials, instance buffers and render targets, not shared texture maps. The guide has its own renderer.
- Prefer instancing and reusable buffers to per-frame allocations. Some instance matrix fields contain shader metadata. Check vertex attribute limits before adding fields. Keep CPU tracking paths aligned with GPU animation, especially for whales and wildlife portraits.
- Each distinct Space press or double-tap launches a wave at the camera's position and time. Do not collapse overlapping calls into one timestamp. Coordinate changes to the 32-wave queue, GPU uniforms, particle responses, native behavior and root arrival attributes. Terrain must react even without visible organisms.

## Verification

For code changes run `npm test`, `npm run build` and `git diff --check`. Add focused regression coverage when practical. Report what actually ran, any skipped browser checks and remaining warnings. Do not claim a deployment based on a local build.

| Change | Additional checks |
| --- | --- |
| Terrain or geometry | `node --test tests/terrain.test.js`; cross grid boundaries slowly at low altitude, inspect seams and scale, enter and exit a cavern. |
| Ecosystems, water or weather | `node --test tests/ecosystem.test.js`; dive and resurface on Nerith, follow and release a whale on Sylva, inspect day/night and reduced motion. |
| Species or guide | `node --test tests/biodiversity.test.js`; preview without recording, visit a marine and a land species, cycle with V, exit with Esc and reload to check sightings. |
| Pulses or shared shaders | `node --test tests/resonance.test.js`; run `npm run test:pulse` for nine landings or `npm run test:pulse -- --all-regions` for all 36. Also tap repeatedly while moving and inspect plants, roots, wildlife and particles separately. |
| UI, travel or input | Try free flight → orbit → surface → F, map travel, dialogs, hidden HUD, mouse and touch inversion, narrow touch layout and preview without WebGL 2. Check the console after repeated travel. |

`tests/pulse.browser.js` starts its own Vite server and uses `playwright-core` with installed Chrome or `CHROME_PATH`. The test-only plugin appends a probe to `main.js`; update it if referenced bindings change. It isolates ground, sea and sky to compare seeded framebuffer samples before expiry and after fading. Keep inspection hooks out of production.

For performance-sensitive changes compare the same route before and after warm-up at the same viewport, device pixel ratio and hardware. Include a dense night scene (Sylva or Ilyra) and a reflective or underwater scene. Record browser, resolution and sampled timings; watch for accumulating resources after travel.

## Documentation and assets

- Keep player instructions in `README.md`, `public/credits.txt` and the Controls dialog in `main.js` consistent. The shipped text guide mirrors the README introduction, player sections and asset credits, without the screenshot or developer instructions.
- Preserve attribution and license details for source assets and derivatives. `public/preview/` contains renderer captures, not live scenes. The atlas rebuild command is at the top of `tools/noise.cpp`; it requires a C++ compiler and ImageMagick and overwrites `public/atlas.jpg`.
- Hosting assumes root-relative paths. `public/CNAME` and the domain guard in `scripts/deploy.js` must agree. See the README for Pages configuration.
