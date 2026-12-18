import { inhabitants } from "./life/population.js";
import animalShader from "./life/native.glsl?raw";
import { wonder } from "./wonders.js";
import { roots } from "./mycelium.js";
import frontShader from "./weatherFront.glsl?raw";
import { archipelago } from "./archipelago.js";
import { migration } from "./leviathan.js";
import { isOcean, reef, seabed, plankton } from "./pelagic.js";
import oceanShader from "./ocean.glsl?raw";
import { crystals } from "./crystals.js";
import { cascades } from "./cascades.js";
import { ribbons } from "./ribbons.js";
import { colonies } from "./caveLife.js";
import { outcrops } from "./outcrops.js";
import { caverns, canyonFloor, shafts } from "./caverns.js";
import minerals from "./minerals.glsl?raw";
import { tidegarden } from "./tidegarden.js";
import { pollinators } from "./pollinators.js";
import { canopy } from "./canopy.js";
import { drifters } from "./drifters.js";
import { resonance, pulseShader } from "./resonance.js";
import bioShader from "./resonance.glsl?raw";
import { glowPass } from "./glow.js";
import { geodes } from "./geodes.js";
import { groves } from "./lanterns.js";
import { vents } from "./vents.js";
import { wildlife } from "./wildlife.js";
import { ultra } from "./graphics.js";
import { terrainGrid, gridSettings } from "./terrain.js";
import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { climate, geology } from "./geology.js";
import { ecology } from "./ecology.js";
import { weather, pollen } from "./weather.js";
import landscapeShader from "./landscape.glsl?raw";
import firmament from "./firmament.glsl?raw";
const shader = landscapeShader
  .replace("// SKY_MODULE", firmament + "\n" + frontShader)
  .replace("// OCEAN_MODULE", oceanShader)
  .replace(
    "// BIO_MODULE",
    pulseShader + "\n" + bioShader + "\n" + animalShader,
  )
  .replace("// MINERALS_MODULE", minerals);

