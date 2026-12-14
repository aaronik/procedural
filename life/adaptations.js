import { V, TAU, axes } from "./body.js";

// Distinctive secondary organs visible in silhouette, including when the
// night palette or a response to a call obscures an animal's markings.
export function adaptations(kit, { kind, zone: z, guild: g }) {
  const { limb, tube, oval, joint, loop, fin } = kit;
  joint(0);
  const sides = [-1, 1];
  if (g === 0) {
    if (kind === 6) {
      // Zephora: a rigid keel links two skies of lighter-than-air vesicles.
      for (let i = 0; i < 4 + z; i++) {
        const x = (i / (3 + z) - 0.5) * 0.81;
        const p = V(x, 0.29 + 0.14 * Math.cos(i), 0.12 * Math.sin(i));
        limb(V(x, 0, 0), V(x + 0.12, 0.19, 0), p, 0.021, 1, 0.58);
        oval(p, 0.125, 0.224, 0.132, i % 2 ? 2 : 4, 7);
        loop(p, 0.135, 0.009, 3, axes[0], axes[2]);
      }
    } else if (kind === 2) {
      for (let i = 0; i < 7 + z; i++) {
        const a = i / (6 + z) - 0.5,
          p = V(-0.28, 0.04, a * 0.19);
        fin(
          p,
          V(-0.81, 0.32 + 0.29 * Math.cos(4 * a), a * 0.89),
          V(0.03, 0.076, 0),
          V(0.031, 0.011, 0.077),
          6,
          0.004,
          6,
        );
      }
    } else if (kind === 7) {
      // Paired throat sails and a divided bill over the reef.
      for (const sign of sides) {
        const root = V(0.33, -0.056, 0.058 * sign);
        joint(2, root, sign);
        fin(
          root,
          V(-0.47, -0.32, 0.27 * sign),
          V(0.01, -0.21, 0),
          V(0.04, 0.116, 0.01),
          2,
        );
        limb(
          root,
          V(0.62, -0.19, sign * 0.099),
          V(0.91, -0.021, sign * 0.027),
          0.054,
          6,
        );
      }
    }
  }
  if (g === 1 && kind === 7) {
    for (const sign of sides) {
      const tip = V(1.31, 0.38, sign * 0.51);
      limb(
        V(0.59, 0.41, sign * 0.114),
        V(0.97, 0.98, sign * 0.21),
        tip,
        0.021,
        4,
        0.13,
        17,
      );
      for (let j = -1; j < 3; j++) {
        const p = V(-0.37, 0.26, 0);
        joint(2, p, j * sign);
        fin(
          p,
          V(-1.1, 0.28 + j * 0.12, sign * (0.38 - 0.067 * j)),
          V(-0.04, 0.18, 0.06),
          V(0.07, 0.02, 0.092),
          j % 2 ? 3 : 2,
        );
      }
    }
  }
  if (g === 1 && kind === 1) {
    // Heavy dome plates hold the body above the dunes.
    for (let i = 0; i < 4; i++) {
      const r = 0.31 - i * 0.037,
        center = V(-0.057, 0.46 + i * 0.073, 0);
      oval(center, r * 1.33, 0.142, r, i % 2 ? 1 : 7, 8);
    }
  }
  if (g === 4 && kind === 3) {
    for (let i = 0; i < 8 + z; i++) {
      const a = (i * TAU) / (8 + z),
        r = V(Math.cos(a) * 0.58, Math.sin(a) * 0.58, 0);
      const tip = r.clone().multiplyScalar(1.48);
      tip.z = 0.21;
      limb(r, tip.clone().add(V(0.04, 0.02, 0.28)), tip, 0.054, 4, 0.34);
      oval(tip, 0.055, 0.058, 0.07, 5, 5);
    }
  }
  joint(0);
}
