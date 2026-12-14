import * as T from "three";

// Lathed, fluted caps with a separate underside. The meridian moves outwards
// from the stalk, folds at the rim and curves back over the crown.
function lantern(kind) {
  const verts = [],
    tags = [],
    indices = [];
  function grow(origin, scale, lean, phase) {
    const count = 40;
    let first = verts.length / 3;
    const cap =
      kind === 4
        ? [
            [0.0, 0.08, 0],
            [0.1, 0.046, 0],
            [0.55, 0.032, 0],
            [0.75, 0.055, 0.1],
            [0.78, 0.09, 0.45],
            [0.85, 0.31, 0.76],
            [0.81, 0.49, 1],
            [0.86, 0.47, 0.83],
            [0.91, 0.34, 0.53],
            [0.98, 0.19, 0.43],
            [1.02, 0.0, 0.64],
          ]
        : [
            [0, 0.09, 0],
            [0.25, 0.037, 0],
            [0.54, 0.032, 0],
            [0.64, 0.105, 0.16],
            [0.71, 0.34, 0.55],
            [0.95, 0.42, 1],
            [0.99, 0.43, 1],
            [0.96, 0.39, 0.78],
            [0.78, 0.27, 0.7],
            [0.77, 0.06, 0.95],
            [1.12, 0.04, 0.95],
            [1.16, 0, 1],
          ];
    cap.forEach(([h, r, emission], j) => {
      for (let i = 0; i <= count; i++) {
        const a = (i * 2 * Math.PI) / count,
          lobes = Math.sin(a * (kind === 4 ? 7 : 5) + h * 2.4 + phase);
        const depth = kind === 4 ? 0.058 : 0.19;
        const width = r * (1 + depth * lobes + 0.036 * Math.cos(19 * a));
        const height =
          h + width * (0.12 * lobes + 0.06 * Math.sin(3 * a + phase));
        verts.push(
          origin[0] + scale * (Math.cos(a) * width + h * h * lean),
          scale * height,
          origin[1] + scale * (Math.sin(a) * width + 0.04 * Math.sin(5 * h)),
        );
        tags.push(i / count, emission, j / cap.length);
        if (j && i) {
          const q = first + j * (count + 1) + i;
          indices.push(
            q - 1,
            q - count - 2,
            q,
            q - count - 2,
            q - count - 1,
            q,
          );
        }
      }
    });
  }
  grow([0, 0], 1, 0.13, 1);
  grow([-0.14, 0.06], 0.64, -0.34, 3);
  grow([0.085, -0.13], 0.47, 0.46, 2);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  g.setAttribute("petal", new T.Float32BufferAttribute(tags, 3));
  g.setIndex(indices);
  return g;
}
export function groves(mesh, kind, origin, height, random) {
  if (kind !== 4 && kind !== 5) return;
  const stand = mesh("LANTERN", lantern(kind), 288);
  const matrix = new T.Matrix4();
  for (let i = 0; i < stand.count; i++) {
    let x = origin.x + (random() - 0.5) * 1180,
      z = origin.z + (random() - 0.5) * 1180;
    if (i < 27) {
      // Plant prominent clusters beside the arrival path on gentle, dry banks.
      let best = Infinity;
      for (let n = 0; n < 36; n++) {
        const u = origin.x + (i % 2 ? 1 : -1) * (42 + random() * 197),
          v = origin.z - 72 - random() * 240;
        const y = height(u, v),
          grade =
            Math.abs(y - height(u + 5, v)) + Math.abs(y - height(u, v + 5));
        const score = Math.abs(y - 37) + grade + Math.max(0, 8 - y) * 10;
        if (score < best) {
          best = score;
          x = u;
          z = v;
        }
      }
    }
    const size = (i < 12 ? 24 : 4) + random() ** 2 * (kind === 4 ? 44 : 29);
    matrix.makeRotationY(random() * Math.PI * 2);
    matrix.setPosition(x, size, z);
    matrix.elements[15] = random();
    stand.setMatrixAt(i, matrix);
  }
}