// A branching, backlit conifer crown. Keep alpha cutouts for depth and reflection.
function foliage(random, alien) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#302822";
  ctx.fillRect(252, 80, 8, 432);
  for (let i = 0; i < 175; i++) {
    const h = random(),
      y = 444 - h * 423,
      len =
        (alien
          ? Math.sin(Math.PI * h) ** 0.5 * 154
          : 128 * (1 - h) ** 0.71 + 4) *
        (0.42 + random() * 0.7),
      side = random() > 0.5 ? 1 : -1;
    for (let j = 0; j < len; j += 1.3) {
      let x = 256 + j * side,
        yy = y + j * (alien ? -0.51 : 0.34) - 14 * (j / len) ** 3;
      let v = 32 + random() * 82 + h * 46 + (j / len) * 45;
      ctx.strokeStyle = `rgb(${v * 1.06},${v},${v * 0.78})`;
      ctx.lineWidth = 2.5;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.moveTo(x, yy);
        ctx.lineTo(
          x + side * random() * 11,
          yy + (random() - 0.73) * (alien ? 37 : 17),
        );
        ctx.stroke();
      }
    }
  }
  return new T.CanvasTexture(canvas);
}
// Share the CPU height field between region visits instead of reading 64 MB
// from a canvas on every landing.
let atlasPixels;
function readAtlas(image) {
  if (atlasPixels) return atlasPixels;
  const c = document.createElement("canvas");
  c.width = c.height = 4096;
  const ctx = c.getContext("2d");
  ctx.drawImage(image, 0, 0);
  atlasPixels = ctx.getImageData(0, 0, 4096, 4096).data;
  c.width = c.height = 1;
  return atlasPixels;
}
export function landscape(world, maps, renderer, site = 0, graphics = ultra) {
  let grid = gridSettings(graphics.spacing);
  const region = climate(world, site);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const canDive = isOcean(world.kind) && !region.cave;
  let depthTarget = null;
  const labels = ["Day", "Sunset", "Night"];
  const phase = () => world.phase ?? [0, 1, 2, 1, 0, 2, 0, 2, 1][world.kind];
  let dusk = Number(phase() === 1),
    night = Number(phase() === 2);
  let state = (world.seed * 9876543 + site * 73856093) | 0;
  const random = () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(65, 1, 0.45, 28000),
    mirror = camera.clone();
  const target = new T.WebGLRenderTarget(900, 600);
  // Stabilize a local sun projection over the flight corridor. Use the same
  // displaced geometry and cutouts in all three passes.
  const sun = new T.OrthographicCamera(-440, 440, 440, -440, 1, 3200);
  const depth = new T.WebGLRenderTarget(1536, 1536, {
    depthTexture: new T.DepthTexture(1536, 1536),
  });
  const focus = new T.Vector3(),
    sunlight = new T.Vector3(-0.551, 0.349, -0.758).normalize();
  const lightSpace = new T.Matrix4();
  const entry = new T.Vector2();
  const leaves = foliage(random, world.kind === 4);
  const [ocean, coast, low, high, air] = world.colors,
    screen = new T.Vector2(),
    offset = new T.Vector2(world.seed, 0.41 + site * 0.153);
  const uniforms = Object.fromEntries(
    Object.entries({
      ...maps,
      entry,
      eye: camera.position,
      focusLife: new T.Vector4(),
      matriarch: new T.Vector3(),
      gridSnap: grid.snap,
      gridBand: new T.Vector2(...grid.band),
      shadowSize: graphics.shadow,
      submerged: 0,
      lightDir: sunlight,
      twilight: dusk,
      nocturne: night,
      lightSpace,
      sunDepth: null,
      shadowPass: 0,
      gravity: world.g,
      relief: region.relief,
      zone: region.zone,
      wind: region.wind,
      storm: region.storm,
      rainFront: 0,
      thunder: 0,
      field: maps.atlas,
      leaves,
      reflection: target.texture,
      offset,
      clock: 0,
      journey: 0,
      mirrorPass: 0,
      screen,
      seed: world.seed,
      kind: world.kind,
      ocean,
      coast,
      low,
      high,
      air,
    }).map(([k, value]) => [k, { value }]),
  );
  const song = resonance(uniforms, camera);
  const glow = glowPass(renderer, world, uniforms);
  // Scale only independent scenery after generation. Keep seeded draw order,
  // linked trees, native groups and their camera targets intact.
  const decorative = new Set([
    "FOREST",
    "PLANT",
    "LANTERN",
    "ROSETTE",
    "KELP",
    "CORAL",
    "SPIRE",
    "SCREE",
    "BOULDER",
  ]);
  const scenery = [];
  const exposed = [],
    trees = [];
  function mesh(type, geometry, count) {
    if (type === "BRIDGE") exposed.push(geometry);
    const material = new T.ShaderMaterial({
      uniforms,
      defines: { [type]: 1 },
      vertexShader: "#define VERT\n" + shader,
      fragmentShader: shader,
      side: T.DoubleSide,
    });
    const obj = count
      ? new T.InstancedMesh(geometry, material, count)
      : new T.Mesh(geometry, material);
    obj.frustumCulled = false;
    if (count && decorative.has(type)) scenery.push(obj);
    if (type === "GREAT_TREE") trees.push(obj);
    scene.add(obj);
    return obj;
  }
  const sky = mesh("SKY", new T.SphereGeometry(19500, 40, 24));
  const groundMesh = mesh("GROUND", terrainGrid(grid));
  const sea = mesh("SEA", new T.PlaneGeometry(2, 2, 320, 320));
  if ([0, 4, 5, 6].includes(world.kind)) {
    const crown = new T.PlaneGeometry(1, 1);
    const forest = mesh(
      "FOREST",
      mergeGeometries([crown, crown.clone().rotateY(Math.PI / 2)]),
      45000,
    );
    let mat = new T.Matrix4();
    for (let i = 0; i < forest.count; i++) {
      mat.makeTranslation(
        random() * 1900,
        (6 + random() ** 1.5 * 29) *
          (world.kind === 4 ? 1.65 : world.kind === 5 ? 0.66 : 1) *
          world.g ** -0.68,
        random() * 1900,
      );
      mat.elements[15] = 0.48 + random() * 0.94;
      forest.setMatrixAt(i, mat);
    }
  }
  // Sample the same height atlas on the CPU for collision and starting locations.
  const data = readAtlas(maps.atlas.image);
  let airborne = false;
  function sample(x, y, channel) {
    const at = (i, j) =>
      channel + 4 * ((i & 4095) + 4096 * (4095 - (j & 4095)));
    if (!airborne) return data[at(Math.floor(x), Math.floor(y))];
    // GPU linear sampling addresses texel centers, not their corners.
    x -= 0.5;
    y -= 0.5;
    let i = Math.floor(x),
      j = Math.floor(y),
      dx = x - i,
      dy = y - j;
    const a = data[at(i, j)] * (1 - dx) + data[at(i + 1, j)] * dx;
    const b = data[at(i, j + 1)] * (1 - dx) + data[at(i + 1, j + 1)] * dx;
    return a * (1 - dy) + b * dy;
  }
  function height(x, z) {
    const u = (x / 16000 + offset.x) * 4096,
      v = (z / 16000 + offset.y) * 4096;
    const middle = sample(u * 3.96, v * 3.96, 1);
    const r =
      (sample(u, v, 1) * 0.69 +
        middle * 0.23 +
        sample(u * 14.5, v * 14.5, 1) * 0.08) /
      255;
    const h =
      (sample(u, v, 0) * 0.78 +
        sample(u * 3.96, v * 3.96, 2) * 0.18 +
        sample(u * 14.5, v * 14.5, 0) * 0.04) /
      255;
    let t = h * 0.69 + r * 0.31;
    switch (world.kind) {
      case 1:
        t =
          0.24 +
          0.35 * T.MathUtils.smoothstep(t, 0.42, 0.69) +
          0.16 * r +
          0.014 * Math.sin(t * 98);
        break;
      case 2:
        t += 0.18 * (r - 0.28);
        break;
      case 3:
        t = 0.65 * r + 0.35 * h;
        break;
      case 4:
        t += 0.06;
        break;
      case 5:
        t = 0.6 * h + 0.4 * r + 0.05 * Math.sin(h * 20);
        break;
      case 6:
        t =
          0.36 +
          0.31 * T.MathUtils.smoothstep(h, 0.46, 0.74) +
          0.13 * (r - 0.54);
        break;
      case 7:
        t =
          0.31 +
          0.28 * T.MathUtils.smoothstep(h, 0.35, 0.81) +
          0.042 * Math.sin(r * 8);
        break;
      case 8:
        t =
          0.42 +
          0.19 * T.MathUtils.smoothstep(h * 0.7 + r * 0.3, 0.48, 0.695) +
          0.03 * (r - 0.38);
        break;
    }
    if (region.zone === 1)
      t += 0.047 * Math.sin(h * 17 + r * 7) + 0.062 * (middle / 255 - 0.5);
    if (region.zone === 2) {
      let k = t * 11;
      t = T.MathUtils.lerp(
        t,
        (Math.floor(k) +
          T.MathUtils.smoothstep(k - Math.floor(k), 0.28, 0.76)) /
          11,
        0.68,
      );
    }
    const value = (t - 0.491) * 1120 * region.relief;
    if (airborne && canDive)
      return seabed(value, x - entry.x, entry.y - z, world.kind);
    return region.cave && airborne
      ? canyonFloor(value, x - entry.x, entry.y - z)
      : value;
  }
  let best = Infinity;
  for (let i = 0; i < 2300; i++) {
    let x = random() * 14000,
      z = random() * 14000;
    let score =
      Math.abs(height(x, z) + 35) +
      Math.abs(height(x, z - 380) + 55) +
      0.6 * Math.abs(height(x - 285, z - 410) - 75) +
      0.6 * Math.abs(height(x + 310, z - 440) - 58) +
      Math.abs(height(x, z - 1650) - 235) * 0.54;
    for (let d = 1; d < 5; d++) {
      for (let side = -1; side <= 1; side++)
        score += Math.max(0, height(x + side * d * 46, z - d * 63) - 32) * 1.6;
    }
    if (score < best) {
      best = score;
      camera.position.set(x, region.gate ? 86 : world.kind === 1 ? 168 : 94, z);
    }
  }
  geology(mesh, region, camera.position, height, random);
  entry.set(camera.position.x, camera.position.z);
  airborne = true;
  if (region.cave) {
    camera.position.y = 43;
    caverns(mesh, region, camera.position, random);
  }
  ecology(mesh, region, random);
  const particles = weather(scene, uniforms, world.kind, random);
  wildlife(mesh, world.kind, camera.position, random);
  const plume = vents(scene, uniforms, world, camera.position, height, random);
  groves(mesh, world.kind, camera.position, height, random);
  if (world.kind === 5) geodes(mesh, camera.position, height, random);
  const drift = drifters(
    scene,
    uniforms,
    world.kind,
    camera.position,
    height,
    random,
  );
  canopy(mesh, world.kind, camera.position, height, random);
  pollinators(mesh, world.kind, camera.position, random);
  tidegarden(mesh, world.kind, camera.position, height, random);
  const dust = pollen(scene, uniforms, world.kind, random);
  outcrops(mesh, world.kind, camera.position, height, random);
  const beams = region.cave ? shafts(scene, uniforms) : null;
  colonies(mesh, exposed, camera.position, region, random);
  ribbons(mesh, region, camera.position, random);
  if (region.cave) cascades(mesh, region, camera.position, random);
  crystals(mesh, region, camera.position, height, random);
  const aquatic = canDive ? reef(mesh, random) : [];
  if (world.kind === 6 && !region.cave) camera.position.y = 142;
  const migrationPath = region.cave
    ? null
    : migration(mesh, world.kind, camera.position, random)?.(height);
  if (!region.cave)
    archipelago(mesh, world.kind, camera.position, height, random);
  const transmit = roots(mesh, trees, height, random);
  if (canDive) aquatic.push(plankton(scene, uniforms, random));
  const secret = wonder(mesh, world, region, camera.position, height, random);
  const fauna = inhabitants(
    mesh,
    world,
    region,
    camera.position,
    height,
    random,
    song.calls,
  );
  let yaw = 0,
    pitch = region.cave
      ? 0
      : world.kind === 6
        ? 0.087
        : world.kind === 4
          ? -0.024
          : region.gate
            ? -0.06
            : -0.155,
    thrust = 0;
  let tracking = null;
  const prior = () => ({ origin: camera.position.clone(), yaw, pitch });
  function release() {
    if (!tracking) return;
    camera.position.copy(tracking.origin);
    yaw = tracking.yaw;
    pitch = tracking.pitch;
    depthTarget = null;
    thrust = 0;
    tracking = null;
  }
  function observe(id) {
    if (tracking?.species?.id === id) {
      release();
      return true;
    }
    const subject = fauna.nearest.get(id),
      species = fauna.profiles.find((s) => s.id === id);
    if (!subject || !species) return false;
    const original = tracking
      ? { origin: tracking.origin, yaw: tracking.yaw, pitch: tracking.pitch }
      : prior();
    // Inspect from the broad side. Pick the least obstructed perch by
    // sampling the height field between the animal and camera.
    const range = species.mode === "root" ? 2.65 : 3.05;
    let orbit = subject.angle,
      best = Infinity;
    for (let i = 0; i < 12; i++) {
      const angle = subject.angle + (i * Math.PI) / 6;
      let cost = Math.sin(angle - subject.angle) ** 2 * subject.scale;
      for (let j = 1; j <= 6; j++) {
        const d = (subject.scale * range * j) / 6;
        const y = height(
          subject.center.x + d * Math.sin(angle),
          subject.center.z + d * Math.cos(angle),
        );
        cost += Math.max(0, y - subject.center.y - 0.18 * d);
      }
      if (cost < best) {
        best = cost;
        orbit = angle;
      }
    }
    tracking = { ...original, species, subject, orbit, vertical: 0.31, range };
    depthTarget = null;
    thrust = 0;
    return true;
  }
  function follow() {
    if (!migrationPath) return;
    if (tracking?.species) release();
    if (tracking) {
      camera.position.copy(tracking.origin);
      yaw = tracking.yaw;
      pitch = tracking.pitch;
      tracking = null;
    } else {
      tracking = {
        origin: camera.position.clone(),
        yaw,
        pitch,
        orbit: 0.25,
        vertical: 0.14,
        range: 183,
      };
    }
    depthTarget = null;
    thrust = 0;
  }
  function resize(next = graphics) {
    graphics = next;
    for (const obj of scenery) {
      obj.count = Math.ceil(obj.instanceMatrix.count * graphics.density);
    }
    if (grid.spacing !== graphics.spacing) {
      grid = gridSettings(graphics.spacing);
      groundMesh.geometry.dispose();
      groundMesh.geometry = terrainGrid(grid);
      uniforms.gridSnap.value = grid.snap;
      uniforms.gridBand.value.set(...grid.band);
    }
    uniforms.shadowSize.value = graphics.shadow;
    const size = graphics.shadow || 1;
    depth.setSize(size, size);
    renderer.getDrawingBufferSize(screen);
    glow.resize(screen.x, screen.y, graphics === ultra);
    camera.aspect = screen.x / screen.y;
    camera.updateProjectionMatrix();
    target.setSize(
      Math.max(1, Math.floor(screen.x * graphics.mirror)),
      Math.max(1, Math.floor(screen.y * graphics.mirror)),
    );
  }
  return {
    resize,
    region,
    fauna,
    observe,
    release,
    get subject() {
      return tracking?.species;
    },
    canDive,
    secret,
    follow: migrationPath ? follow : null,
    get tracking() {
      return !!tracking;
    },
    bearing() {
      if (!secret) return null;
      const delta = secret.target.clone().sub(camera.position);
      const angle = Math.atan2(delta.x, -delta.z) + yaw;
      return {
        distance: delta.length(),
        turn: Math.atan2(Math.sin(angle), Math.cos(angle)),
        elevation: delta.y,
      };
    },
    get depth() {
      return Math.max(0, -camera.position.y);
    },
    toggleDive() {
      if (!canDive) return;
      if (tracking) return false;
      const p = camera.position;
      if (p.y < 0 || depthTarget < 0) {
        depthTarget = 21;
        pitch = 0.16;
        return true;
      }
      const floor = height(p.x, p.z);
      if (floor > -10) return false;
      depthTarget = Math.max(-26, floor + 9);
      pitch = -0.22;
      return true;
    },
    sing() {
      const wave = song.sing();
      transmit?.(camera.position, wave.w);
    },
    get phase() {
      return labels[phase()];
    },
    nextPhase() {
      world.phase = (phase() + 1) % labels.length;
    },
    look(dx, dy) {
      if (tracking) {
        tracking.orbit -= dx * 0.004;
        tracking.vertical = T.MathUtils.clamp(
          tracking.vertical + dy * 0.004,
          -0.55,
          1.3,
        );
        return;
      }
      yaw -= dx * 0.003;
      pitch = T.MathUtils.clamp(pitch - dy * 0.003, -1.47, 1.47);
    },
    move(d) {
      if (tracking) {
        tracking.range = T.MathUtils.clamp(
          tracking.range * Math.exp(-d),
          tracking.species ? 1.35 : 136,
          tracking.species ? 12 : 550,
        );
        return;
      }
      thrust += d * 110;
    },
    frame(dt, w, d, e, time) {
      const dtSky = Math.min(0.1, Math.max(0, time - uniforms.clock.value));
      uniforms.journey.value += dtSky;
      const lead = uniforms.matriarch.value;
      const podPhase = migrationPath?.(uniforms.journey.value, lead);
      uniforms.focusLife.value.w = 0;
      if (tracking?.species) {
        const { subject, species } = tracking,
          center = subject.center;
        const a = tracking.orbit;
        tracking.range = T.MathUtils.clamp(
          tracking.range - w * dt * 1.65,
          1.35,
          12,
        );
        const r =
          tracking.range * subject.scale * Math.max(1, 1.17 / camera.aspect);
        const offset = r * Math.cos(tracking.vertical);
        const targetY =
          center.y +
          subject.scale *
            (["root", "walk", "reef"].includes(species.mode) ? 0.51 : 0);
        const p = camera.position;
        p.set(
          center.x + offset * Math.sin(a),
          targetY + r * Math.sin(tracking.vertical),
          center.z + offset * Math.cos(a),
        );
        const floor = height(p.x, p.z);
        p.y = species.marine
          ? Math.min(-1.4, Math.max(p.y, floor + 1.4))
          : Math.max(2, p.y, floor + 3);
        uniforms.focusLife.value.set(
          center.x,
          targetY,
          center.z,
          subject.scale,
        );
        yaw = a;
        pitch = Math.atan2(targetY - p.y, offset);
      } else if (tracking) {
        const a = podPhase + tracking.orbit;
        tracking.range = T.MathUtils.clamp(
          tracking.range - w * dt * 75,
          136,
          550,
        );
        const r = tracking.range * Math.max(1, 1.1 / camera.aspect);
        const offset = r * Math.cos(tracking.vertical);
        const p = camera.position;
        p.set(
          lead.x + offset * Math.sin(a),
          lead.y + r * Math.sin(tracking.vertical),
          lead.z + offset * Math.cos(a),
        );
        p.y = Math.max(13, p.y, height(p.x, p.z) + 19);
        yaw = a;
        pitch = Math.atan2(lead.y - p.y, offset);
      }
      camera.rotation.set(pitch, yaw, 0, "YXZ");
      if (!tracking) {
        let speed =
          dt *
          T.MathUtils.clamp(
            (camera.position.y - height(camera.position.x, camera.position.z)) *
              0.8,
            18,
            110,
          );
        if (camera.position.y < 0) speed = Math.min(speed, dt * 38);
        camera.translateZ(-speed * w - thrust * 0.1);
        thrust *= 0.9;
        camera.translateX(speed * d);
        let p = camera.position;
        if (e) depthTarget = null;
        if (depthTarget !== null) {
          p.y = T.MathUtils.damp(p.y, depthTarget, 2.35, dt);
          if (Math.abs(depthTarget - p.y) < 0.45) depthTarget = null;
        }
        p.y += (e * speed) / Math.sqrt(world.g);
        let ground = height(p.x, p.z);
        // The vertices at the corners of the local terrain grid may be much
        // higher than a narrow ravine sampled directly under the camera.
        const { spacing } = grid;
        const gx = Math.floor(p.x / spacing) * spacing,
          gz = Math.floor(p.z / spacing) * spacing;
        const floor = Math.max(
          height(gx, gz),
          height(gx + spacing, gz),
          height(gx, gz + spacing),
          height(gx + spacing, gz + spacing),
        );
        p.y = T.MathUtils.clamp(
          p.y,
          Math.max(
            canDive ? -640 : 6,
            ground + (canDive && ground < 0 ? 3 : 6),
            floor + 2,
            height(p.x + 6, p.z) + 2,
            height(p.x - 6, p.z) + 2,
            height(p.x, p.z + 6) + 2,
            height(p.x, p.z - 6) + 2,
          ),
          2400,
        );
      }
      const inWater = canDive && camera.position.y < 0;
      uniforms.submerged.value = inWater ? 1 : 0;
      fauna.update(camera, uniforms.journey.value, inWater, time);
      if (tracking?.species && !tracking.subject.visible) {
        const next = fauna.nearest.get(tracking.species.id);
        if (next) tracking.subject = next;
        else release();
      }
      dusk = T.MathUtils.damp(dusk, Number(phase() === 1), 3.3, dtSky);
      night = T.MathUtils.damp(night, Number(phase() === 2), 3.3, dtSky);
      uniforms.twilight.value = dusk;
      uniforms.nocturne.value = night;
      sunlight
        .set(
          -0.551 + 0.15 * dusk + 1.05 * night,
          0.349 - 0.248 * dusk - 0.04 * night,
          -0.758 - 0.12 * dusk,
        )
        .normalize();
      uniforms.clock.value = time;
      song.update(time);
      uniforms.wind.value =
        region.wind * (0.92 + 0.17 * Math.sin(time * 0.15 + world.seed * 33));

      const age = uniforms.journey.value;
      const front = 0.5 + 0.5 * Math.cos(age * 0.075 + world.seed * 4 + site);
      uniforms.rainFront.value = front;
      uniforms.storm.value = region.storm * (0.39 + 0.92 * front);
      const stormy =
        (world.kind === 4 || world.kind === 6) &&
        !region.cave &&
        !motion.matches;
      const strike = (age % 27) - 8.5;
      uniforms.thunder.value = stormy
        ? Math.exp(-Math.abs(strike) * 4.6) * (0.65 + 0.35 * front)
        : 0;
      if (dust) dust.visible = false;
      if (particles) particles.visible = false;
      for (const life of aquatic) life.visible = false;
      mirror.copy(camera);
      mirror.position.y *= -1;
      mirror.rotation.set(-pitch, yaw, 0, "YXZ");
      sea.visible = false;
      uniforms.sunDepth.value = null;
      if (graphics.shadow) {
        focus.copy(camera.position);
        focus.x = Math.round(focus.x);
        focus.z = Math.round(focus.z);
        focus.y = 0;
        sun.position.copy(focus).addScaledVector(sunlight, 1540);
        sun.lookAt(focus);
        sun.updateMatrixWorld();
        lightSpace.multiplyMatrices(
          sun.projectionMatrix,
          sun.matrixWorldInverse,
        );
        uniforms.shadowPass.value = 1;
        if (drift) drift.visible = false;
        if (beams) beams.visible = false;
        if (plume) plume.visible = false;
        sky.visible = groundMesh.visible = false;
        renderer.setRenderTarget(depth);
        renderer.render(scene, sun);
        if (drift) drift.visible = true;
        if (beams) beams.visible = true;
        if (plume) plume.visible = true;
        sky.visible = groundMesh.visible = true;
        uniforms.shadowPass.value = 0;
        uniforms.sunDepth.value = depth.depthTexture;
      }
      uniforms.mirrorPass.value = 1;
      renderer.setRenderTarget(target);
      if (!inWater) renderer.render(graphics.skyOnly ? sky : scene, mirror);
      for (const life of aquatic) life.visible = inWater;
      renderer.setRenderTarget(null);
      if (dust) dust.visible = !inWater;
      if (particles) particles.visible = !inWater;
      if (drift) drift.visible = !inWater;
      sea.visible = true;
      uniforms.mirrorPass.value = 0;
      glow.render(scene, camera);
    },
    dispose() {
      scene.children.forEach((obj) => {
        obj.geometry.dispose();
        obj.material.dispose();
        obj.dispose?.();
      });
      glow.dispose();
      leaves.dispose();
      target.dispose();
      depth.dispose();
    },
  };
}
