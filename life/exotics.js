import { V, TAU, axes } from "./body.js";
export function coil(kit, { kind: k, zone: z }, m) {
  const { oval, fin, tube, joint, eye, limb } = kit;
  const n = 13 + z * 4,
    dragon = k === 6,
    hot = k === 3;
  for (let j = 0; j < n; j++) {
    const t = j / (n - 1),
      x = 0.79 - t * 1.82,
      r = 0.14 * (1 - 0.7 * t) * m;
    const p = V(x, 0, 0);
    joint(5, p, t);
    oval(p, 0.155, r, r, hot ? 0 : 1, 6);
    oval(V(x, 0, 0), 0.048, r * 1.05, r * 1.05, j % 4 ? 3 : 4, 5);
    if (!j) {
      eye(x + 0.071, 0.049, r * 0.81);
      for (let s of [-1, 1])
        limb(
          p,
          V(x + 0.07, 0.35, s * 0.21),
          V(x - 0.21, 0.39, s * 0.35),
          0.049,
          6,
        );
    }
    for (let sign of [-1, 1]) {
      const h = dragon ? 0.38 : hot ? 0.166 : 0.083;
      fin(
        p,
        V(x - 0.26, h, sign * h * (1.5 - t)),
        V(0.058, 0.086, sign * 0.043),
        V(0.062, 0.032, 0),
        j % 3 ? 2 : 4,
        0.012,
        5,
      );
    }
  }
  joint(0);
}
export function swimmer(kit, { kind: k, zone: z, guild: g }, m) {
  const { oval, fin, limb, eye, joint, tube } = kit;
  const squid = k === 0,
    fan = k === 7 && g === 3,
    lure = k === 7 && g === 4;
  if (lure || fan || squid) {
    const r = fan ? 0.44 : squid ? 0.22 : 0.29;
    oval(V(), 0.52, r * m, r * 0.71, 1, 13);
    eye(0.31, 0.092, r * 0.52, 0.059);
    for (const sign of [-1, 1]) {
      if (fan)
        for (let i = 0; i < 11 + z; i++) {
          let t = i / (10 + z);
          const root = V(0.39 - t * 0.74, sign * r * 0.53, 0);
          joint(2, root, t);
          fin(
            root,
            root
              .clone()
              .add(
                V(
                  -0.26 - t * 0.11,
                  sign * (0.29 + 0.24 * Math.sin(t * Math.PI)),
                  0,
                ),
              ),
            V(0.071, 0, 0),
            V(0.077, 0, 0.027),
            i % 3 ? 2 : 4,
            0.009,
            6,
          );
        }
      joint(1, V(), sign);
      fin(
        V(0, 0, sign * 0.13),
        V(-0.37, -0.18, sign * 0.52),
        V(0.08, 0.054, 0),
        V(0.14, 0, 0),
        2,
      );
      if (!squid)
        fin(
          V(-0.39, 0, 0),
          V(-0.91, sign * 0.34, 0),
          V(0, sign * 0.105, 0.056),
          V(0.12, 0.021, 0.014),
          4,
        );
    }
    joint(0);
    if (lure) {
      const tip = V(0.86, 0.26, 0.04);
      limb(V(0.22, 0.17, 0), V(0.37, 1.13, 0), tip, 0.025, 3, 0.51, 18);
      oval(tip, 0.093, 0.091, 0.086, 5, 8);
      for (let i = 0; i < 10; i++) {
        const root = V(0.43, -0.14, 0.18 - i * 0.04);
        limb(
          root,
          root.clone().add(V(0.135, 0, 0)),
          root.clone().add(V(0.171, 0.144, 0)),
          0.026,
          6,
        );
      }
    }
    if (squid)
      for (let j = 0; j < 9 + z * 3; j++) {
        const a = j * 2.4,
          root = V(-0.29, 0.112 * Math.cos(a), 0.112 * Math.sin(a));
        joint(2, root, a);
        const path = (t) =>
          root
            .clone()
            .add(
              V(
                -t * (0.85 + 0.37 * Math.sin(j * 7)),
                t * 0.32 * Math.cos(a + t * 4),
                t * 0.32 * Math.sin(a + t * 4),
              ),
            );
        tube(path, (t) => 0.036 * (1 - t * 0.8), j % 2 ? 3 : 4, 14);
        oval(path(1), 0.062, 0.021, 0.021, 5, 4);
      }
  } else if (k === 0) {
    // Planispiral shell, the last whorl expands into a chamber.
    const path = (t) =>
      V(0.36 * t * Math.cos(16 * t), 0.36 * t * Math.sin(16 * t), 0);
    tube(path, (t) => 0.019 + 0.116 * t, 6, 67, 10);
    for (let j = 1; j <= 20; j++) {
      let t = j / 20;
      oval(path(t), 0.041, 0.058, 0.052 + 0.097 * t, j % 3 ? 3 : 4, 4);
    }
    eye(0.34, -0.119, 0.08);
    for (let i = 0; i < 10; i++) {
      const side = i % 2 ? 1 : -1,
        root = V(0.3 - i * 0.069, -0.16, side * 0.076);
      joint(1, root, side);
      fin(
        root,
        root.clone().add(V(-0.27, -0.093, 0.42 * side)),
        V(0.04, 0.1, 0),
        V(0.092, 0, 0),
        2,
      );
    }
  }
  joint(0);
}
export function spindle(kit, { kind: k, zone: z, guild: g }, m) {
  const { oval, loop, limb, fin, joint, tube } = kit;
  const loom = k === 5 && g === 3,
    balloons = k === 6 || (k === 5 && !loom);
  const n = 6 + z * 2;
  if (balloons) {
    const sail = k === 6 && g === 3;
    oval(V(0, -0.25, 0), 0.33, 0.096, 0.163, 0);
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n,
        base = V(
          0.41 * Math.sin(a),
          0.26 + 0.19 * Math.cos(a * 3),
          0.32 * Math.cos(a),
        );
      limb(
        V(0, -0.26, 0),
        V(base.x * 0.86, -0.064, base.z * 0.86),
        base,
        0.012,
        3,
        0.63,
      );
      if (sail)
        fin(
          base,
          V(0, 0.75, 0),
          V(0.13, 0.16, 0),
          V(0.118, 0, 0.091),
          i % 2 ? 2 : 4,
        );
      else oval(base, 0.137, 0.19 * m, 0.134, i % 3 ? 2 : 4, 8);
    }
    oval(V(0, 0.26, 0), 0.29, 0.336, 0.29, 1);
    if (k === 6 && g === 1)
      for (let i = 0; i < 12; i++) {
        let a = i * 2.4;
        joint(4, V(0, -0.26, 0), a);
        limb(
          V(0, -0.26, 0),
          V(0.33 * Math.sin(a), -0.67, 0.33 * Math.cos(a)),
          V(0.17 * Math.cos(a), -1, 0.16 * Math.sin(a)),
          0.036,
          3,
        );
      }
  } else {
    oval(V(), 0.173, 0.173, 0.173, 5);
    const radius = k === 8 ? 0.78 : 0.58;
    for (let side of [-1, 1])
      loop(
        V(0, 0, side * 0.122),
        radius,
        0.027,
        side === 1 ? 3 : 1,
        axes[0],
        axes[1],
        k === 3 ? 7 : 0,
      );
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n,
        p = V(Math.cos(a) * radius, Math.sin(a) * radius, 0);
      limb(V(), p.clone().add(V(-0.12, 0, 0.22)), p, 0.023, 1, 0.51);
      if (k === 2 || k === 8)
        fin(
          p,
          p.clone().multiplyScalar(1.51),
          V(0.014, 0.063, 0),
          V(-0.123 * Math.sin(a), 0.123 * Math.cos(a), 0.03),
          6,
        );
      else oval(p, 0.115, 0.118, 0.127, i % 3 ? 4 : 3, 6);
      if (loom) {
        joint(4, p, a);
        tube(
          (t) =>
            p
              .clone()
              .add(
                V(
                  0.143 * Math.sin(7 * t + a) * t,
                  -0.91 * t,
                  0.14 * Math.sin(t * 5),
                ),
              ),
          0.013,
          3,
          15,
        );
        joint(0);
      }
    }
  }
  joint(0);
}
