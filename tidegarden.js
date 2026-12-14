import * as T from "three";

// Reuse a single rosette in dense colonies over the shallow shelf. Petal
// coordinates allow the flower to open without stretching the stem or root.
function rosette() {
  const pos = [],
    petals = [],
    idx = [];
  for (let j = 0; j < 30; j++) {
    const angle = j * 2.39996,
      outer = j < 14,
      inner = j > 24;
    const length = inner ? 0.34 : outer ? 0.99 : 0.71;
    const width = inner ? 0.024 : outer ? 0.28 : 0.22;
    const offset = pos.length / 3;
    for (let i = 0; i <= 8; i++)
      for (let k = 0; k <= 4; k++) {
        const t = i / 8,
          s = k * 0.5 - 1;
        const d = length * (0.024 + t * (inner ? 0.17 : outer ? 1 : 0.73));
        const w = width * s * Math.sin(Math.PI * t) ** 0.82;
        const a = angle + 0.31 * t;
        const y = inner
          ? t * 0.84
          : outer
            ? 0.11 * t + 0.048 * s * s * t + 0.051 * Math.sin(4 * t)
            : 0.32 * t + 0.24 * t * t + 0.043 * s * s * t;
        pos.push(
          Math.sin(a) * d + Math.cos(a) * w,
          y,
          Math.cos(a) * d - Math.sin(a) * w,
        );
        petals.push(s, t, inner ? 2 : outer ? 0 : 1);
        if (i && k) {
          const n = offset + i * 5 + k;
          idx.push(n - 6, n - 1, n, n - 6, n, n - 5);
        }
      }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("corolla", new T.Float32BufferAttribute(petals, 3));
  g.setIndex(idx);
  return g;
}
export function tidegarden(mesh, kind, origin, height, rand) {
  if (![0, 4, 5, 6, 7].includes(kind)) return;
  const flowers = mesh("ROSETTE", rosette(), 315);
  const mat = new T.Matrix4();
  for (let j = 0; j < 45; j++) {
    let x = 0,
      z = 0,
      best = Infinity;
    for (let i = 0; i < 28; i++) {
      const px =
        origin.x +
        (j < 5 ? (j % 2 ? 1 : -1) * (41 + rand() * 77) : (rand() - 0.5) * 1150);
      const pz =
        origin.z + (j < 5 ? -89 - rand() * 170 : (rand() - 0.5) * 1150);
      const score = Math.abs(height(px, pz) + 14);
      if (score < best) {
        x = px;
        z = pz;
        best = score;
      }
    }
    for (let k = 0; k < 7; k++) {
      const a = k * 2.39996 + j,
        r = k ? 10 + rand() * 17 : 0;
      const size =
        (k ? 1.2 + rand() * 3.3 : 5.5 + rand() * 3.5) * (kind === 0 ? 1.18 : 1);
      mat.makeRotationY(a);
      mat.setPosition(x + Math.cos(a) * r, size, z + Math.sin(a) * r);
      mat.elements[15] = rand();
      flowers.setMatrixAt(j * 7 + k, mat);
    }
  }
}
