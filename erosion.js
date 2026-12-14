import * as T from "three";

// Split every triangle into nine. The edge cache welds adjacent strips and
// the radial closure of an arch, so displaced midpoints cannot open cracks.
export function erode(source, kind, arch = false) {
  const vertices = source.attributes.position,
    faces = source.index.array;
  const positions = Array.from(vertices.array),
    indices = [],
    cache = new Map();
  const p = new T.Vector3(),
    q = new T.Vector3(),
    r = new T.Vector3();
  const edge = (a, b) => {
    const key = a * vertices.count + b;
    if (!cache.has(key)) {
      p.fromBufferAttribute(vertices, a);
      q.fromBufferAttribute(vertices, b);
      p.lerp(q, 1 / 3);
      cache.set(key, positions.length / 3);
      positions.push(p.x, p.y, p.z);
    }
    return cache.get(key);
  };
  for (let i = 0; i < faces.length; i += 3) {
    const a = faces[i],
      b = faces[i + 1],
      c = faces[i + 2];
    const ab = edge(a, b),
      ba = edge(b, a),
      bc = edge(b, c),
      cb = edge(c, b),
      ca = edge(c, a),
      ac = edge(a, c);
    p.fromBufferAttribute(vertices, a);
    q.fromBufferAttribute(vertices, b);
    r.fromBufferAttribute(vertices, c);
    p.add(q)
      .add(r)
      .multiplyScalar(1 / 3);
    const center = positions.length / 3;
    positions.push(p.x, p.y, p.z);
    indices.push(
      a,
      ab,
      ac,
      ab,
      center,
      ac,
      ab,
      ba,
      center,
      ba,
      bc,
      center,
      ba,
      b,
      bc,
      ac,
      center,
      ca,
      center,
      cb,
      ca,
      center,
      bc,
      cb,
      ca,
      cb,
      c,
    );
  }
  const g = new T.BufferGeometry();
  const pos = new T.Float32BufferAttribute(positions, 3);
  g.setAttribute("position", pos);
  g.setIndex(indices);
  g.computeVertexNormals();
  // Layers of resistant stone alternate with weaker seams. Use local space
  // only: no clock, camera, or new random draws change existing landmarks.
  const hardness = [0.9, 1, 0.42, 0.51, 1.24, 0.48, 0.82, 0.69, 0.51][kind];
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    q.fromBufferAttribute(g.attributes.normal, i);
    const x = p.x,
      y = p.y,
      z = p.z;
    const bed = arch
      ? y * 0.62 + x * 0.041 + 0.32 * Math.sin(z * 0.23)
      : y * 96 + x * 0.84 + z * 0.35;
    const grain =
      Math.sin(x * 3.9 + y * 8.2 + z * 4.7) * Math.cos(y * 6.33 - z * 4.2);
    const chips =
      Math.sin(x * 38 + y * 113 + z * 29) * Math.cos(z * 57 - x * 17);
    const seam = Math.pow(0.5 + 0.5 * Math.sin(bed), 5);
    const delta =
      hardness *
      (0.34 * grain + 0.18 * chips + 0.21 * Math.sin(bed * 0.38) - seam * 0.65);
    if (arch) p.addScaledVector(q, delta * 1.13);
    else {
      const f = 1 + delta * 0.061;
      p.x *= f;
      p.z *= f;
      p.y += delta * 0.0024;
    }
    pos.setXYZ(i, p.x, p.y, p.z);
  }
  g.deleteAttribute("normal");
  source.dispose();
  return g;
}
