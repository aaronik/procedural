import * as T from "three";

// All levels share an origin snapped to the coarsest spacing. At each seam
// the outer edge of the finer mesh has two vertices per coarse grid step.
// Keep the horizon at 12,288 m. The morph band must start beyond the
// inner edge plus anchor drift and end before the outer edge minus drift.
export function gridSettings(spacing = 1) {
  const levels = spacing === 1 ? 7 : 6;
  const snap = spacing * 2 ** (levels - 1);
  const radius = 12288 / snap;
  const band = spacing === 1 ? [115, 158] : [radius / 2 + 10, radius - 18];
  return { spacing, levels, snap, radius, band };
}
export const { spacing, snap } = gridSettings();

export function terrainGrid(settings = gridSettings()) {
  const { spacing, levels, radius } = settings;
  const positions = [],
    indices = [];
  for (let level = 0; level < levels; level++) {
    const step = spacing * 2 ** level;
    const first = positions.length / 3;
    const stride = 2 * radius + 1;
    for (let z = -radius; z <= radius; z++) {
      for (let x = -radius; x <= radius; x++) {
        positions.push(x * step, z * step, step);
        if (x === radius || z === radius) continue;
        if (
          level &&
          Math.max(Math.abs(x + 0.5), Math.abs(z + 0.5)) < radius / 2
        )
          continue;
        const i = first + (z + radius) * stride + x + radius;
        indices.push(i, i + stride, i + 1, i + 1, i + stride, i + stride + 1);
      }
    }
  }
  const grid = new T.BufferGeometry();
  grid.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  grid.setIndex(indices);
  return grid;
}
