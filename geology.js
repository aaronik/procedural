import { names } from "./caverns.js";
import { erode } from "./erosion.js";
import * as T from "three";

// Region names correspond to landforms rather than just a change in palette.
const regions = [
  ["Sea gates", "Karst islands", "Needle coast"],
  ["Sandstone bridges", "Hoodoo basin", "Painted mesas"],
  ["Crystal fjords", "Glacial vaults", "Blue ice shelves"],
  ["Basalt caldera", "Lava bridges", "Cinder fields"],
  ["Cloud forest", "Canopy bridges", "Emerald pillars"],
  ["Amethyst spires", "Wind tunnels", "Lichen terraces"],
  ["Hanging gardens", "Tempest shelf", "Cloud atolls"],
  ["Lucent reef", "Whalefall trench", "Anemone bay"],
  ["Mirror basin", "Ochre badlands", "Gypsum dunes"],
];
export function climate(w, site) {
  const i = w.kind,
    zone = site % 4;
  const wind =
    [0.82, 0.46, 0.59, 0.34, 0.92, 0.16, 0.83, 0.38, 0.04][i] *
    (1 + 0.28 * Math.sin(site * 3.8 + w.seed * 13));
  const relief = Math.pow(w.g, -0.56) * (1 + 0.12 * zone);
  const storm =
    [0.14, 0.24, 0.65, 0.42, 0.73, 0.08, 0.39, 0.19, 0.08][i] *
    (0.7 + 0.5 * w.weather);
  return {
    name: zone === 3 ? names[i] : regions[i][zone],
    cave: zone === 3,
    zone,
    relief,
    wind,
    storm,
    gravity: w.g,
    gate: zone === (i < 2 ? 0 : 1),
    kind: i,
    precip: [
      "Sea spray",
      "Dust",
      "Snow",
      "Ash",
      "Rain",
      "Mist",
      "Squalls",
      "Spindrift",
      "Dry haze",
    ][i],
  };
}

