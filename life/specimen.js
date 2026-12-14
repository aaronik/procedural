import { adaptations } from "./adaptations.js";
import { bodyKit, V } from "./body.js";
import { glider, walker } from "./animals.js";
import { producer } from "./flora.js";
import { swimmer, spindle, coil } from "./exotics.js";

// Select anatomy independently of movement (cave swimmers can use their
// paddles to float through the air). Preserve the same species across systems.
export function anatomy(s) {
  const { kind: k, guild: g } = s;
  if (g === 0 || (g === 4 && k === 4)) return glider;
  if (g === 2 || (g === 3 && k === 4)) return producer;
  if ((g === 1 && k !== 6) || (g === 4 && [1, 2, 8].includes(k))) return walker;
  if ((g === 3 && [1, 3].includes(k)) || (g === 4 && k === 6)) return coil;
  if (g >= 3 && [0, 7].includes(k)) return swimmer;
  return spindle;
}
export function specimen(s) {
  const kit = bodyKit();
  const { zone, kind, guild } = s;
  const scale = 0.89 + 0.19 * Math.sin(s.id * 51.2) + 0.035 * zone;
  const build = anatomy(s);
  build(kit, s, scale);
  // Regional adaptations on the primary frame: crests, antennae, protective
  // ridges or luminous trailing filaments. Avoid rigid ornaments on a coil.
  if (build === glider || build === swimmer || build === spindle) {
    const p = V(build === spindle ? 0 : 0.26, 0.094, 0);
    const { oval, limb, fin, joint } = kit;
    for (const sign of [-1, 1]) {
      const start = p.clone().add(V(0, 0, sign * 0.059));
      if (zone === 0)
        limb(
          start,
          start.clone().add(V(0.17, 0.047, sign * 0.1)),
          start.clone().add(V(0.18, 0.184, sign * 0.14)),
          0.028,
          6,
        );
      if (zone === 1)
        for (let j = 0; j < 3; j++)
          fin(
            start,
            start
              .clone()
              .add(V(-0.25 + j * 0.13, 0.38 - j * 0.084, sign * 0.1)),
            V(0.076, 0.052, 0),
            V(0.075, 0, 0),
            j === 1 ? 3 : 6,
          );
      if (zone === 2)
        for (let j = 0; j < 5; j++) {
          const q = start.clone().add(V(-0.116 * j, 0, sign * 0.05));
          oval(q, 0.086, 0.111, 0.063, j % 2 ? 3 : 0, 5);
        }
      if (zone === 3)
        for (let j = 0; j < 2; j++) {
          joint(2, start, j + sign);
          const tip = start
            .clone()
            .add(V(-1.3 + j * 0.2, 0.32, sign * (0.21 + 0.11 * j)));
          limb(
            start,
            start.clone().add(V(-0.35, 0.64, sign * 0.18)),
            tip,
            0.016,
            3,
            0.5,
            13,
          );
          oval(tip, 0.064, 0.041, 0.041, 5, 5);
        }
    }
  }
  adaptations(kit, s);
  const g = kit.finish();
  // Local axes and scale are fixed at birth; never resize based on distance.
  const sx = 1 + 0.087 * Math.sin(kind * 3 + zone * 17),
    sy = 1 + 0.12 * Math.cos(13 * zone + guild),
    sz = 1 + 0.1 * Math.cos(17 * kind + zone);
  g.scale(sx, sy, sz);
  const joints = g.attributes.joint;
  for (let i = 0; i < joints.count; i++)
    joints.setXYZ(
      i,
      joints.getX(i) * sx,
      joints.getY(i) * sy,
      joints.getZ(i) * sz,
    );
  g.computeBoundingSphere();
  return g;
}
