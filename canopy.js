import * as T from "three";
// A small parametric tree generator. Radius is relative to tree height; each
// stem is swept in a parallel-transport frame so curved limbs don't twist.
function cathedralTree(rand, ice) {
  const points = [],
    surface = [],
    indices = [];
  const V = (...v) => new T.Vector3(...v);
  const radial = (angle, r, y) =>
    V(Math.sin(angle) * r, y, Math.cos(angle) * r);
  function vertex(point, type, t, u) {
    points.push(point.x, point.y, point.z);
    surface.push(type, t, u);
  }
  function join(n, stride) {
    indices.push(n - 1, n - 1 - stride, n, n, n - 1 - stride, n - stride);
  }
  function branch(type, n, sides, path, width) {
    let right = V(1, 0, 0);
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        center = path(t),
        tangent = path(t + 0.001)
          .sub(path(t - 0.001))
          .normalize();
      right.addScaledVector(tangent, -right.dot(tangent)).normalize();
      const front = tangent.clone().cross(right),
        r = width(t);
      for (let k = 0; k <= sides; k++) {
        const u = k / sides,
          a = u * 6.283185;
        vertex(
          center
            .clone()
            .addScaledVector(right, r * Math.cos(a))
            .addScaledVector(front, r * Math.sin(a)),
          type,
          t,
          u,
        );
        if (k && i) join(points.length / 3 - 1, sides + 1);
      }
    }
  }
  function trunk(t) {
    return V(0.084 * Math.sin(7 * t) * t, t, 0.091 * Math.sin(4 * t) * t);
  }
  branch(
    0,
    20,
    10,
    trunk,
    (t) => 0.012 + 0.061 * (1 - t) ** 2 + 0.06 * Math.exp(-18 * t),
  );
  for (let j = 0; j < 8; j++) {
    const a = 2.4 * j,
      d = 0.15 + rand() * 0.16;
    branch(
      0,
      7,
      5,
      (t) => radial(a + 0.46 * t, d * t, 0.27 - 0.47 * t * t),
      (t) => 0.051 - 0.044 * t,
    );
  }
  for (let j = 0; j < 11; j++) {
    const a = j * 2.4,
      b = 0.4 + j * 0.049,
      h = 0.14 + rand() * 0.11,
      r = 0.22 + 0.24 * rand() - (0.12 * j) / 11;
    function arm(t) {
      return trunk(b).add(
        radial(a + 0.28 * t, r * t, h * t + 0.047 * Math.sin(5 * t)),
      );
    }
    branch(1, 12, 6, arm, (t) => 0.025 * (1 - t) + 0.004);
    for (let k = 0; k < 12; k++) {
      const direction = a + k * 2.4,
        leafLength = 0.068 + rand() * 0.118;
      for (let i = 0; i <= 6; i++)
        for (let c = 0; c <= 2; c++) {
          const t = i / 6,
            u = c - 1;
          const y =
            leafLength *
            (t * 0.94 -
              t * t * (0.42 + k * 0.053) +
              0.073 * Math.sin(t * 3) * (1 - Math.abs(u)));
          const p = arm(1)
            .add(radial(direction, leafLength * t, y))
            .add(
              radial(
                direction + Math.PI * 0.5,
                u * 0.034 * Math.sin(t * Math.PI),
                0,
              ),
            );
          vertex(p, 2, t, c * 0.5);
          if (i && c) join(points.length / 3 - 1, 3);
        }
    }
    for (let strand = 0; strand < 5; strand++) {
      const start = arm(0.7 + 0.3 * rand()),
        length = (ice ? 0.19 : 0.39) * (0.32 + 0.68 * rand());
      const offset = rand() * 6.283;
      branch(
        3,
        13,
        3,
        (t) =>
          start.clone().add(radial(offset + 3.5 * t, 0.016 * t, -t * length)),
        (t) => 0.0023 * (1 - t * 0.54),
      );
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setAttribute("growth", new T.Float32BufferAttribute(surface, 3));
  g.setIndex(indices);
  return g;
}
export function canopy(mesh, kind, origin, height, rand) {
  if (kind !== 4 && kind !== 5 && kind !== 6) return;
  const matrix = new T.Matrix4();
  for (let variant = 0; variant < 2; variant++) {
    const trees = mesh(
      "GREAT_TREE",
      cathedralTree(rand, kind === 5),
      kind === 4 ? 25 : 12,
    );
    for (let i = 0; i < trees.count; i++) {
      let x,
        z,
        best = Infinity;
      for (let k = 0; k < 32; k++) {
        const direction = variant ? 1 : -1;
        const px =
            origin.x + direction * (i < 2 ? 118 + rand() * 93 : rand() * 880),
          pz = origin.z + (i < 2 ? -221 - rand() * 210 : (rand() - 0.5) * 1740);
        if (Math.hypot(px - origin.x, pz - origin.z) < 132) continue;
        const y = height(px, pz),
          score = Math.abs(y - 32) + Math.abs(height(px + 9, pz + 8) - y) * 0.6;
        if (score < best) {
          best = score;
          x = px;
          z = pz;
        }
      }
      if (!Number.isFinite(best)) {
        x = origin.x + 440;
        z = origin.z - 500;
      }
      const size = (i === 0 ? 151 : 66 + rand() * 83) * (kind === 5 ? 0.65 : 1);
      matrix.makeRotationY(rand() * Math.PI * 2);
      matrix.setPosition(x, size, z);
      matrix.elements[15] = rand();
      trees.setMatrixAt(i, matrix);
    }
  }
}
