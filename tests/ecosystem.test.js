import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { climate } from "../geology.js";
import { seabed, isOcean } from "../pelagic.js";
import { links } from "../mycelium.js";
import { leviathanBody } from "../leviathan.js";
import { wonderSite } from "../wonders.js";

test("36 named regions with defined environmental parameters", () => {
  const locales = new Set();
  for (let kind = 0; kind < 9; kind++)
    for (let i = 0; i < 4; i++) {
      const region = climate({ seed: 0.27, kind, g: 0.55, weather: 0.63 }, i);
      assert.ok(region.name && region.precip);
      assert.ok(
        [region.wind, region.storm, region.relief].every(Number.isFinite),
      );
      locales.add(region.name);
    }
  assert.equal(locales.size, 36);
});
test("dive shelf, deep channel and seamless return to normal terrain", () => {
  for (let kind = 0; kind < 9; kind++) {
    assert.equal(isOcean(kind), [0, 7].includes(kind));
    if (isOcean(kind)) {
      assert.ok(seabed(200, 0, 0, kind) < -29);
      assert.ok(seabed(-25, 0, 225, kind) < (kind === 7 ? -200 : -100));
      assert.equal(seabed(120, 680, 230, kind), 120);
    }
  }
});
test("all trees receive one root-network pulse, with no cycles", () => {
  const positions = Array.from(
    { length: 48 },
    (_, i) => new T.Vector3(i % 7, (i * i) % 13, i),
  );
  const visited = new Set([0]);
  const edges = links(positions);
  assert.equal(edges.length, positions.length - 1);
  for (let [a, b] of edges) {
    assert.ok(visited.has(a));
    assert.ok(!visited.has(b));
    visited.add(b);
  }
  assert.equal(visited.size, positions.length);
});
test("every leviathan vertex belongs to a tissue with valid indices", () => {
  const mesh = leviathanBody();
  const { position, organ } = mesh.attributes;
  assert.equal(position.count, organ.count);
  assert.ok(position.count > 4000);
  assert.ok(position.array.every(Number.isFinite));
  assert.ok(mesh.index.array.every((i) => i < position.count));
  mesh.dispose();
});
test("rare destinations stay stable and are off the beaten path", () => {
  const names = new Set();
  const p = new T.Vector3(2100, 0, 2100);
  for (let i = 0; i < 9; i++) {
    const location = () => wonderSite(i, 0.13, p, () => 18);
    assert.deepEqual(location(), location());
    assert.ok(location().base.distanceTo(p) > 1200);
    names.add(location().name);
  }
  assert.equal(names.size, 9);
});
