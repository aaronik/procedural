import * as T from "three";

// Generate leaf ribbons in a local canopy. Per-vertex tint stores branch
// occlusion and leaf age, used by both the direct and reflected passes.
function plant(kind, form, rand) {
  const pos = [],
    colors = [],
    idx = [];
  const vert = (x, y, z, r, g, b) => {
    pos.push(x, y, z);
    colors.push(r, g, b);
  };
  const tree = form === "tree",
    fern = form === "fern";
  const palm = tree && kind === 4,
    pine = tree && kind === 0;
  const count = tree ? (pine ? 45 : 32) : fern ? 17 : 12;
  if (tree) {
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 7; i++) {
        let a = (i * 2 * Math.PI) / 7,
          r = j ? 0.009 : 0.034;
        vert(Math.sin(a) * r, j * 0.96, Math.cos(a) * r, 0.29, 0.18, 0.11);
        let k = (i + 1) % 7;
        if (j) idx.push(i, k, k + 7, i, k + 7, i + 7);
      }
  }
  for (let i = 0; i < count; i++) {
    const t = i / count,
      az = i * 2.39996 + rand() * 0.6;
    const u = Math.cos(az),
      v = Math.sin(az);
    let start = tree ? 0.22 + t * 0.76 : 0;
    let length = 0.14 + rand() * 0.42;
    let rise = 1.1 - length * 0.68,
      drop = 0.2;
    let breadth = fern ? 0.065 : 0.035;
    if (tree) {
      if (pine) {
        length = (1 - t) * (0.14 + rand() * 0.14) + 0.035;
        rise = 0.13;
        drop = 0.16 * (1 - t);
        breadth = length * 0.39;
      } else {
        start = 0.65 + 0.27 * t;
        length = (0.16 + rand() * 0.36) * (palm ? 1 : 0.7);
        rise = 0.26 + 0.19 * t;
        drop = 0.65 * (1 - t) + 0.11;
        breadth = 0.061;
      }
    } else if (kind === 1 || kind === 5) {
      breadth = 0.08;
      drop = 0.09;
      rise *= 0.76;
    }
    const base = pos.length / 3,
      lit = 0.52 + 0.37 * t + 0.29 * rand();
    const steps = tree ? 6 : 4;
    for (let j = 0; j <= steps; j++) {
      const p = j / steps,
        r = length * p;
      const width =
        breadth *
        (0.08 + Math.sin(p * Math.PI) ** 0.72) *
        (fern || pine ? (j % 2 ? 0.68 : 1.18) : 1);
      for (let side = -1; side <= 1; side++) {
        const value = lit * (0.62 + 0.42 * p) * (side === 0 ? 1 : 0.83);
        vert(
          u * r - v * side * width,
          start + rise * p - drop * p * p + (side === 0 ? width * 0.63 : 0),
          v * r + u * side * width,
          value * (0.8 + 0.38 * p),
          value,
          value * 0.67,
        );
        if (j && side < 1) {
          let n = base + j * 3 + side + 1;
          idx.push(n, n + 1, n - 3, n + 1, n - 2, n - 3);
        }
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("pigment", new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(idx);
  return geo;
}
// Branches bear paired leaves, with lighter new growth at each tip.
function shrub(rand) {
  const pos = [],
    pigment = [],
    idx = [];
  function quad(a, b, c, d, shade) {
    const n = pos.length / 3;
    for (const v of [a, b, c, d]) {
      pos.push(...v.toArray());
      pigment.push(shade * 0.94, shade, shade * 0.61);
    }
    idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4,
      r = 0.23 + rand() * 0.63;
    const tip = new T.Vector3(Math.sin(a) * r, 1.23 - r * 0.6, Math.cos(a) * r);
    const lateral = new T.Vector3(Math.cos(a), 0, -Math.sin(a));
    quad(
      lateral.clone().multiplyScalar(-0.018),
      lateral.clone().multiplyScalar(0.018),
      tip.clone().addScaledVector(lateral, 0.007),
      tip,
      0.36,
    );
    for (let j = 0; j < 8; j++) {
      const t = 0.29 + 0.1 * j,
        sign = j % 2 ? 1 : -1;
      const root = tip.clone().multiplyScalar(t);
      const end = root
        .clone()
        .addScaledVector(lateral, sign * (0.18 + rand() * 0.16));
      end.y += 0.2;
      const mid = root.clone().lerp(end, 0.5);
      mid.y += 0.06;
      const side = new T.Vector3(Math.sin(a) * 0.09, 0.025, Math.cos(a) * 0.09);
      quad(
        root,
        mid.clone().add(side),
        end,
        mid.clone().sub(side),
        0.5 + t * 0.54 + rand() * 0.25,
      );
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("pigment", new T.Float32BufferAttribute(pigment, 3));
  g.setIndex(idx);
  return g;
}
export function ecology(mesh, climate, rand) {
  const { kind, gravity, zone } = climate;
  if (kind === 2 || kind === 3 || kind >= 7) return;
  const factor = gravity ** -0.68;
  const forms = [
    ["fern", 1550, 206, kind === 1 ? 2.8 : 4.2],
    ["grass", 3000, 124, 1.44],
  ];
  if (kind !== 1)
    forms.push(["tree", 900, 434, [19, 0, 0, 0, 37, 12, 26][kind]]);
  forms.push(["shrub", 810, 160, kind === 4 ? 3.7 : 2.35]);
  for (let [form, count, span, size] of forms) {
    if (kind === 1 || kind === 5) count = Math.round(count * 0.54);
    const obj = mesh(
      "PLANT",
      form === "shrub" ? shrub(rand) : plant(kind, form, rand),
      count,
    );
    const matrix = new T.Matrix4();
    for (let i = 0; i < count; i++) {
      const scale =
        size * (0.32 + rand() ** 1.8 * 1.32) * factor * (1 + 0.09 * zone);
      matrix.makeRotationY(rand() * 6.283);
      matrix.setPosition(rand() * span, scale, rand() * span);
      matrix.elements[15] = span;
      obj.setMatrixAt(i, matrix);
    }
  }
}
