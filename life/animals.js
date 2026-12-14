import { V } from "./body.js";
const sides = [-1, 1];
// Pigments: 0 shell, 1 dorsal, 2 translucent sail, 3 signal stripe,
// 4 contrasting trim, 5 eye, 6 horn, 7 ventral.
export function glider(kit, { kind: k, zone: z, guild: g }, m) {
  const { oval, fin, limb, sheet, eye, joint, tube } = kit;
  const armored = k === 1,
    orchid = k === 4 && g === 0,
    lace = k === 5,
    bird = k === 8 || k === 7 || g === 4;
  const len = armored ? 0.43 : bird ? 0.68 : 0.57;
  const span =
    [1.2, 0.78, 1.37, 1.22, 1, 1.16, 1.35, 1.1, 1.16][k] *
    [1, 0.86, 1.17, 0.81][z] *
    m;
  oval(V(), len, armored ? 0.244 : 0.148, armored ? 0.29 : 0.15, 1, 12);
  oval(V(0.43, 0.04), 0.22, 0.155, 0.167, 0);
  eye(0.54, 0.08, 0.13);
  if (bird || k === 3) {
    const beak = k === 8 ? 0.58 : 0.21;
    limb(
      V(0.53, 0.027, 0),
      V(0.63 + beak * 0.6, 0.014, 0),
      V(0.61 + beak, k === 8 ? -0.33 : -0.06, 0),
      0.085,
      6,
    );
  }
  if (armored) {
    for (let j = -2; j <= 2; j++)
      oval(
        V(j * 0.152, 0.04, 0),
        0.114,
        0.194,
        0.275 - 0.022 * Math.abs(j),
        j === 0 ? 3 : 0,
        6,
      );
  }
  for (const side of sides) {
    const pivot = V(0.11, 0.027, side * 0.074);
    const pairs = orchid ? 3 : armored || k === 0 || z === 1 ? 2 : 1;
    for (let i = 0; i < pairs; i++) {
      const root = pivot.clone().add(V(-0.205 * i, 0, 0));
      joint(1, root, side * (1 + i * 0.13));
      const extent = span * (1 - i * 0.196),
        sweep = [-0.2, -0.36, -0.65, 0.11][z] - 0.29 * i;
      const wing = (t, s) => {
        const w =
          (0.017 + Math.sin(Math.PI * t) ** (orchid ? 0.44 : 0.79)) *
          (orchid ? 0.185 : 0.275) *
          (1 - 0.18 * i);
        const scallop =
          Math.sin((k === 3 ? 4 : 7) * t * Math.PI) * s * s * 0.068;
        const blade = bird && t > 0.47 ? 0.11 * Math.cos(t * 42) * s : 0;
        return root
          .clone()
          .add(
            V(
              sweep * t +
                0.14 * Math.sin(t * 3.14) +
                (0.45 - s) * w * 2 +
                blade +
                scallop,
              0.15 * Math.sin(Math.PI * t) +
                0.09 * t * t -
                0.086 * s * s +
                Math.sin(17 * t) * s * 0.026,
              side * extent * t,
            ),
          );
      };
      sheet(26, 8, 2, wing);
      for (let v of [0, 0.98])
        tube(
          (t) => wing(t, v),
          (t) => 0.024 * (1 - 0.73 * t),
          v === 0 ? 0 : 3,
          18,
          4,
        );
      for (let j = 1; j <= 6; j++)
        tube(
          (t) => wing((j + 0.34 * t) / 7, t),
          0.006,
          j % 3 === 0 ? 4 : 1,
          6,
          3,
        );
      if (orchid || lace)
        for (let j = 0; j < 3; j++)
          oval(wing(0.44 + j * 0.17, 0.56), 0.064, 0.019, 0.087, 4, 5);
      if (armored)
        oval(
          root.clone().add(V(-0.096, 0.076, side * 0.23)),
          0.33,
          0.09,
          0.145,
          1,
        );
    }
    joint(0);
    if (!bird) {
      let tip = V(0.84, 0.41 + z * 0.05, side * 0.21);
      limb(
        V(0.48, 0.1, side * 0.06),
        V(0.67, 0.22, side * 0.31),
        tip,
        0.018,
        4,
        0.46,
      );
      oval(tip, 0.032, 0.034, 0.032, 5, 5);
    }
    if (k === 2 || k === 3)
      for (let j = 0; j < 5; j++) {
        const a = V(0.25 - j * 0.145, 0.084, side * 0.06);
        fin(
          a,
          a.clone().add(V(-0.18, 0.17 + 0.19 * (1 - j * 0.16), side * 0.088)),
          V(0.04, 0.02, 0),
          V(0.067, 0, 0),
          6,
          0.008,
          5,
        );
      }
  }
  const count = bird ? 7 + 2 * z : lace ? 5 + 2 * z : 2 + z;
  for (let j = 0; j < count; j++) {
    const s = (j / (count - 1) - 0.5) * 2,
      root = V(-0.35, 0, 0.044 * s);
    joint(2, root, s);
    const length =
      (lace ? 1.33 : armored ? 0.31 : bird ? 0.68 : 0.91) *
      [0.87, 1.25, 1.12, 0.68][z] *
      (1 - 0.23 * Math.abs(s));
    const tip = root.clone().add(V(-length, -0.16, s * (bird ? 0.46 : 0.24)));
    fin(
      root,
      tip,
      V(0, 0.056, s * 0.11),
      V(0, 0.012, bird ? 0.082 : 0.042),
      j % 2 ? 2 : 4,
      0.017,
    );
    if (lace || z === 1) oval(tip, 0.057, 0.032, 0.048, 3, 5);
  }
  joint(0);
}

