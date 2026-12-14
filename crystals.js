import * as T from "three";

// Quartz fans grow from narrow faults. A slanted terminal pyramid and two
// shoulder bevels catch the sky, with independent rotations for every shard.
export function crystals(mesh, region, origin, height, random) {
  const v = [],
    idx = [];
  for (const [r, y] of [
    [0.76, -0.19],
    [1, 0.08],
    [0.94, 0.68],
    [0.9, 0.76],
    [0.56, 0.87],
    [0, 1],
  ]) {
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const i = v.length / 3,
        next = i - k + ((k + 1) % 6);
      v.push(r * Math.cos(a), y + Math.cos(a) * 0.068 * r, r * Math.sin(a));
      if (i >= 6) idx.push(i, next, i - 6, next, next - 6, i - 6);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  g.setIndex(idx);
  const count = region.cave ? 84 : 152,
    fan = mesh("QUARTZ", g, count * 13);
  const rotation = new T.Quaternion(),
    mat = new T.Matrix4(),
    place = new T.Vector3(),
    scale = new T.Vector3();
  for (let i = 0; i < count; i++) {
    let x, z, y;
    const sign = i % 2 ? 1 : -1;
    if (region.cave) {
      x = origin.x + sign * (43 + random() * 29);
      z = origin.z - 54 - i * 12.15;
      y = Math.max(-3, height(x, z));
    } else {
      x = origin.x + (random() - 0.5) * 1390;
      z = origin.z + (random() - 0.5) * 1390;
      let best = Infinity;
      for (let trial = 0; trial < 18; trial++) {
        const dx =
          i < 8 ? sign * (62 + random() * 169) : (random() - 0.5) * 1390;
        const dz = i < 8 ? -85 - random() * 230 : (random() - 0.5) * 1390;
        const h = height(origin.x + dx, origin.z + dz);
        const score = Math.abs(h - 37) + Math.max(0, 5 - h) * 4;
        if (score < best) {
          x = origin.x + dx;
          z = origin.z + dz;
          y = h;
          best = score;
        }
      }
    }
    const large = region.kind === 2 || region.kind === 5;
    const length = (large ? 1 : 0.62) * (6 + random() ** 2 * 34),
      hue = random();
    for (let j = 0; j < 13; j++) {
      const a = j * 2.399 + i * 1.3;
      const radius = length * 0.062 * Math.sqrt(j),
        h = length * (j === 0 ? 1 : 0.21 + 0.71 * random());
      const tilt = j === 0 ? 0.16 : 0.21 + random() * 0.64;
      rotation.setFromUnitVectors(
        T.Object3D.DEFAULT_UP,
        new T.Vector3(Math.sin(a) * tilt, 1, Math.cos(a) * tilt).normalize(),
      );
      place.set(
        x + Math.sin(a) * radius,
        y - 0.048 * length,
        z + Math.cos(a) * radius,
      );
      mat.compose(place, rotation, scale.set(h * 0.14, h, h * 0.125));
      mat.elements[15] = hue;
      fan.setMatrixAt(i * 13 + j, mat);
    }
  }
}
