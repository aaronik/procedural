import { motion, pulseResponse } from "./behavior.js";
import * as T from "three";
import { localSpecies } from "./catalog.js";
import { specimen } from "./specimen.js";

export function pigments(species) {
  const [enamel, back, sail, trim] = species.palette.map((hex) =>
    new T.Color("#" + hex).convertLinearToSRGB(),
  );
  const hue = (species.guild - 2) * 0.032 + (species.zone - 1.5) * 0.019;
  for (const c of [back, sail, trim]) c.offsetHSL(hue, 0, 0);
  if ((species.guild + species.zone) % 2 === 1) {
    const copy = sail.clone();
    sail.copy(trim);
    trim.copy(copy);
  }
  const speed =
    {
      fly: 5.2,
      walk: 3.7,
      float: 1.9,
      skim: 3.9,
      swim: 4.2,
      coil: 3.2,
      spin: 1.6,
      reef: 1.3,
      root: 0.92,
    }[species.mode] *
    (0.78 + 0.16 * species.zone);
  return {
    enamel,
    back,
    sail,
    trim,
    speed,
    accent: species.id * 0.461,
    mark: (species.id % 11) + 7,
    displayMode: 0,
  };
}
const sizes = [13, 10, 16, 11, 14];
const groundModes = new Set(["root", "walk", "coil", "reef"]);
const axis = new T.Vector3(0, 1, 0),
  roll = new T.Vector3(0, 0, 1);
