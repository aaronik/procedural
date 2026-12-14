import * as T from "three";

// Falls emerge from the flanks of the chamber. Streams accelerate and
// separate toward their base, with different viscosity on the lava world.
export function cascades(mesh, region, origin, rand) {
  const kind = region.kind;
  if (kind === 1) return;
  const v = [],
    tags = [],
    idx = [];
  for (let i = 0; i < 9; i++) {
    const side = i % 2 ? -1 : 1;
    const depth = 126 + i * 112 + rand() * 49;
    const top = kind === 3 ? 52 + rand() * 31 : 54 + rand() * 34;
    const width = kind === 3 ? 4 + rand() * 6 : 7 + rand() * 18;
    const phase = rand() * 37;
    const baseX = origin.x + side * (51 + 10 * Math.cos(depth * 0.015));
    const baseZ = origin.z - depth;
    // Each curved jet extends into the rock at its source and out over the
    // banks. The submerged final row closes small gaps along the waterline.
    const rows = 46,
      columns = 37;
    for (let j = 0; j <= rows; j++)
      for (let k = 0; k <= columns; k++) {
        const t = j / rows,
          s = k / columns - 0.5;
        const breakup =
          Math.sin(37 * s + phase) + 0.5 * Math.sin(68 * s - phase);
        const x =
          baseX +
          side * (78 * Math.exp(-t * 7) + breakup * (0.7 + 1.1 * t) - t * 12);
        const y = top + 1.32 * breakup - (top + 7) * t ** 1.44;
        const z =
          baseZ + width * s * (1 + 0.36 * t) + Math.sin(phase + t * 4) * 1.8;
        v.push(x, y, z);
        tags.push(s, t, phase);
        const n = v.length / 3 - 1;
        if (j && k)
          idx.push(
            n - 1,
            n - columns - 2,
            n,
            n - columns - 2,
            n - columns - 1,
            n,
          );
      }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  geometry.setAttribute("cascade", new T.Float32BufferAttribute(tags, 3));
  geometry.setIndex(idx);
  mesh("FALL", geometry);
}
