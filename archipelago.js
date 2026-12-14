import * as T from "three";

// One shared datum per habitat. Rock, vegetation, vines, and falling water
// all inherit it so no attachment drifts away from a moving island.
function habitat(random) {
  const vertices = [],
    faces = [],
    life = [];
  function surface(n, m, part, fn) {
    const first = vertices.length / 3;
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= m; j++) {
        let t = i / n,
          u = j / m;
        vertices.push(...fn(t, u));
        life.push(part, t, u);
        if (i && j) {
          let q = first + i * (m + 1) + j;
          faces.push(q, q - 1, q - m - 1, q - 1, q - m - 2, q - m - 1);
        }
      }
  }
  const rim = (a) =>
    0.92 +
    0.076 * Math.sin(5 * a) +
    0.089 * Math.cos(8 * a) +
    0.046 * Math.sin(21 * a) +
    0.023 * Math.cos(a * 43);
  const crown = (r, a) =>
    0.15 +
    0.084 * (1 - r * r) +
    0.041 * r * Math.cos(a * 7) +
    0.024 * r * Math.sin(19 * a);
  const radial = (r, y, a) => [r * Math.cos(a), y, r * Math.sin(a)];
  surface(32, 96, 0, (t, u) => {
    const a = u * 6.2831853;
    const slope =
      Math.pow(t, 0.75) *
      (0.91 + 0.13 * Math.sin(t * 21) + 0.034 * Math.sin(t * 73));
    const radius = rim(a) * (slope * (1 - t ** 8) + t ** 8);
    return radial(
      radius,
      crown(rim(a), a) -
        1.12 * (1 - t) +
        0.042 * Math.sin(12 * a) * Math.sin(t * 31) * (1 - t),
      a,
    );
  });
  surface(17, 96, 1, (t, u) => {
    const a = u * 6.2831853,
      r = t * rim(a);
    return radial(r, crown(r, a), a);
  });
  for (let j = 0; j < 53; j++) {
    const angle = random() * Math.PI * 2,
      r = Math.sqrt(random()) * 0.79;
    const [x, y, z] = radial(r, crown(r, angle) - 0.024, angle);
    const h = 0.087 + 0.32 * random() ** 2;
    surface(4, 5, 2, (t, u) => [
      x + h * (0.048 * Math.cos(6.283 * u) + 0.092 * t * t),
      y + h * t,
      z + h * 0.05 * Math.sin(6.283 * u),
    ]);
    for (let k = 0; k < 4; k++)
      surface(5, 9, 3, (t, u) => {
        const a = u * Math.PI * 2,
          w = h * (0.33 - k * 0.044) * Math.sin(t * Math.PI) ** 0.53;
        return [
          x + h * 0.09 + w * Math.cos(a),
          y + h * (0.54 + 0.13 * k + 0.21 * t) + w * 0.18 * Math.sin(5 * a),
          z + w * Math.sin(a),
        ];
      });
  }
  for (let k = 0; k < 69; k++) {
    const a = k * 2.4,
      len = 0.28 + random() ** 2 * 1.18,
      r = 0.68 * rim(a);
    surface(16, 3, 4, (t, u) => {
      let w = (0.019 - 0.013 * t) * Math.cos(6.283 * u);
      return radial(
        r + w + 0.036 * Math.sin(7 * t + a),
        -0.08 - t * len + 0.011 * Math.sin(6.283 * u),
        a + 0.12 * t * Math.sin(t * 4 + a),
      );
    });
  }
  for (let a0 of [1.53, 1.72, 4.31])
    surface(36, 18, 5, (t, u) => {
      const a = a0 + (u - 0.5) * 0.146;
      const r =
        rim(a) +
        0.018 +
        0.32 * (1 - Math.exp(-5 * t)) +
        0.04 * Math.sin(29 * u);
      return radial(r, crown(rim(a), a) + 0.005 - 2.7 * t ** 1.7, a);
    });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute("living", new T.Float32BufferAttribute(life, 3));
  g.setIndex(faces);
  return g;
}
export function archipelago(mesh, kind, origin, height, random) {
  if (kind !== 6 && kind !== 4 && kind !== 5) return;
  const islands = mesh("ISLAND", habitat(random), kind === 6 ? 24 : 6);
  const mat = new T.Matrix4();
  for (let i = 0; i < islands.count; i++) {
    const heroic = kind === 6 && i < 3;
    const size = heroic ? [94, 67, 103][i] : 38 + random() ** 2 * 108;
    const dist = heroic ? [345, 453, 760][i] : 700 + random() * 1550;
    const a = heroic ? [-0.45, 0.53, 0.14][i] : i * 2.4;
    const x = origin.x + dist * Math.sin(a),
      z = origin.z - dist * Math.cos(a);
    const y = Math.max(
      height(x, z) + 1.37 * size,
      heroic ? [152, 206, 329][i] : 243 + random() * 490,
    );
    mat.makeRotationY(heroic ? 0.03 : a);
    mat.setPosition(x, y, z);
    mat.elements[15] = size;
    islands.setMatrixAt(i, mat);
  }
}
