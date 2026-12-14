import * as T from "three";

const names = [
  "The Pearl Orrery",
  "Spiral of the Sun",
  "Glass Cathedral",
  "The Ember Crown",
  "Heart of the Grove",
  "The Singing Halo",
  "The Sky Harp",
  "The Drowned Rose",
  "Sundial of Salt",
];
// A single rare outcrop per landscape. Its bore, petals and tilted arcs vary
// by biome and site; no relationship to the camera after generation.
export function wonderSite(kind, seed, entry, height) {
  const angle = (seed - 0.5) * 1.55,
    d = 1310 + seed * 640;
  const x = entry.x + d * Math.sin(angle),
    z = entry.z - d * Math.cos(angle);
  const y = Math.max(0, height(x, z));
  return {
    name: names[kind],
    base: new T.Vector3(x, y, z),
    target: new T.Vector3(x, y + 122, z),
    angle,
  };
}
function formation(kind, random) {
  const vertices = [],
    tags = [],
    faces = [];
  const point = (p, type, u, v) => {
    vertices.push(...p.toArray());
    tags.push(type, u, v);
  };
  const patch = (n, m, type, fn) => {
    const start = vertices.length / 3;
    for (let j = 0; j <= n; j++)
      for (let k = 0; k <= m; k++) {
        const u = j / n,
          v = k / m;
        point(fn(u, v), type, u, v);
        let i = start + j * (m + 1) + k;
        if (j && k)
          faces.push(i, i - m - 1, i - 1, i - 1, i - m - 1, i - m - 2);
      }
  };
  const V = (x, y, z) => new T.Vector3(x, y, z);
  const polar = (r, a, h) => V(r * Math.cos(a), h, r * Math.sin(a));
  // Basal steps and a broken wreath of prismatic spires.
  for (let i = 0; i < 60; i++) {
    const a = i * 2.39996,
      r = 65 + random() * 141;
    const h =
      27 +
      random() * 56 +
      (kind === 2 ? 139 : kind === 3 ? 64 : 0) * (0.5 + 0.5 * Math.cos(8 * a));
    const w = 5 + random() * 13;
    patch(9, 6, 0, (u, v) =>
      polar(r + u * h * 0.23, a, -43 + u * (h + 43)).add(
        polar(w * (1 - u ** 8), v * 6.283, 0),
      ),
    );
  }
  if (kind === 0 || kind === 5 || kind === 8) {
    // Offset natural rings around a suspended opalescent nucleus.
    for (let i = 0; i < (kind === 8 ? 1 : 3); i++)
      patch(180, 16, 1, (u, v) => {
        const a = 6.283185 * u,
          b = 6.283185 * v;
        const tube = 7 + 2.8 * Math.sin(a * 23 + i) + Math.cos(b * 5 + a * 35);
        const r = 93 + i * 23 + tube * Math.cos(b);
        const p = V(Math.cos(a) * r, Math.sin(a) * r, tube * Math.sin(b));
        return p
          .applyEuler(
            new T.Euler((i - 1) * 0.36, kind === 8 ? 0 : i * 0.93, 0.22 * i),
          )
          .add(V(0, 146, 0));
      });
  } else if (kind === 1 || kind === 6) {
    for (let i = 0; i < 11; i++)
      patch(80, 9, 1, (u, v) => {
        const angle = i * 0.5712 + u * (kind === 1 ? 4.1 : 0.77);
        const radius = 91 + Math.sin(u * 6.28) * 37;
        return polar(
          radius,
          angle,
          -21 + u * (247 + Math.sin(i * 1.7) * 48),
        ).add(polar(14 * (1.12 - u ** 5), v * 6.283, 0));
      });
  } else {
    // Flaring crown, carved ice sails or overlapping petals.
    for (let j = 0; j < 24; j++)
      patch(32, 12, 1, (u, v) => {
        const a = j * 2.4,
          s = v * 2 - 1,
          open = 0.68 + 0.32 * Math.cos(j * 2.2);
        const t = Math.sin(u * Math.PI),
          r = 13 + u * u * 157 * open;
        return polar(
          r + t * s * s * 22,
          a,
          -12 + u * (285 - 105 * open) + 21 * Math.sin(5 * u),
        ).add(polar(t * s * (kind === 2 ? 21 : 48), a + 1.571, 0));
      });
  }
  patch(50, 60, 2, (u, v) => {
    const a = v * 6.283185,
      r = 31 * Math.sin(u * Math.PI) * (0.94 + 0.1 * Math.cos(a * 9));
    return polar(r, a, 146 + 39 * Math.cos(u * Math.PI));
  });
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("facet", new T.Float32BufferAttribute(tags, 3));
  geometry.setIndex(faces);
  return geometry;
}
export function wonder(mesh, world, region, entry, height, random) {
  if (region.cave) return null;
  const seed = random();
  const site = wonderSite(world.kind, seed, entry, height);
  const geometry = formation(world.kind, random);
  geometry.rotateY(-site.angle);
  geometry.translate(...site.base.toArray());
  mesh("WONDER", geometry);
  return site;
}
