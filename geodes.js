import * as T from "three";

// Sheared pentagonal shelves, fractured at the rim. Each island has an
// inverted taper and a crown of smaller suspended shards.
function island(rand) {
  const points = [],
    index = [];
  const radii = [0.008, 0.29, 0.37, 0.66, 0.71, 0.92, 1, 0.83, 0.33, 0.01];
  const heights = [
    -1.33, -0.75, -0.52, -0.29, -0.23, -0.13, 0.1, 0.25, 0.29, 0.33,
  ];
  const n = 15;
  const rim = Array.from({ length: n }, () => 0.65 + rand() * 0.55);
  for (let j = 0; j < radii.length; j++)
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n,
        r = radii[j] * rim[i];
      points.push(
        Math.sin(a) * r + heights[j] * 0.24,
        heights[j] + (rand() - 0.5) * 0.17 * r,
        Math.cos(a) * r * 0.74,
      );
      const k = j * n + i,
        m = j * n + ((i + 1) % n);
      if (j) index.push(k, m, k - n, m, m - n, k - n);
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setIndex(index);
  return g;
}
export function geodes(mesh, origin, height, rand) {
  const flotilla = mesh("GEODE", island(rand), 32 * 8);
  const matrix = new T.Matrix4();
  for (let i = 0; i < 32; i++) {
    const x = origin.x + (i === 0 ? 83 : (rand() - 0.5) * 3560);
    const z = origin.z + (i === 0 ? -384 : (rand() - 0.5) * 3560);
    const radius = i === 0 ? 48 : 17 + rand() * 51;
    const y = Math.max(
      i === 0 ? 156 : 187 + rand() * 264,
      height(x, z) + radius * 2.35,
    );
    for (let j = 0; j < 8; j++) {
      const a = rand() * Math.PI * 2,
        dist = j ? radius * (1 + rand() * 0.95) : 0;
      matrix.makeRotationY(a);
      matrix.setPosition(
        x + Math.cos(a) * dist,
        y + (j ? (rand() - 0.52) * radius * 1.84 : 0),
        z + Math.sin(a) * dist,
      );
      matrix.elements[15] = radius * (j ? 0.046 + rand() * 0.18 : 1);
      flotilla.setMatrixAt(i * 8 + j, matrix);
    }
  }
}
