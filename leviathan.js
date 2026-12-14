import * as T from "three";

// X follows the animal's spine (nose to tail), Y dorsal, Z starboard.
// The same longitudinal coordinate drives every appendage's delayed stroke.
export function leviathanBody() {
  const v = [],
    tags = [],
    idx = [];
  function skin(rows, cols, tissue, fn) {
    const base = v.length / 3;
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j <= cols; j++) {
        const u = i / rows,
          t = j / cols;
        v.push(...fn(u, t));
        tags.push(tissue, u, t);
        if (i && j) {
          const n = base + i * (cols + 1) + j;
          idx.push(n, n - 1, n - cols - 1, n - 1, n - cols - 2, n - cols - 1);
        }
      }
  }
  const width = (x) =>
    0.18 * Math.sin(x * Math.PI) ** 0.37 * Math.exp(-2.38 * x) +
    0.013 * Math.sin(x * Math.PI) ** 0.3;
  skin(96, 48, 0, (x, t) => {
    const a = t * Math.PI * 2,
      r = width(x);
    const keel =
      Math.sin(a) < 0 ? 1 + 0.043 * Math.sin(a * 32) * Math.exp(-x * 1.7) : 1;
    return [
      x,
      r * 0.84 * Math.sin(a) * keel + 0.022 * Math.sin(x * 5),
      r * Math.cos(a),
    ];
  });
  for (let sign of [-1, 1]) {
    // Double-lobed tail, tapering wing fins, secondary ventral control surfaces.
    skin(30, 12, 1, (u, t) => [
      0.85 + 0.24 * u + t * (0.171 - 0.15 * u),
      -0.012 + 0.04 * Math.sin(u * 4) + 0.016 * Math.sin(t * Math.PI),
      sign * u * 0.218,
    ]);
    for (let f = 0; f < 2; f++)
      skin(38, 12, 2, (u, t) => {
        const r = f ? 0.17 : 0.32,
          chord = (f ? 0.11 : 0.216) * (1 - u ** 1.3);
        return [
          0.219 + 0.223 * f + u * (0.23 + 0.06 * f) + chord * t,
          -0.019 - 0.13 * u + 0.066 * u * u + 0.021 * Math.sin(t * Math.PI),
          sign * ((f ? 0.041 : 0.064) + r * u),
        ];
      });
    // Curved head feelers, sensory pearls and two sets of eyes per side.
    for (let k = 0; k < 3; k++)
      skin(36, 6, 3, (u, t) => {
        const r = 0.0058 * (1 - 0.91 * u),
          a = t * Math.PI * 2;
        return [
          0.16 + u * (0.49 + 0.09 * k),
          -0.01 +
            k * 0.018 -
            0.043 * Math.sin(6 * u + k * 0.63) +
            r * Math.cos(a),
          sign *
            (0.092 + 0.095 * u + 0.09 * Math.sin(2.7 * u) + r * Math.sin(a)),
        ];
      });
    for (let x of [0.105, 0.137])
      skin(12, 18, 4, (u, t) => [
        x + 0.012 * Math.sin(u * Math.PI) * Math.cos(6.283 * t),
        0.001 + 0.009 * Math.cos(u * Math.PI),
        sign * (width(x) + 0.009 * Math.sin(u * Math.PI) * Math.sin(t * 6.283)),
      ]);
  }
  for (let j = 0; j < 13; j++)
    skin(12, 4, 5, (u, t) => {
      const x = 0.19 + j * 0.046 + u * 0.072 + t * 0.028;
      return [
        x,
        width(x) * 0.82 +
          0.019 * Math.sin(x * 5) +
          Math.sin(u * Math.PI) * t * (0.084 - j * 0.004),
        0.004 * Math.cos(u * Math.PI),
      ];
    });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  g.setAttribute("organ", new T.Float32BufferAttribute(tags, 3));
  g.setIndex(idx);
  return g;
}
export function migration(mesh, kind, origin, rand) {
  if (![0, 4, 5, 6, 7].includes(kind)) return;
  const pod = mesh("LEVIATHAN", leviathanBody(), 9),
    m = new T.Matrix4();
  for (let i = 0; i < pod.count; i++) {
    const family = Math.floor(i / 3),
      calf = i % 3;
    const size =
      (calf ? 64 + rand() * 39 : kind === 4 ? 226 : 193) *
      (family === 2 ? 1.28 : 1);
    m.identity();
    m.elements[0] = size;
    m.elements[1] = calf * 0.35 + family * 2.5;
    m.elements[2] = rand();
    m.elements[3] = family;
    m.setPosition(
      origin.x + (family ? Math.sin(family * 4) * 723 : 15) - calf * 66,
      origin.y + (family ? 310 : 94) + calf * 34,
      origin.z - (family ? 876 : 352) - calf * 77,
    );
    pod.setMatrixAt(i, m);
  }
  // Share the exact lead animal position between its shader and the follow
  // camera. Query a smoothed ground envelope across its upcoming flight path.
  pod.getMatrixAt(0, m);
  const start = new T.Vector3().setFromMatrixPosition(m),
    seed = m.elements[2];
  const orbit = (t) =>
    new T.Vector3(
      start.x + 268 * Math.sin(t),
      start.y,
      start.z + 226 * (Math.cos(t) - 1),
    );
  return function flightPath(height) {
    const samples = 80;
    const floor = Array.from({ length: samples }, (_, i) => {
      const q = orbit((i * Math.PI * 2) / samples);
      return Math.max(start.y, height(q.x, q.z) + 89);
    });
    const envelope = floor.map((_, i) =>
      Math.max(
        ...floor.map(
          (y, j) =>
            y - 17 * Math.min(Math.abs(i - j), samples - Math.abs(i - j)),
        ),
      ),
    );
    return (time, out) => {
      const phase = time * 0.039,
        index = ((phase / (Math.PI * 2)) % 1) * samples,
        k = Math.floor(index);
      out.copy(orbit(phase));
      out.y =
        T.MathUtils.lerp(envelope[k], envelope[(k + 1) % samples], index - k) +
        14 * Math.sin(phase * 2) +
        12 * Math.sin(time * 0.12 + seed * 4);
      return phase;
    };
  };
}
