# Astra

[Explore Astra in your browser](https://procedural.aaronik.com/)

Fly between nine planets, descend into 36 habitats and observe 180 native species. Each new star system gives the same nine biome families a different seed, climate and palette. The landscapes, creatures and ambient sound are generated locally in your browser.

![Sylva — Cloud Forest](public/preview/land4.jpg)

## First flight

1. Start in free flight. Press **M** and choose **Sylva** to enter orbit, then **Enter** to descend into Cloud Forest.
2. Press **T** until night falls. Fly low with **W** and **Q**, then tap **Space** several times while moving. Watch the waves spread from different points through the trees.
3. Press **L** to follow a sky whale. Press **L** again to return, or **P** to save the view without the interface.
4. Try **M → Nerith → Enter**, then **B** to dive. Press **V** to watch a local species and **Esc** to release the camera.

Use a current browser with hardware acceleration and WebGL 2. Without WebGL the application provides a labeled pan-and-zoom preview of the nine initial worlds, not a live simulation. Additional systems in preview mode reuse the same imagery with color shifts.

## Controls

| Action | Keyboard and mouse |
| --- | --- |
| Steer, rotate a planet or orbit a subject | Drag |
| Move forward / back or adjust viewing distance | W / S or scroll |
| Strafe, descend / climb, boost | A / D, Q / E, Shift |
| Orbit nearest planet → land → return to orbit | Enter, once per transition |
| Toggle free flight / orbit | F |
| Previous / next planet in orbit | ← / → |
| Star map, journal and next system | M |
| Next region / cavern shortcut and back | R / C |
| Daylight → sunset → night | T |
| Send a light pulse | Space or double-tap the landscape |
| Dive / resurface on ocean worlds | B |
| Show / hide the bearing to a rare formation | G |
| Follow / release the lead sky whale | L |
| Open field guide / observe or cycle local species | I / V |
| Save a clean PNG / toggle the interface | P / H |
| Close a dialog, leave wildlife view or restore the interface | Esc |

You can fly past a planet without entering orbit. **F** resumes your previous free-flight viewpoint within the same system. In orbit, zoom all the way out for free flight or all the way in to land.

In **Controls**, **Invert controls** reverses both steering axes for mouse and touch together. It is on by default. On touchscreens, drag to steer and hold the arrow for thrust. Use the top bar for optional audio and full screen.

### Graphics

Open **Controls** (keyboard icon on small screens) and drag **Graphics** toward **Faster** if flight is choppy. Start with **Low** on a slower phone, then try **Medium** or **High**. **Ultra** is the original full-detail default. Release the slider to apply the change without leaving your flight. Quality never changes automatically.

Lower settings reduce render resolution (including saved photos), terrain detail and scenery density. Low and Medium reflect only the sky; Low also skips the local shadow map. Wildlife and light pulses remain available. The slider requires live WebGL 2 flight.

## What gets saved

Graphics quality, the inversion setting, field guide sightings and formation discoveries are saved in this browser for this site. Clearing site data removes them. Local development and the public site have separate records. Photos are downloaded as files.

The current flight, region and lighting are not saved across reloads. **Generate next system** leaves the current system; reload to start at System 001 again. Systems follow a deterministic sequence, so you can revisit one by advancing the same number of times.

## Native field guide

Press **I** or choose the book icon from any view. Select a planet, habitat and species. Drag its animated model to rotate it. Choose **Visit habitat and observe** to travel directly to the subject, including a dive for submerged forms. Previewing a model does not mark it as sighted.

- **V** follows a nearby native species, cycling through the local population. Drag to orbit, scroll or use W/S to change distance. **Esc** or tapping the nameplate restores the previous camera. **P** saves a clean portrait. The wildlife camera is separate from the L sky-whale camera.
- **Space** / double-tap: native species answer light pulses in all nine biomes. Look for the staggered responses of group members, wing beats and opening petals.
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

The `life/` modules generate the models from articulated surface primitives, bones and skin patterns. They share six construction methods across 45 families. Each family has four regional forms. Animated movement follows procedural paths and samples terrain; individual objects and wildlife are not solid collision obstacles.

## Flight routes and photography

- **L** follows the lead sky whale on Aurelia, Sylva, Ilyra, Zephora and Nerith, outside caves. Drag to orbit and scroll or use W/S to change distance. Press L again to restore your viewpoint. Try this at night over Sylva and press Space. The star map also has a follow button on eligible surfaces.
- **B** or the Dive button moves between the surface and reef on Aurelia and Nerith, outside caves. Q and E also cross the waterline. The trench is roughly 200–300 metres forward from the landing area. Swim forward after diving and descend with Q. The displayed depth is relative to mean sea level. The fish school, kelp and coral are procedural, not a fluid simulation.
- **G** on a non-cavern surface reveals an optional bearing to one rare formation per site. Follow the arrow until it says Ahead and approach within 245 metres. **M → Discovery journal** shows visited sites stored in this browser. Hiding the guide does not prevent discoveries. The journal persists across reloads, not the active flight or system. Guide and tracking controls are available under M on mobile.
- **P** saves a PNG without the interface at the renderer’s current resolution. It works in free flight, in orbit and on a planet. In preview mode it captures the preview instead.
- Wind, rain, mist and cloud fronts evolve with time. Zephora and Sylva have occasional distant lightning, disabled when the operating system requests reduced motion. Look opposite the sun in daytime for a rainbow on wet worlds.

## Surface exploration

Press **T** or use the sky button in the top bar to switch between daylight, sunset and night without moving the camera. Each planet remembers its lighting while you explore the system. Use **H** to hide the controls. These are selectable lighting presets, not a real-time simulation of orbital mechanics.

On every surface, press **Space** or double-tap the landscape to send a light pulse. Each tap launches an independent wave, up to 32 at once. Holding Space does not repeat. Look down from high altitudes to see the wave reach the ground. Sand, ice, lava and salt each have their own glow. On **Ilyra, Aurelia, Sylva, Nerith and Zephora** the surrounding ecosystem also responds. Watch the wave and its echo travel through the environment. Skim the water or brush past foliage to leave a luminous wake for a few seconds. The effect is strongest at night. The pulse is visual only and does not require audio.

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

## Run locally

Use Node.js 22.12+ and npm (Vite also supports Node 20.19.x and later 20.x releases). From the repository root:

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. `npm start` is an alias for the development server. Textures and fonts are bundled locally; no API keys or backend are needed.

```sh
npm run build
npx vite preview
```

The second command serves the production build locally for inspection. For static hosting, serve `dist/` at the origin root. Opening `index.html` via `file://` or mounting under a repository subpath will break module or asset loading.

### Troubleshooting

- **Preview instead of live flight:** enable graphics acceleration, restart the browser and check WebGL 2 availability. The static fallback is separate from Vite’s `preview` command.
- **Missing textures or blank scene:** check the browser console and Network panel. `/atlas.jpg` and `/preview/land0.jpg` should resolve at the site root. Shader compilation errors appear in the browser, not necessarily during the build.
- **Shortcuts do nothing:** close any open dialog and return focus to the flight canvas. Surface actions require landing first.

## Tests

`npm test` runs the browser-independent Node suites for terrain, ecosystems, biodiversity and resonance. For a single suite, use e.g. `node --test tests/terrain.test.js`.

Run `npm run test:pulse` for all nine landing sites or `npm run test:pulse -- --all-regions` for all 36 regions. Add `--low` after `--` to test the slider, reload persistence and Low graphics (e.g. `npm run test:pulse -- --low`). This optional test requires Chrome with WebGL 2 (or set `CHROME_PATH` to a Chromium executable). It starts its own local Vite server, replays identical views with and without Space and compares framebuffer pixels. Wildlife, particles and props are excluded so their glow cannot mask an unresponsive landscape. The test checks for visible brightening at multiple times and a return to baseline after expiry.

## GitHub Pages

- `npm ci` installs the locked dependencies. `npm run build` produces `dist/` locally.
- `npm run deploy` builds and publishes only `dist/` to the `gh-pages` branch of `origin` using your Git credentials. `npm run release` runs `npm test` first (not the optional browser tests), then deploys. Neither command pushes your source branch.
- After the first publish, open [Settings → Pages](https://github.com/aaronik/procedural/settings/pages), choose **Deploy from a branch**, select **gh-pages** and **/ (root)**, and save.
- Confirm the custom domain is `procedural.aaronik.com` (`public/CNAME` is copied into every build). Point the DNS CNAME for `procedural` at `aaronik.github.io`. Enable **Enforce HTTPS** when GitHub finishes issuing the certificate.

The deploy script checks `dist/CNAME` before publishing and adds `.nojekyll`. Publish from the source revision you intend to ship: local changes can be included in the build.

## How it works

- **Space:** `main.js` manages navigation and seeded systems. `cruise.js` and `orbit.glsl` render planets, clouds and atmospheric light. Satellites are flyby scenery. Free flight, orbit and surface are separate scenes; landing sites do not match the exact coastline visible from orbit.
- **Terrain:** `surface.js` and `terrain.js` use world-aligned grids with one-metre spacing nearby on Ultra and coarser rings toward the horizon. Height fields repeat a noise atlas. `erosion.js` subdivides arches and pillars; `minerals.glsl` blends scanned materials across three projections.
- **Light and water:** `landscape.glsl` combines sky, weather, ocean, mineral and life shaders. Local shadows and planar reflections precede the final bloom pass in `glow.js`.
- **Life:** `life/` builds and animates native species. `resonance.js` tracks light waves and flight wakes, `resonance.glsl` shades responses and `mycelium.js` propagates signals along connected roots.
- **Sound:** `ambience.js` plays a looping stereo soundscape synthesized by `pad.worker.js`.

See [AGENTS.md](AGENTS.md) for the source map, rendering constraints and change-specific checks.

## Assets and credits

- Earth clouds, Moon, Mars and stars/Milky Way: [Solar System Scope](https://www.solarsystemscope.com/textures/), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Resized/recompressed, Mars converted to grayscale, remixed, procedurally sampled and tinted in the shaders.
- [Rock Face 03](https://polyhaven.com/a/rock_face_03) and [Sandstone Cracks](https://polyhaven.com/a/sandstone_cracks) from Poly Haven, CC0. Diffuse, displacement and ambient occlusion packed into `bedrock.jpg` and `strata.jpg`.
- [Aerial Grass Rock](https://polyhaven.com/a/aerial_grass_rock) and [Rocky Terrain 02](https://polyhaven.com/a/rocky_terrain_02) from Poly Haven, CC0.
- [Water normal map](https://threejs.org/examples/textures/waternormals.jpg) from the three.js examples. [Three.js](https://github.com/mrdoob/three.js) is MIT licensed.
- Manrope and IBM Plex Mono distributed by Fontsource under SIL OFL. See dependency directories for licenses.
- `public/preview/` contains local captures of the renderer, including the above source materials.
