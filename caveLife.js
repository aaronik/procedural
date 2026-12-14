import * as T from "three";

// Several curling fans share one mineral root. Each arm carries a row of
// paired feeding fronds and a bulb. Local Y points away from the rock.
function polyp() {
  const v = [],
    tags = [],
    idx = [];
  function vertex(p, t, part, arm) {
    v.push(p.x, p.y, p.z);
    tags.push(t, part, arm);
  }
  function face(n, w) {
    idx.push(n - w - 1, n - w, n, n - w - 1, n, n - 1);
  }
  for (let arm = 0; arm < 9; arm++) {
    const a = arm * 2.39996,
      h = 1 - arm * 0.059;
    const radial = new T.Vector3(Math.sin(a), 0, Math.cos(a));
    const across = new T.Vector3(Math.cos(a), 0, -Math.sin(a));
    const path = (t) =>
      radial
        .clone()
        .multiplyScalar((1.12 - h) * 1.22 * t * t + 0.06 * t)
        .addScaledVector(across, 0.081 * Math.sin(5 * t + a) * t)
        .setY(t * h + 0.058 * Math.sin(3 * t));
    for (let j = 0; j <= 10; j++) {
      const t = j / 10,
        center = path(t),
        r = 0.047 * (1 - 0.79 * t);
      for (let k = 0; k <= 4; k++) {
        const p = center
          .clone()
          .addScaledVector(radial, r * Math.cos(k * 1.571))
          .addScaledVector(across, r * Math.sin(k * 1.571));
        vertex(p, t, 0, arm);
        if (j && k) face(v.length / 3 - 1, 5);
      }
    }
    for (let j = 3; j <= 8; j++)
      for (const sign of [-1, 1]) {
        const t = j / 10,
          root = path(t),
          start = v.length / 3;
        const tip = root
          .clone()
          .addScaledVector(across, 0.086 * sign)
          .addScaledVector(radial, 0.085);
        tip.y += 0.095;
        vertex(root, t, 1, arm);
        vertex(tip, t, 1, arm);
        vertex(path(t + 0.076), t, 1, arm);
        idx.push(start, start + 1, start + 2);
      }
    const bud = path(1);
    for (let j = 0; j <= 5; j++)
      for (let k = 0; k <= 7; k++) {
        const lat = j * 0.6283185,
          lon = k * 0.897598;
        const p = bud
          .clone()
          .add(
            new T.Vector3(
              0.055 * Math.sin(lat) * Math.cos(lon),
              0.103 * Math.cos(lat) + 0.05,
              0.055 * Math.sin(lat) * Math.sin(lon),
            ),
          );
        vertex(p, 1, 2, arm);
        if (j && k) face(v.length / 3 - 1, 8);
      }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  g.setAttribute("feeler", new T.Float32BufferAttribute(tags, 3));
  g.setIndex(idx);
  return g;
}

// Sample actual triangles, not bounding boxes. This keeps each polyp in
// contact with its arch or ceiling, including when viewed from below.
export function colonies(mesh, rocks, origin, region, rand) {
  if (![0, 4, 5, 6, 7].includes(region.kind) || !rocks.length) return;
  const count = region.cave ? 418 : 210;
  const stand = mesh("POLYP", polyp(), count),
    mat = new T.Matrix4();
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3(),
    inward = new T.Vector3();
  const rot = new T.Quaternion(),
    scale = new T.Vector3(),
    up = new T.Vector3(0, 1, 0);
  for (let i = 0; i < count; i++) {
    const rock =
      rocks[i < count * 0.63 ? 0 : Math.floor(rand() * rocks.length)];
    const pos = rock.attributes.position,
      faces = rock.index.array;
    for (let j = 0; j < 55; j++) {
      const index = 3 * Math.floor((rand() * faces.length) / 3);
      a.fromBufferAttribute(pos, faces[index]);
      b.fromBufferAttribute(pos, faces[index + 1]);
      c.fromBufferAttribute(pos, faces[index + 2]);
      a.add(b)
        .add(c)
        .multiplyScalar(1 / 3);
      const lateral = a.x - origin.x;
      const radius = Math.hypot(lateral, a.y - 12);
      if (a.y > 6 && (!region.cave || (radius < 124 && a.y < 111))) break;
    }
    inward
      .set(origin.x - a.x, region.cave ? 29 - a.y : 47 - a.y, rand() * 27 - 13)
      .normalize();
    const size = 2.4 + rand() ** 2 * 11;
    a.addScaledVector(inward, -0.085 * size);
    rot.setFromUnitVectors(up, inward);
    mat.compose(a, rot, scale.setScalar(size));
    mat.elements[15] = rand();
    stand.setMatrixAt(i, mat);
  }
}
