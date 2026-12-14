import * as T from "three";

// Each swarming animal consists of two scalloped forewings and two small
// hindwings. A flight pulse temporarily parts the swarm around the pilot.
function wings() {
  const positions = [],
    indices = [],
    tags = [];
  for (const side of [-1, 1])
    for (const hind of [0, 1]) {
      const base = positions.length / 3;
      for (let i = 0; i <= 6; i++)
        for (let j = 0; j <= 3; j++) {
          const t = i / 6,
            u = j / 3;
          const scallop = Math.sin(t * Math.PI) ** 0.62;
          const x = t * (hind ? 0.63 : 1);
          const width = 0.025 + scallop * (hind ? 0.31 : 0.44);
          positions.push(
            x * side,
            scallop * 0.092,
            (u - 0.5) * width + (hind ? 0.17 + t * 0.41 : -0.037 - t * 0.39),
          );
          tags.push(t, u, hind);
          if (i && j) {
            const n = base + i * 4 + j;
            indices.push(n - 5, n - 4, n, n - 5, n, n - 1);
          }
        }
    }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("pattern", new T.Float32BufferAttribute(tags, 3));
  geometry.setIndex(indices);
  return geometry;
}
export function pollinators(mesh, kind, origin, random) {
  if (kind === 1 || kind === 2) return;
  const swarm = mesh("MOTH", wings(), kind === 3 ? 280 : 660);
  const mat = new T.Matrix4();
  for (let i = 0; i < swarm.count; i++) {
    const family = Math.floor(i / 15),
      angle = family * 2.4;
    const distance = family < 4 ? 62 + family * 32 : 95 + random() * 340;
    const x =
      origin.x +
      (family < 4
        ? (family % 2 ? 1 : -1) * (0.47 * distance)
        : distance * Math.cos(angle));
    const z = origin.z + (family < 4 ? -distance : distance * Math.sin(angle));
    const span = (kind === 3 ? 2.25 : 1.2) * (0.55 + random());
    mat.identity();
    mat.setPosition(x, family < 4 ? origin.y - 14 : 13 + random() * 53, z);
    mat.elements[0] = span;
    mat.elements[1] = random();
    mat.elements[2] = random();
    mat.elements[3] = family;
    swarm.setMatrixAt(i, mat);
  }
}
