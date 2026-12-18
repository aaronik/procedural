import test from "node:test";
import assert from "node:assert/strict";
import { presets, savedPreset, ultra } from "../graphics.js";
import { gridSettings, terrainGrid } from "../terrain.js";

test("graphics settings persist by name and fall back to full detail", () => {
  assert.equal(savedPreset(null), ultra);
  assert.equal(savedPreset("invalid"), ultra);
  assert.equal(ultra.scale, 1);
  assert.equal(ultra.density, 1);
  for (const preset of presets) assert.equal(savedPreset(preset.name), preset);
});

test("each graphics step adds detail without moving the horizon or breaking seams", () => {
  let triangles = 0;
  for (const preset of presets) {
    const grid = gridSettings(preset.spacing);
    const { radius, snap, spacing, band } = grid;
    assert.equal(radius * snap, 12288);
    assert.equal(radius % 2, 0);
    assert.ok(radius / 2 + snap / (4 * spacing) < band[0]);
    assert.ok(band[0] < band[1]);
    assert.ok(band[1] < radius - snap / (2 * spacing));
    const geometry = terrainGrid(grid);
    assert.ok(geometry.index.count / 3 > triangles);
    triangles = geometry.index.count / 3;
    geometry.dispose();
  }
});
