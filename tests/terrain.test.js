import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { terrainGrid, spacing, snap } from "../terrain.js";
import { erode } from "../erosion.js";
import { climate, geology } from "../geology.js";
import { canyonFloor } from "../caverns.js";

test("the fine grid has nine times the old sample density and nests at shared seams", () => {
  const g = terrainGrid(),
    p = g.attributes.position;
  assert.equal((3 / spacing) ** 2, 9);
  assert.equal(snap, 64);
  const radius = (p.getX(0) * -1) / spacing;
  assert.ok(radius / 2 + snap / 4 < 115);
  assert.ok(radius - snap / 2 > 158);
  assert.equal(
    g.index.count / 3,
    2 * (radius * 2) ** 2 * (1 + Math.log2(snap / spacing) * 0.75),
  );
  g.dispose();
});

test("each edge has two shared samples, not two independently cracked halves", () => {
  const g = erode(new T.PlaneGeometry(1, 1), 1, true);
  assert.equal(g.index.count / 3, 18);
  assert.equal(g.attributes.position.count, 16);
  assert.ok(g.attributes.position.array.every(Number.isFinite));
  assert.ok(g.index.array.every((i) => i < 16));
});

test("cave regions have a continuous flyable central floor and natural terrain beyond", () => {
  for (let kind = 0; kind < 9; kind++) {
    const w = { kind, seed: 0.47, weather: 0.5, g: 1.14 };
    assert.equal(climate(w, 3).cave, true);
    assert.equal(climate(w, 4).cave, false);
    assert.equal(climate(w, 7).name, climate(w, 3).name);
  }
  for (let z = 0; z < 1120; z++) {
    assert.ok(canyonFloor(220, 0, z) < 0);
    assert.equal(canyonFloor(220, 180, z), 220);
  }
});

test("all nine arch and pillar families have nine times their original triangle count", () => {
  for (let kind = 0; kind < 9; kind++) {
    let seed = 17;
    const random = () =>
      (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
    const measured = {};
    const record = (name, geometry) => {
      if (geometry.index) {
        measured[name] = geometry.index.count / 3;
        assert.ok(geometry.attributes.position.array.every(Number.isFinite));
      }
      geometry.dispose();
      return { setMatrixAt() {}, count: 0 };
    };
    const region = climate({ kind, seed: 0.5, weather: 0.55, g: 1 }, 0);
    geology(record, region, new T.Vector3(), () => 12, random);
    assert.equal(measured.BRIDGE, 66 * 24 * 2 * 9);
    const oldSides = kind === 2 || kind === 3 ? 6 : 13;
    assert.equal(measured.SPIRE, oldSides * (kind === 3 ? 5 : 21) * 2 * 9);
  }
});
