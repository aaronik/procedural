import * as T from "three";

// Polygonal plates stacked into stepped shelves. Each layer shares the
// parent footprint but retreats and fractures along a common bedding plane.
function bench(rand, kind) {
  const pos = [],
    idx = [];
  const n = kind === 3 ? 8 : 22,
    layers = kind === 2 ? 6 : 10;
  const edge = Array.from({ length: n }, () => 0.78 + rand() * 0.27);
  const rake = rand() * 0.19 - 0.095;
  for (let j = 0; j < layers; j++) {
    let r = (1 - (0.48 * j) / layers) * (0.83 + rand() * 0.21);
    let retreat = rand() * 0.095;
    const h = j / layers - 0.21;
    for (let k = 0; k < 4; k++)
      for (let i = 0; i < n; i++) {
        let a = (i / n) * Math.PI * 2;
        let b = edge[i] * r * (1 - 0.15 * Math.sin(a * 3.1 + j * 0.13));
        if (k === 0) b *= 0.82;
        if (k === 2) b *= 1.04;
        if (k === 3) b *= 0.77 - retreat;
        let x = b * Math.cos(a),
          z = b * Math.sin(a);
        pos.push(
          x + j * 0.013,
          h +
            [-0.046, 0.014, 0.066, 0.074][k] +
            x * rake +
            z * 0.06 +
            0.009 * rand(),
          z,
        );
        let id = pos.length / 3 - 1,
          next = id + (i === n - 1 ? 1 - n : 1);
        if (j || k) idx.push(id, next, id - n, next, next - n, id - n);
      }
  }
  let top = pos.length / 3;
  pos.push(0.09, 0.79, 0);
  for (let i = 0; i < n; i++)
    idx.push(top - n + i, top - n + ((i + 1) % n), top);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  return geo;
}

function chip(rand) {
  // Chipped planar facets with different weathering on freshly split edges.
  const g = new T.IcosahedronGeometry(1, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const factor = 0.95 + 0.14 * Math.sin(x * 8.3 + z * 11) * Math.cos(y * 3.6);
    p.setXYZ(
      i,
      Math.min(x, 0.74) * factor,
      Math.max(-0.56, Math.min(y - 0.21 * x, 0.68)) * factor,
      z * factor,
    );
  }
  return g;
}
export function outcrops(mesh, kind, origin, height, random) {
  const m = new T.Matrix4(),
    s = new T.Vector3();
  function place(obj, i, x, z, angle, a, b, c) {
    m.makeRotationY(angle);
    m.scale(s.set(a, b, c));
    m.setPosition(x, 0, z);
    obj.setMatrixAt(i, m);
  }
  for (let variant = 0; variant < 3; variant++) {
    const ledges = mesh("BENCH", bench(random, kind), 48);
    for (let i = 0; i < ledges.count; i++) {
      let x,
        z,
        best = Infinity;
      for (let attempt = 0; attempt < (i < 6 ? 26 : 4); attempt++) {
        const dx =
          i < 6
            ? (i % 2 ? 1 : -1) * (118 + random() * 344)
            : (random() - 0.5) * 2900;
        const dz = i < 6 ? -119 - random() * 534 : (random() - 0.5) * 2900;
        const y = height(origin.x + dx, origin.z + dz);
        const score =
          Math.abs(y - 14) +
          Math.abs(height(origin.x + dx + 23, origin.z + dz) - y) * 0.1;
        if (score < best) {
          best = score;
          x = origin.x + dx;
          z = origin.z + dz;
        }
      }
      if (Math.hypot(x - origin.x, z - origin.z) < 128) x += 203;
      const size = 23 + random() ** 2 * 76;
      place(
        ledges,
        i,
        x,
        z,
        random() * Math.PI,
        size,
        13 + random() * 45,
        size * (0.35 + 0.61 * random()),
      );
    }
  }
  // Loose angular debris clusters beneath exposures and along shorelines.
  const fragments = mesh("SCREE", chip(random), 6600);
  for (let i = 0; i < fragments.count; i++) {
    const cluster = Math.floor(i / 12),
      d = i % 12;
    const a = random() * 6.283,
      r = d ** 1.26 * 0.68;
    let x =
      origin.x + (((cluster * 0.61803399) % 1) - 0.5) * 304 + r * Math.cos(a);
    let z =
      origin.z + (((cluster * 0.41421356) % 1) - 0.5) * 304 + r * Math.sin(a);
    let size = (0.16 + random() ** 2 * 2.61) / (1 + d * 0.33);
    place(
      fragments,
      i,
      x,
      z,
      a,
      size,
      size * (0.23 + 0.43 * random()),
      size * (0.52 + random() * 0.6),
    );
  }
}
