import * as T from "three";

// Ribbon meshes for a tapered central body, paired fins and two streamers.
// The third texture coordinate identifies the streamers for independent motion.
function sailRay() {
  const verts = [],
    coords = [],
    index = [];
  function ribbon(n, m, fn) {
    const start = verts.length / 3;
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const [x, y, z, u, v, tail] = fn(i / n, j / m);
        verts.push(x, y, z);
        coords.push(u, v, tail);
        if (i && j) {
          const q = start + j * (n + 1) + i;
          index.push(q, q - 1, q - n - 1, q - 1, q - n - 2, q - n - 1);
        }
      }
  }
  ribbon(16, 30, (u, v) => {
    const a = u * Math.PI * 2,
      r = Math.sin(v * Math.PI) ** 0.68 * (1.2 - 0.74 * v);
    return [
      0.245 * r * Math.sin(a),
      0.146 * r * Math.cos(a),
      v * 1.32 - 0.62,
      0,
      v,
      0,
    ];
  });
  for (const sign of [-1, 1]) {
    ribbon(30, 12, (u, v) => {
      const z =
        -0.49 + 0.81 * u + (0.98 + 0.3 * Math.sin(4 * u)) * (1 - u ** 1.43) * v;
      const y =
        0.08 * Math.sin(v * Math.PI) * Math.cos(u) + 0.12 * Math.sin(u * 4.1);
      return [sign * (u * 1.34 + 0.045), y, z, u, v, 0];
    });
    ribbon(3, 40, (u, v) => [
      sign * (0.07 + 0.21 * v) + (0.079 - 0.073 * v) * (u - 0.5),
      0.015 * Math.sin(u * Math.PI),
      0.35 + 1.52 * v,
      u,
      v,
      1,
    ]);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  geometry.setAttribute("anatomy", new T.Float32BufferAttribute(coords, 3));
  geometry.setIndex(index);
  return geometry;
}

export function wildlife(mesh, kind, origin, random) {
  if (kind !== 0 && kind !== 4) return;
  const flock = mesh("RAY", sailRay(), 48);
  const matrix = new T.Matrix4();
  for (let i = 0; i < flock.count; i++) {
    const pod = Math.floor(i / 6),
      sibling = i % 6;
    const radius = pod === 0 ? 69 : 89 + pod * 16;
    const angle = pod * 2.4;
    const x =
      origin.x + (pod === 0 ? 127 : Math.sin(angle) * (300 + pod * 122));
    const z =
      origin.z - (pod === 0 ? 268 : Math.cos(angle) * (300 + pod * 102));
    const speed = 0.092 + Math.sin(pod * 51) * 0.023;
    const size =
      (kind === 0 ? 1 : 0.64) *
      (sibling ? 6 + random() * 6 : 19 + random() * 5);
    // Independent motion parameters packed in an instance matrix.
    matrix.identity();
    matrix.setPosition(x, origin.y + (pod === 0 ? 44 : 160) + random() * 34, z);
    matrix.elements[0] = radius + sibling * 5;
    matrix.elements[1] = speed;
    matrix.elements[2] = sibling * 0.44 + angle;
    matrix.elements[3] = size;
    flock.setMatrixAt(i, matrix);
  }
}