export function walker(kit, { kind: k, zone: z, guild: g }, m) {
  const { oval, limb, fin, eye, joint, tube } = kit;
  const arachnid = k === 0 || (k === 1 && g === 1) || k === 3 || k === 7;
  const heron = k === 8 && g === 4,
    sail = k === 1 && g === 4;
  const h =
    (heron ? 0.96 : arachnid ? (k === 0 ? 0.52 : 0.24) : 0.62) *
    [1, 1.28, 0.88, 0.74][z] *
    m;
  const body = V(0, h, 0);
  const length = k === 3 ? 0.86 : heron ? 0.38 : 0.55;
  oval(body, length, arachnid ? 0.215 : 0.26, arachnid ? 0.37 : 0.24, 1, 12);
  if (k === 2 && g === 4) {
    // A shaggy insulating mantle and a pair of deep snow tusks.
    oval(body, 0.61, 0.36, 0.33, 7, 12);
    for (let j = 0; j < 20; j++)
      for (const side of sides) {
        const root = V(0.42 - j * 0.046, h + 0.11, side * 0.27);
        fin(
          root,
          root
            .clone()
            .add(V(-0.15, -0.47 + 0.083 * Math.cos(14 * j), 0.091 * side)),
          V(0.051, 0, side * 0.07),
          V(0.068, 0.013, 0),
          j % 3 ? 7 : 6,
          0.005,
          6,
        );
      }
  }
  if (arachnid || sail) {
    const segments = k === 3 ? 9 : 5 + z;
    for (let j = 0; j < segments; j++) {
      const t = j / (segments - 1),
        f = 0.56 + 0.44 * Math.sin(t * 3.14);
      oval(
        V((t - 0.5) * length * 1.72, h + 0.092, 0),
        (length / segments) * 1.56,
        0.235 * f,
        0.382 * f,
        j % 3 ? 0 : 1,
        6,
      );
      oval(
        V((t - 0.5) * length * 1.72, h + 0.113, 0),
        (length / segments) * 0.35,
        0.244 * f,
        0.398 * f,
        3,
        6,
      );
    }
  }
  const neck = heron ? 0.89 : arachnid ? 0.07 : k === 2 ? 0.12 : 0.39;
  const head = V(length + 0.143, h + neck, 0);
  limb(
    body.clone().add(V(length * 0.61, 0, 0)),
    V(length + 0.034, h + neck * 0.48, 0),
    head,
    heron ? 0.096 : 0.217,
    1,
    0.59,
  );
  oval(head, 0.196, 0.159, 0.164, 7);
  eye(head.x + 0.06, head.y + 0.04, 0.147);
  const legPairs = heron
    ? 1
    : arachnid
      ? k === 3
        ? 7
        : 4
      : sail || z === 1
        ? 3
        : 2;
  for (const s of sides) {
    for (let j = 0; j < legPairs; j++) {
      const t = legPairs === 1 ? 0.5 : j / (legPairs - 1),
        x = (t - 0.5) * length * 1.52;
      const hip = V(x, h, s * (arachnid ? 0.21 : 0.12));
      const knee = V(
        x + 0.086,
        h * (arachnid ? 1.26 : 0.46),
        s * (arachnid ? 0.51 : 0.23),
      );
      const foot = V(x + (t - 0.5) * 0.33, 0.006, s * (arachnid ? 0.64 : 0.26));
      joint(3, hip, (j + (s === 1 ? 1 : 0)) * Math.PI);
      limb(
        hip,
        hip.clone().lerp(knee, 0.58),
        knee,
        heron ? 0.029 : 0.069,
        0,
        0.62,
        4,
      );
      limb(knee, knee.clone().lerp(foot, 0.6), foot, 0.043, 1, 0.31, 5);
      oval(knee, 0.053, 0.052, 0.052, 4, 4);
      oval(foot, k === 2 ? 0.168 : 0.076, 0.037, k === 2 ? 0.133 : 0.05, 0, 4);
    }
    joint(0);
    if (arachnid) {
      const wrist = head.clone().add(V(0.21, 0.035, 0.31 * s));
      limb(
        head,
        V(head.x - 0.1, head.y + 0.022, 0.38 * s),
        wrist,
        0.084,
        1,
        0.67,
      );
      for (let q of sides)
        limb(
          wrist,
          wrist.clone().add(V(0.15, 0.16 * q, 0)),
          wrist.clone().add(V(0.29, 0.021 * q, 0)),
          0.082,
          4,
        );
    } else if (!heron) {
      if (k === 2 && g === 1) {
        const base = head.clone().add(V(-0.05, 0.1, 0.084 * s));
        const tip = base.clone().add(V(-0.25, 0.41 + z * 0.046, 0.19 * s));
        fin(base, tip, V(0.02, 0.031, s * 0.04), V(0.073, 0.033, 0), 6, 0.007);
        limb(base, base.clone().lerp(tip, 0.51), tip, 0.022, 3);
      } else if (k === 2) {
        limb(
          head,
          head.clone().add(V(0.32, -0.48, s * 0.19)),
          head.clone().add(V(0.59, 0.075, s * 0.27)),
          0.092,
          6,
        );
      } else {
        const horn = (t) =>
          head
            .clone()
            .add(
              V(
                -0.64 * t + 0.09 * Math.sin(t * 5),
                0.11 + 0.62 * t,
                s * (0.07 + 0.38 * t),
              ),
            );
        tube(horn, (t) => 0.052 * (1.06 - t), 6, 15);
        if (k !== 8)
          for (let b = 1; b <= 3 + z; b++) {
            const root = horn(b / (4 + z)),
              tip = root
                .clone()
                .add(V(0.103, 0.148 + 0.081 * Math.sin(b), s * 0.09));
            limb(root, root.clone().add(V(0.014, 0.12, 0)), tip, 0.033, 3);
            oval(tip, 0.043, 0.045, 0.043, 5, 4);
          }
      }
    }
    if (!arachnid)
      for (let j = 0; j < 4 + z; j++) {
        const base = V(0.19 - j * 0.116, h + 0.19, s * 0.071);
        fin(
          base,
          base.clone().add(V(-0.17, sail ? 0.66 : 0.17, s * 0.17)),
          V(0.048, 0.025, s * 0.086),
          V(0.093, 0.012, 0),
          j % 2 ? 2 : 4,
          0.018,
          7,
        );
      }
  }
  if (heron)
    limb(
      head,
      head.clone().add(V(0.48, 0, 0)),
      head.clone().add(V(0.54, -0.11, 0)),
      0.068,
      6,
    );
  joint(2, V(-length * 0.64, h, 0), 0);
  limb(body, V(-length, h + 0.16, 0), V(-length - 0.38, h - 0.12, 0), 0.072, 4);
  joint(0);
}
