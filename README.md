# Astra

Run `npm ci` and `npm run dev`, then open the local URL printed by Vite. Use `npm run build` to produce `dist/` for a static web server at the site root. Dependencies and textures run locally. Opening the HTML directly as a file won't load the modules.

Use a current browser with hardware acceleration and WebGL 2. Without WebGL the application provides a labeled pan-and-zoom preview of the nine initial worlds, not a live simulation. Additional systems in preview mode reuse the same imagery with color shifts.

## GitHub Pages

- `npm ci` installs the locked dependencies. `npm run build` produces `dist/` locally.
- `npm run deploy` builds and publishes only `dist/` to the `gh-pages` branch of `origin` using your Git credentials. `npm run release` runs the tests first, then deploys. Neither command pushes your source branch.
- After the first publish, open [Settings → Pages](https://github.com/aaronik/procedural/settings/pages), choose **Deploy from a branch**, select **gh-pages** and **/ (root)**, and save.
- Confirm the custom domain is `procedural.aaronik.com` (`public/CNAME` is copied into every build). Point the DNS CNAME for `procedural` at `aaronik.github.io`. Enable **Enforce HTTPS** when GitHub finishes issuing the certificate.

## Navigation

- Drag to rotate the planet or steer the camera. Scroll or use W/S to approach or retreat. Zooming out of orbit enters interplanetary flight, and zooming in enters terrain flight.
- You start in free flight. Fly past any planet without automatically entering orbit. Press Enter to orbit the nearest planet, and F to resume flying from where you left off. In orbit, Enter opens the surface. Press Enter again to return.
- A/D strafe, Q/E descend and climb, Shift boosts speed. On touch devices, drag and hold the arrow for thrust.
- Left/right select adjacent planets. M opens the star map, where you can generate the next deterministic system. H toggles the interface. Audio is opt-in.

## Native field guide

Press **I** or choose the book icon from any view. Select a planet, habitat and species. Drag its animated model to rotate it. Choose **Visit habitat and observe** to travel directly to the subject, including a dive for submerged forms. Previewing a model does not mark it as sighted.

- **V** follows a nearby native species, cycling through the local population. Drag to orbit, scroll or use W/S to change distance. **Esc** or tapping the nameplate restores the previous camera. **P** saves a clean portrait. The wildlife camera is separate from the L sky-whale camera.
- **Space** / double-tap: native species now answer light pulses in all nine biomes. Look for the staggered responses of group members, wing beats and opening petals.
- Sightings are recorded on entering wildlife view. They persist in the current browser's local storage, independently from the formation journal. Each generated system inherits the 180-species collection; the new populations and sizes vary with the seed, region and gravity. These species supplement the earlier shared wildlife. Each habitat contains five regional forms, sometimes split between air and water. WebGL 2 is required.

| Planet | Endemic lineage | Try finding |
| --- | --- | --- |
| Aurelia | Tideweavers | Torch squid below Sea Gates |
| Vesper | Dune carapaces | Gourd strider at Sandstone Bridges |
| Nivara | Frostglass | Shelf bison on Blue Ice Shelves |
| Thyra | Pyroliths | Arch serpent in Lava Bridges |
| Sylva | Canopy symbionts | Fernback at night in Cloud Forest |
| Ilyra | Dreamspun | Silk spindle inside Wind Tunnels |
| Zephora | Aerophytes | Cloud levi over Hanging Gardens |
| Nerith | Abyssal chorus | Midnight lure in Whalefall Trench |
| Solenne | Salt mirages | Cloister crane inside Halite Cloister |

The `life/` modules generate the models from articulated surface primitives, bones and skin patterns. They share six construction methods across 45 families. Each family has four regional forms. Animated movement follows procedural paths and samples terrain; individual objects and wildlife are not solid collision obstacles. Run `node --test tests/*.test.js` to check the catalogue, normalized mesh fingerprints, pulse response, marine placement, and existing world systems.

## New flight routes

- **L** follows the lead sky whale on Aurelia, Sylva, Ilyra, Zephora and Nerith, outside caves. Drag to orbit and scroll or use W/S to change distance. Press L again to restore your viewpoint. Try this at night over Sylva and press Space. The star map also has a follow button on eligible surfaces.
- **B** or the Dive button moves between the surface and reef on Aurelia and Nerith, outside caves. Q and E also cross the waterline. The trench is roughly 200–300 metres forward from the landing area. Swim forward after diving and descend with Q. The displayed depth is relative to mean sea level. The fish school, kelp and coral are procedural, not a fluid simulation.
- **G** on a non-cavern surface reveals an optional bearing to one rare formation per site. Follow the arrow until it says Ahead and approach within 245 metres. **M → Discovery journal** shows visited sites stored in this browser. Hiding the guide does not prevent discoveries. The journal persists across reloads, not the active flight or system. Guide and tracking controls are available under M on mobile.
- **P** saves a PNG without the interface at the renderer’s current resolution. It works in free flight, in orbit and on a planet. In preview mode it captures the preview instead.
- Wind, rain, mist and cloud fronts evolve with time. Zephora and Sylva have occasional distant lightning, disabled when the operating system requests reduced motion. Look opposite the sun in daytime for a rainbow on wet worlds.

## Surface exploration

Press **T** or use the sky button in the top bar to switch between daylight, sunset and night without moving the camera. Each planet remembers its lighting while you explore the system. Use **H** to hide the controls. These are selectable lighting presets, not a real-time simulation of orbital mechanics.

On every surface, press **Space** or double-tap the landscape to send a light pulse. Look down from high altitudes to see the wave reach the ground. Sand, ice, lava and salt each have their own glow. On **Ilyra, Aurelia, Sylva, Nerith and Zephora** the surrounding ecosystem also responds. Watch the wave and its echo travel through the environment. Skim the water or brush past foliage to leave a luminous wake for a few seconds. The effect is strongest at night. The pulse is visual only and does not require audio.

Press **R** or choose **Next region** while flying over terrain. Each planet has four landscape families; subsequent visits generate new sites within those families. The last visited site is remembered for each world until you reload or leave that system. The surface HUD identifies the locale, gravity, temperature and weather type.

**C** or **Cavern** takes you directly to the fourth region. Press C again to go back to your previous landscape. Fly straight ahead from the entrance to follow the roughly kilometre-long channel, with skylights overhead. These are separate landing regions, not an underground layer of every region. The routes are Tidal Cathedral, Sunstone Canyon, Sapphire Crevasse, Magma Tubes, Root Sanctuary, Prism Hollows, Rain Galleries, Pearl Grotto and Halite Cloister. Try Space inside the living caverns: polyps open along the arches and the ribbon creatures flash in response.

- Aurelia: sea gates, karst islands, needle coast. Look up to the right of the sea gate for schools of sail rays. Descend to the swells at night for glowing plankton, or look at shallow sandbanks in daylight for rippling caustics. Look for sky jellyfish near the gate and send a pulse to open floating rosettes.
- Vesper: sandstone bridges, hoodoo basin, painted mesas. Fly toward the sunset beneath twin moons and look for twisting dust funnels and dry rippled sand.
- Nivara: crystal fjords, glacial vaults and ice shelves under snowfall. Look up from the fjord to see the rings and auroral curtains. Low steam plumes mark geothermal vents.
- Thyra: basalt caldera, lava bridges and cinder fields with molten crust, jets of incandescent rock and ash plumes. Try a low pass at night to see the fissures, glowing cinder wings and shifting plates of cooled lava.
- Sylva: cloud forest, canopy bridges and emerald pillars. Descend to find clusters of fluted lantern fungi. Switch to night to see their luminous gills, pollinators, drifting pollen and towering trees with hanging strands of light.
- Ilyra: amethyst spires, wind tunnels and lichen terraces under low mist. Look above the horizon for floating geodes, and along the banks for blue-green spiral blooms. The sky jellyfish lift and brighten when a light pulse reaches them.
- Zephora: hanging gardens, tempest shelf and cloud atolls. Climb above the clouds to see low-gravity floating islands with trees, curtains of water and vine roots.
- Nerith: lucent reef, whalefall trench and anemone bay. Dive to see shoals of fish, coral, currents in the kelp and responsive plankton.
- Solenne: mirror basin, ochre badlands and gypsum dunes. Fly low over the ridges between the reflective salt pans at sunset.

Surface gravity influences relief, maximum vegetation size, wave speed, precipitation and climb rate. These are artistic approximations, not a physics simulation. Terrain clearance is automatic; individual rocks, arches and plants do not have collision meshes. Regional exploration requires WebGL 2.

## Rendering

`orbit.glsl` composites terrain, shelf waters, ice, cloud shadows and atmospheric light. `cruise.js` positions ray-intersected planets in navigable space. `surface.js` and `landscape.glsl` build nested world-aligned terrain grids, instanced foliage with fixed crossed crowns, displaced waves, reflected scenery and a local sunlight shadow map. `firmament.glsl` shades the sky and its reflection. `wildlife.js`, `lanterns.js`, `geodes.js` and `vents.js` generate animated local features; wildlife follows procedural paths, not collision-aware navigation. Small satellites in free flight are flyby scenery, not selectable worlds. `geology.js`, `ecology.js` and `weather.js` generate landmarks, vegetation and precipitation. `canopy.js`, `pollinators.js`, `drifters.js` and `tidegarden.js` supply the living habitats. `resonance.js` tracks recent positions, `resonance.glsl` computes the response, and `glow.js` composites multi-scale halos over the scenery. The transitions are separate scenes, not seamless globe-scale descent; the landing site is generated per world, not matched to the exact visible coastline. The nine biome families recur with procedural variations. The height fields use a repeating noise atlas; regeneration instructions are in `tools/noise.cpp`.

`erosion.js` splits each arch and pillar triangle into nine and displaces the resulting surfaces. The finest terrain grid has one-metre spacing (previously three); coarser rings still handle the horizon. `minerals.glsl` blends scanned relief, albedo and occlusion in three projections. `outcrops.js`, `crystals.js` and `caverns.js` generate ledges, debris, quartz fans and the cave shells. Use `node --test tests/terrain.test.js` for density, subdivision and clearance checks.

The expansion lives in `leviathan.js` (pod anatomy and flight path), `archipelago.js` (floating habitats), `mycelium.js` (root graph), `pelagic.js` and `ocean.glsl` (reefs and submersion), `weatherFront.glsl` (cloud volume and sky effects), and `wonders.js` and `journal.js` (rare formations and discoveries). Run `node --test tests/*.test.js` for all project tests.

## Light pulse regression test

Run `npm run test:pulse` for all nine landing sites or `npm run test:pulse -- --all-regions` for all 36 regions. This optional test requires Chrome with WebGL 2 (or set `CHROME_PATH` to a Chromium executable). It starts its own local Vite server, replays identical views with and without Space and compares framebuffer pixels. Wildlife, particles and props are excluded so their glow cannot mask an unresponsive landscape. The test checks for visible brightening at multiple times and a return to baseline after expiry. `npm test` remains browser-independent.

## Assets and credits

- Earth clouds, Moon, Mars and stars/Milky Way: [Solar System Scope](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Resized/recompressed, Mars converted to grayscale, remixed, procedurally sampled and tinted in the shaders.
- [Rock Face 03](https://polyhaven.com/a/rock_face_03) and [Sandstone Cracks](https://polyhaven.com/a/sandstone_cracks) from Poly Haven, CC0. Diffuse, displacement and ambient occlusion packed into `bedrock.jpg` and `strata.jpg`.
- [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock) and [Rocky Terrain 02](https://polyhaven.com/a/rocky_terrain_02) from Poly Haven, CC0.
- [Water normal map](https://threejs.org/examples/textures/waternormals.jpg) from the three.js examples. [Three.js](https://github.com/mrdoob/three.js) is MIT licensed.
- Manrope and IBM Plex Mono distributed by Fontsource under SIL OFL. See dependency directories for licenses.
- `public/preview/` contains local captures of the renderer, including the above source materials.