// Sweep a rough asymmetric stone cross-section over a flattened arch, with
// tapered abutments extending down into the actual local relief.
function bridge(rand, width, rise, footA, footB) {
  const pos = [],
    indices = [],
    rings = 66,
    sides = 24,
    phase = rand() * 6;
  const rough = Array.from({ length: sides }, () => rand() * 0.18 + 0.91);
  for (let j = 0; j <= rings; j++) {
    const t = j / rings,
      a = t * Math.PI;
    let x = -Math.cos(a) * width;
    let y = rise * Math.sin(a) ** 0.82 + T.MathUtils.lerp(footA, footB, t);
    let z = width * (0.08 * Math.sin(4 * a + phase) + 0.03 * Math.sin(a * 7));
    const tilt = (t - 0.5) * Math.PI;
    const size =
      width *
      (0.174 + 0.22 * Math.abs(Math.cos(a)) ** 4) *
      (0.92 + 0.13 * Math.sin(a * 9 + phase) + 0.12 * rand());
    for (let k = 0; k < sides; k++) {
      const angle = (k / sides) * Math.PI * 2;
      let r = size * rough[k] * (0.92 + 0.16 * rand());
      let v = r * Math.cos(angle);
      pos.push(
        x + v * Math.sin(tilt),
        y + v * Math.cos(tilt),
        z + 1.28 * r * Math.sin(angle),
      );
      let n = j * sides + k,
        m = j * sides + ((k + 1) % sides);
      if (j) indices.push(n, m, n - sides, m, m - sides, n - sides);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(indices);
  return geo;
}

// Each column is a sequence of strata, not a stretched sphere. Preserve the
// distinctive cross sections of prismatic ice, basalt and eroded caps.
function column(kind, zone, rand) {
  let verts = [],
    indices = [];
  const sides = kind === 3 || kind === 2 ? 6 : 13;
  const levels = kind === 3 ? 5 : 21;
  const lean = (rand() - 0.5) * (kind === 2 ? 1.1 : 0.32);
  const corners = Array.from({ length: sides }, () => 0.86 + 0.24 * rand());
  for (let j = 0; j <= levels; j++) {
    const t = j / levels;
    let r = 1 - 0.68 * t + 0.11 * Math.sin(t * 23) + rand() * 0.08;
    if (kind === 1)
      r =
        zone === 2
          ? 1 - 0.24 * t + 0.05 * Math.sin(t * 37)
          : 0.31 +
            0.7 * (1 - t) ** 3 +
            0.36 * Math.exp(-(((t - 0.89) * 14) ** 2));
    if (kind === 2 || kind === 5) r = 1 - 0.42 * t - 0.57 * Math.pow(t, 6);
    if (kind === 3) r = 0.89 + 0.08 * rand();
    if (kind === 4)
      r = 0.71 + 0.27 * Math.sin(t * 3.7) + 0.07 * Math.sin(t * 28);
    if (j === levels) r = 0;
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * 2 * Math.PI,
        b = r * corners[k];
      verts.push(
        Math.cos(a) * b + lean * t,
        t - 0.18 + Math.cos(a) * 0.035 * r,
        Math.sin(a) * b,
      );
      const n = j * sides + k,
        m = j * sides + ((k + 1) % sides);
      if (j) indices.push(n, m, n - sides, m, m - sides, n - sides);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(verts, 3));
  g.setIndex(indices);
  return g;
}

export function geology(mesh, climate, origin, height, random) {
  const { kind, zone, relief, gate } = climate;
  const m = new T.Matrix4(),
    rotation = new T.Quaternion(),
    scale = new T.Vector3(),
    position = new T.Vector3();
  function put(obj, i, x, y, z, sx, sy, sz, a) {
    rotation.setFromAxisAngle(T.Object3D.DEFAULT_UP, a);
    m.compose(position.set(x, y, z), rotation, scale.set(sx, sy, sz));
    obj.setMatrixAt(i, m);
  }
  // Camera-relative repeating landmark cells are rooted in fresh terrain on
  // every wrap. Group nearby columns into solitary outcrops and dense clusters.
  const clusters = kind === 3 ? 300 : 145,
    per = kind === 3 ? 12 : 5;
  const towers = mesh(
    "SPIRE",
    erode(column(kind, zone, random), kind),
    clusters * per,
  );
  for (let i = 0; i < clusters; i++) {
    let x = random() * 4800,
      z = random() * 4800;
    if (i < 7 && !gate) {
      // Find sites flanking the flight path, leaving the central channel open.
      let best = Infinity;
      for (let attempt = 0; attempt < 32; attempt++) {
        let px = origin.x + (i % 2 ? 1 : -1) * (145 + random() * 198);
        let pz = origin.z - 245 - random() * 443;
        let score = Math.abs(height(px, pz) - 48);
        if (score < best) {
          x = px;
          z = pz;
          best = score;
        }
      }
    }
    const relative = (value, center) =>
      value - center - Math.round((value - center) / 4800) * 4800;
    const dx = relative(x, origin.x),
      dz = relative(z, origin.z);
    if (Math.hypot(dx, dz) < 185 || (Math.abs(dx) < 158 && dz < 0 && dz > -420))
      x += 570;
    const radius =
      (11 + random() ** 2 * 51) *
      (kind === 3 ? 0.5 : 1) *
      (zone === 2 && kind === 1 ? 2 : 1);
    const h =
      ((i < 7 && !gate ? 124 : 38) + random() ** 2 * 206) *
      relief *
      (kind === 3 ? 0.77 : 1);
    for (let j = 0; j < per; j++) {
      let a = random() * 6.283,
        dist = j ? radius * (0.7 + random() * 2.4) : 0;
      let r = radius * (j ? 0.36 + random() * 0.48 : 1);
      put(
        towers,
        i * per + j,
        x + dist * Math.sin(a),
        0,
        z + dist * Math.cos(a),
        r,
        h * (j ? 0.3 + random() * 0.6 : 1),
        r * (0.53 + random() * 0.7),
        a,
      );
    }
  }
  const cobbles = mesh("BOULDER", new T.DodecahedronGeometry(1, 0), 7600);
  for (let i = 0; i < cobbles.count; i++) {
    const size = 0.26 + random() ** 5 * 6;
    put(
      cobbles,
      i,
      random() * 820,
      0,
      random() * 820,
      size,
      size * (0.41 + random()),
      size * (0.5 + random()),
      random() * 6.283,
    );
  }
  // Fixed landing landmarks: search for valleys wide enough to fly through.
  const count = climate.cave ? 0 : gate ? 10 : 3;
  for (let i = 0; i < count; i++) {
    const hero = i === 0 && gate;
    const width = hero ? 96 : 44 + random() * 88;
    let best = Infinity,
      choice;
    for (let k = 0; k < 36; k++) {
      let x =
        origin.x + (hero ? (random() - 0.5) * 85 : (random() - 0.5) * 3800);
      let z = origin.z - (hero ? 260 + random() * 95 : 460 + random() * 1900);
      let a = (random() - 0.5) * (hero ? 0.55 : Math.PI);
      let dx = Math.cos(a) * width,
        dz = Math.sin(a) * width;
      let left = height(x - dx, z - dz),
        right = height(x + dx, z + dz),
        center = height(x, z);
      let score =
        Math.abs(left - 12) + Math.abs(right - 12) + Math.max(0, center) * 2;
      if (score < best) {
        best = score;
        choice = { x, z, a, left, right, center };
      }
    }
    const { x, z, a, left, right, center } = choice;
    const rise =
      (hero ? 166 : width * (0.7 + random() * 0.93)) * relief +
      Math.max(0, center);
    const geo = bridge(
      random,
      width,
      rise,
      Math.min(left, 10) - width * 0.31,
      Math.min(right, 10) - width * 0.31,
    );
    geo.rotateY(-a);
    geo.translate(x, 0, z);
    mesh("BRIDGE", erode(geo, kind, true));
  }
}
