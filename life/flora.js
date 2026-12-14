import { V, TAU, axes } from "./body.js";
export function producer(kit, { kind: k, zone: z, guild: g }, m) {
  const { tube, fin, limb, sheet, loop, oval, joint } = kit;
  const angle = 2.39996;
  const stem = (t) =>
    V(0.12 * t * Math.sin(t * 5), t * m, 0.065 * t * Math.cos(t * 5));
  const size =
    [1, 0.49, 0.24, 0.64, 1.24, 1.12, 1.14, 0.65, 0.54][k] *
    [1, 0.91, 1.18, 0.75][z];
  const point = (t) => stem(t).multiplyScalar(size);
  const top = point(1);
  tube(point, (t) => 0.095 - 0.058 * t, 0, 18, 8);
  const circle = (a, r, h) => V(r * Math.cos(a), h, r * Math.sin(a));
  const number = [9, 6, 10, 5, 9, 19, 7, 11, 17][k] + 2 * z;
  for (let i = 0; i < number; i++) {
    const a = i * angle,
      frac = i / number;
    const ray = circle(a, 1, 0),
      cross = circle(a + Math.PI * 0.5, 1, 0);
    if (k === 0 || k === 3 || k === 7) {
      const height = size * (0.53 + 0.51 * Math.sin(i * 7.45) ** 2),
        reach = k === 0 ? 0.53 : 0.31;
      const path = (t) =>
        circle(
          a + 0.25 * t,
          reach * frac * (0.21 + 0.8 * t) + 0.043 * Math.cos(t * 8 + a),
          height * t,
        );
      const radius = k === 0 ? 0.044 : 0.096;
      const taper = (t) =>
        radius * (0.74 + 0.18 * Math.sin(t * 17) + 0.48 * t ** 5);
      tube(path, taper, i % 3 ? 1 : 0, 15, 8);
      const lip = path(1);
      loop(lip, taper(1), 0.013, 4, axes[0], axes[2]);
      if (k === 0) {
        const tip = lip.clone().add(V(0.03, 0.31, 0));
        limb(lip, lip.clone().add(V(0.14, 0.18, 0)), tip, 0.021, 3);
        oval(tip, 0.029, 0.065, 0.032, 5, 5);
      } else
        for (let j = 0; j < 6; j++) {
          const dir = circle((j * TAU) / 6, 0.076, 0.16);
          const start = lip.clone().addScaledVector(dir, 0.58);
          start.y = lip.y;
          joint(4, start, a + j);
          fin(
            start,
            start.clone().add(dir),
            V(0.012, 0.012, 0.013),
            cross.clone().multiplyScalar(0.022),
            k === 3 ? 4 : 3,
            0.012,
            5,
          );
        }
    } else if (k === 8) {
      const phi = (frac - 0.5) * 2.83;
      const base = V(0, 0.035, 0.07 * Math.sin(i));
      joint(4, base, i);
      const end = V(
        Math.sin(phi),
        Math.cos(phi),
        0.21 * Math.sin(i * 1.87),
      ).multiplyScalar(0.93 + 0.112 * Math.sin(17 * i));
      fin(
        base,
        base.clone().add(end),
        V(0, 0.016, 0.12),
        V(0.135 * Math.cos(phi), -0.135 * Math.sin(phi), 0.013),
        i % 3 ? 6 : 3,
        0.012,
      );
    } else if (k === 6) {
      joint(6, top, 0);
      const end = top.clone().add(circle(a, 0.78, 0));
      fin(
        top,
        end,
        cross.clone().multiplyScalar(0.146),
        cross
          .clone()
          .multiplyScalar(0.123)
          .add(V(0, 0.105, 0)),
        i % 2 ? 2 : 4,
        0.017,
      );
      oval(end, 0.035, 0.08, 0.035, 5, 5);
    } else if (k === 4 && g === 3) {
      const start = point(0.58 + 0.42 * frac),
        end = start.clone().add(circle(a, 0.56, 0.236));
      joint(0);
      limb(start, end.clone().add(V(0, 0.15, 0)), end, 0.039, 1, 0.48);
      joint(4, end, a);
      for (let j = 0; j < 4; j++) {
        const tip = end
          .clone()
          .add(circle(a, 0.072 * Math.sin(j), -0.167 * (j + 1)));
        limb(end, tip.clone().add(V(0.03, 0.04, 0)), tip, 0.013, 0, 0.71, 4);
        oval(tip, 0.054, 0.089, 0.054, j % 2 ? 3 : 4, 5);
      }
    } else {
      const root = point(k === 5 ? 0.09 + 0.86 * frac : k === 2 ? 0.1 : 0.76);
      const dir = ray
        .clone()
        .multiplyScalar(k === 2 ? 0.57 - 0.26 * frac : 0.48 - 0.13 * frac);
      const height =
        (k === 2 ? 0.17 + frac * 0.56 : k === 5 ? 0.17 : 0.46) +
        0.156 * Math.sin(i * 4.4);
      const tip = root
        .clone()
        .add(dir)
        .add(V(0, height, 0));
      joint(4, root, a);
      if (k === 2) {
        tube(
          (t) => root.clone().lerp(tip, t),
          (t) => 0.087 * (1 - t ** 4),
          i % 3 ? 6 : 3,
          5,
          5,
        );
      } else {
        fin(
          root,
          tip,
          ray.clone().multiplyScalar(-0.112),
          cross.clone().multiplyScalar(0.14),
          i % 4 ? 2 : 4,
          0.021,
        );
        limb(root, tip.clone().sub(dir), tip, 0.016, 3, 0.58);
        oval(tip, 0.041, 0.055, 0.042, 5, 5);
      }
    }
    joint(0);
  }
  if ((k === 4 && g === 2) || k === 1) {
    sheet(20, 32, 1, (t, u) =>
      top
        .clone()
        .add(
          circle(
            TAU * u,
            0.13 +
              0.13 * Math.sin(t * 4.9) +
              t * 0.12 +
              0.024 * Math.sin(u * 44),
            0.51 * t - 0.19,
          ),
        ),
    );
    for (let i = 0; i < 6; i++)
      loop(
        top.clone().add(V(0, 0.035 * i - 0.11, 0)),
        0.242 + 0.061 * Math.sin(i * 0.51),
        0.014,
        3,
        axes[0],
        axes[2],
        6,
      );
  } else if (k === 6) {
    oval(top, 0.14, 0.21, 0.14, 3);
  }
  for (let j = 0; j < 6; j++)
    limb(
      point(0.24),
      circle(angle * j, 0.19, 0.056),
      circle(angle * j, 0.38, -0.08),
      0.066,
      0,
    );
}