const spin = new T.Quaternion();
const wrap = (v, q, span) => v + span * Math.floor((q - v) / span + 0.5);
export function inhabitants(
  mesh,
  world,
  region,
  origin,
  height,
  random,
  calls,
) {
  const home = origin.clone(),
    cave = region.cave;
  const profiles = localSpecies(world.kind, region.zone);
  const groups = profiles.map((species) => {
    const { mode, marine, guild, kind } = species;
    const plant = mode === "root" || mode === "reef",
      ground = groundModes.has(mode);
    const dry = kind === 1 || kind === 8 || kind === 3;
    const diameter = marine ? 235 : cave ? 1040 : 2000;
    const count = plant ? 98 : marine ? 44 : cave ? 19 : 36;
    const obj = mesh("NATIVE", specimen(species), count);
    const uniforms = Object.fromEntries(
      Object.entries(pigments(species)).map(([name, value]) => [
        name,
        { value },
      ]),
    );
    obj.material.uniforms = { ...obj.material.uniforms, ...uniforms };
    obj.instanceMatrix.setUsage(T.DynamicDrawUsage);
    const members = [];
    const pack = plant ? 1 : mode === "fly" ? 4 : 3;
    for (let i = 0; i < count; i++) {
      const leader = i % pack === 0;
      const scale =
        (marine ? 2.3 : cave ? 6.6 : sizes[guild]) *
        (leader ? 1.22 : 0.68) *
        (0.65 + random() * 0.66) *
        Math.min(1.32, world.g ** -0.31);
      const pod = Math.floor(i / pack),
        initial = i < (plant ? 14 : pack * 2);
      let x,
        z,
        best = Infinity;
      if (!leader) {
        const parent = members[i - (i % pack)];
        x = parent.x;
        z = parent.z;
      } else
        for (let attempt = 0; attempt < (ground ? 24 : 1); attempt++) {
          const side = pod % 2 === 0 ? 1 : -1;
          let dx = (random() - 0.5) * diameter,
            dz = (random() - 0.5) * diameter;
          if (initial) {
            dx = side * (18 + guild * 18 + random() * 61);
            dz = -(95 + guild * 14 + random() * 117);
          }
          if (cave) {
            dx = side * (plant ? 44 + random() * 27 : 11 + random() * 35);
            dz = -(initial ? 55 + random() * 112 : random() * 920 + 62);
          }
          if (marine) {
            dx = initial ? (random() - 0.5) * 43 : (random() - 0.5) * diameter;
            dz = initial ? -17 - random() * 37 : (random() - 0.5) * diameter;
          }
          const a = home.x + dx,
            b = home.z + dz,
            h = height(a, b);
          const waterPenalty = marine
            ? Math.max(0, h + 22) * 18
            : dry
              ? 0
              : Math.max(0, 6 - h) * 6;
          const grade =
            Math.abs(height(a + 4, b) - h) + Math.abs(height(a, b + 4) - h);
          const score =
            waterPenalty + 0.47 * Math.abs(h - (marine ? -38 : 36)) + grade;
          if (score < best) {
            x = a;
            z = b;
            best = score;
          }
        }
      const slot = i % pack,
        phase = leader
          ? random() * 6.283
          : members[i - slot].phase + slot * 0.42;
      const radius = plant
        ? 0
        : (marine ? 7 : cave ? 10 : ground ? 9 : 32) * (1 + 0.27 * slot);
      // Anchor shallow land routes to flat banks. A closed ellipse keeps gaits
      // moving in the direction of travel, even over long observation sessions.
      const eccentricity = 0.46 + 0.16 * ((species.id + pod) % 4);
      const y = marine
        ? -17 - random() * 10
        : cave
          ? 24 + random() * 22
          : home.y + (guild === 0 ? 12 : -44) + random() * 33;
      members.push({
        slot,
        x,
        z,
        y,
        scale,
        phase,
        radius,
        eccentricity,
        seed: random(),
        center: new T.Vector3(),
        angle: 0,
        visible: false,
      });
    }
    return { obj, members, species, ground, plant, marine, dry, diameter };
  });
  const matrix = new T.Matrix4(),
    quat = new T.Quaternion(),
    scaleVec = new T.Vector3();
  const nearest = new Map();
  function update(camera, time, inWater, clock) {
    const eye = camera.position;
    nearest.clear();
    for (const {
      obj,
      members,
      species: s,
      ground,
      plant,
      marine,
      dry,
      diameter,
    } of groups) {
      obj.visible = marine === inWater;
      if (!obj.visible) {
        for (const member of members) member.visible = false;
        continue;
      }
      let active = 0,
        min = Infinity;
      for (const a of members) {
        const wasVisible = a.visible;
        a.visible = false;
        const u = cave ? a.x : wrap(a.x, eye.x, diameter),
          v = cave ? a.z : wrap(a.z, eye.z, diameter);
        const r = a.radius;
        let echo = 0;
        if (wasVisible)
          for (let i = 0; i < calls.count; i++)
            echo = Math.max(echo, pulseResponse(a, calls.pulses[i], clock));
        motion(s, a, time, echo);
        const turn = a.heading;
        let x = u + r * Math.sin(turn),
          z = v + r * Math.cos(turn) * a.eccentricity;
        if (Math.hypot(x - eye.x, z - eye.z) > diameter * 0.49) continue;
        let h = height(x, z);
        const size = a.scale;
        // Find a valid spot toward the herd's home if a step would enter open
        // water. No popping the whole animal out at the shoreline.
        if (!dry && !cave && ground && s.kind !== 0 && !marine && h < 2) {
          const inland = T.MathUtils.smoothstep(2 - h, 0, 6);
          x = T.MathUtils.lerp(x, u, inland);
          z = T.MathUtils.lerp(z, v, inland);
          h = height(x, z);
          if (h < 0 && !plant) continue;
        }
        let y;
        if (marine) {
          if (h > -7) {
            x = u;
            z = v;
            h = height(x, z);
            if (h > -7) continue;
          }
          y = plant
            ? h - 0.07 * size
            : Math.max(
                h + size * 1.4,
                Math.min(-3, a.y + Math.sin(turn * 2.41) * 3),
              );
          if (h < -75 && !plant) y = h + 14 + 18 * a.seed;
        } else if (ground) {
          y = Math.max(h, 0) + (plant ? -0.07 * size : 0.15);
          if (s.mode === "coil") y += size * 0.18;
        } else if (s.mode === "skim") y = Math.max(h, 0) + size * 0.61;
        else {
          y = Math.max(a.y + a.lift, h + size * 1.41);
          if (cave) y = Math.min(y, 61);
        }
        const heading = Math.atan2(
          Math.sin(turn) * a.eccentricity,
          Math.cos(turn),
        );
        if (
          wasVisible &&
          !plant &&
          Math.hypot(a.center.x - x, a.center.z - z) < 24
        ) {
          const dt = Math.min(0.1, time - a.lastTime);
          const smooth = T.MathUtils.damp(a.center.y, y, ground ? 8 : 2.6, dt);
          y = Math.max(h + (ground ? -0.35 : size * 0.32), smooth);
        }
        a.lastTime = time;
        a.angle = plant ? a.phase : heading;
        a.visible = true;
        a.center.set(x, y, z);
        const dist = eye.distanceTo(a.center);
        if (dist < min) {
          min = dist;
          nearest.set(s.id, a);
        }
        quat.setFromAxisAngle(axis, a.angle);
        if (s.mode === "spin")
          quat.multiply(spin.setFromAxisAngle(roll, time * 0.83 + a.seed));
        if (s.mode === "fly")
          quat.multiply(spin.setFromAxisAngle(roll, a.bank));
        scaleVec.setScalar(size);
        if (s.mode === "walk" || s.mode === "coil") {
          const dx = Math.cos(a.angle) * size * 0.39,
            dz = -Math.sin(a.angle) * size * 0.39;
          const rise =
            Math.max(0, height(x + dx, z + dz)) -
            Math.max(0, height(x - dx, z - dz));
          const incline = T.MathUtils.clamp(
            Math.atan2(rise, 0.78 * size),
            -0.53,
            0.53,
          );
          a.incline = T.MathUtils.lerp(a.incline ?? incline, incline, 0.21);
          quat.multiply(spin.setFromAxisAngle(roll, a.incline));
        }
        matrix.compose(a.center, quat, scaleVec);
        matrix.elements[15] = a.seed;
        // Bottom row is not used by the affine transform. Pass per-animal
        // animation data to the shader instead of allocating additional buffers.
        matrix.elements[3] = a.social;
        matrix.elements[7] = a.beat;
        obj.setMatrixAt(active++, matrix);
      }
      obj.count = active;
      obj.instanceMatrix.needsUpdate = true;
    }
  }
  return { groups, profiles, nearest, update };
}
