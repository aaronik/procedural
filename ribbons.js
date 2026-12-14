import * as T from "three";

// Model in cross-section space: X and Y are offsets from a centreline;
// Z is the lag along the path. All fins use the same moving frame as the body.
function swimmer() {
  const vertices = [],
    marks = [],
    indices = [];
  function patch(n, m, type, fn) {
    let offset = vertices.length / 3;
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= m; j++) {
        let u = i / n,
          v = j / m;
        vertices.push(...fn(u, v));
        marks.push(type, u, v);
        if (i && j) {
          const k = offset + i * (m + 1) + j;
          indices.push(k, k - 1, k - m - 1, k - 1, k - m - 2, k - m - 1);
        }
      }
  }
  const girth = (t) => Math.sin(Math.PI * t) ** 0.46 * Math.exp(-2.87 * t);
  patch(60, 12, 0, (t, a) => [
    0.142 * girth(t) * Math.sin(a * 6.283),
    0.13 * girth(t) * Math.cos(a * 6.283),
    t,
  ]);
  for (const sign of [-1, 1]) {
    // Fine rippled fins and a trailing tail pennant.
    patch(52, 6, 1, (u, v) => {
      const t = 0.085 + u * 0.76;
      const width =
        0.12 * girth(t) +
        v *
          (0.026 + 0.16 * Math.sin(Math.PI * u) ** 0.72) *
          (0.83 + 0.17 * Math.cos(74 * u));
      return [
        sign * width,
        0.046 * Math.sin(u * 29) * v + 0.03 * v * v,
        t + v * 0.11,
      ];
    });
    patch(13, 3, 2, (u, v) => [
      sign * (0.02 * Math.sin(Math.PI * u) + u * 0.06),
      v * 0.061 * Math.sin(u * Math.PI),
      0.84 + u * 0.37,
    ]);
    patch(14, 8, 3, (u, v) => [
      sign * (0.055 + 0.011 * Math.cos(u * 6.283) * Math.sin(v * Math.PI)),
      0.019 + 0.012 * Math.sin(u * 6.283) * Math.sin(v * Math.PI),
      0.098 + 0.013 * Math.cos(v * Math.PI),
    ]);
  }
  patch(42, 3, 4, (t, v) => [
    0,
    0.127 * girth(t) + v * 0.044 * Math.sin(Math.PI * t),
    t + v * 0.044,
  ]);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  g.setAttribute("marking", new T.Float32BufferAttribute(marks, 3));
  g.setIndex(indices);
  return g;
}
export function ribbons(mesh, region, origin, random) {
  if (![0, 4, 5, 6, 7].includes(region.kind)) return;
  const group = mesh("RIBBON", swimmer(), region.cave ? 52 : 24);
  const m = new T.Matrix4();
  for (let i = 0; i < group.count; i++) {
    const pod = Math.floor(i / 4),
      index = i % 4;
    const length = index ? 8 + random() * 9 : 19 + random() * 15;
    const x = region.cave ? 0 : Math.sin(pod * 3.36) * 160;
    const z = region.cave ? 99 + pod * 78 : 113 + pod * 117;
    const y = region.cave ? 29 + random() * 27 : 21 + random() * 36;
    m.identity();
    m.setPosition(origin.x + x, y, origin.z - z);
    m.elements[0] = length;
    m.elements[1] = index * 0.36 + pod * 2.64;
    m.elements[2] = random();
    m.elements[3] = index;
    group.setMatrixAt(i, m);
  }
}
