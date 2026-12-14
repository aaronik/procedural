import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import * as T from "three";
import { catalogue, localSpecies } from "../life/catalog.js";
import { specimen } from "../life/specimen.js";
import { motion, pulseResponse } from "../life/behavior.js";
import { inhabitants } from "../life/population.js";

const all = catalogue.flat();
test("five natives per region, 20 per biome, no cross-planet family overlap", () => {
  assert.equal(all.length, 180);
  assert.equal(new Set(all.map((s) => s.name)).size, 180);
  assert.equal(new Set(all.map((s) => s.family)).size, 45);
  for (let k = 0; k < 9; k++) {
    assert.equal(catalogue[k].length, 20);
    for (let z = 0; z < 4; z++) {
      const local = localSpecies(k, z);
      assert.equal(local.length, 5);
      assert.equal(new Set(local.map((s) => s.family)).size, 5);
      for (const s of local) {
        assert.equal(s.kind, k);
        assert.equal(s.zone, z);
        assert.equal(all[s.id], s);
        if (s.marine) assert.ok([0, 7].includes(k) && z !== 3);
      }
    }
  }
});
test("complete, finite specimen meshes differ even without color or overall scale", () => {
  const shape = new Set();
  for (const s of all) {
    const g = specimen(s);
    const { position, trait, joint } = g.attributes;
    assert.equal(position.count, trait.count);
    assert.equal(position.count, joint.count);
    for (const a of [position, trait, joint])
      assert.ok(a.array.every(Number.isFinite), s.name);
    assert.ok(g.index.array.every((i) => i < position.count));
    assert.ok(g.boundingSphere.radius > 0);
    const extent = new T.Box3()
      .setFromBufferAttribute(position)
      .getSize(new T.Vector3())
      .toArray();
    const normalized = Int16Array.from(position.array, (x, i) =>
      Math.round((x / extent[i % 3]) * 8192),
    );
    shape.add(createHash("sha256").update(normalized).digest("hex"));
    g.dispose();
  }
  assert.equal(shape.size, 180);
});
test("pulse response reaches the leader before the trailing members and fades", () => {
  const p = new T.Vector4(0, 0, 0, 10),
    animal = { center: new T.Vector3(108, 0, 0), slot: 0 };
  assert.equal(pulseResponse(animal, p, 10), 0);
  assert.ok(pulseResponse(animal, p, 11.35) > 0);
  animal.slot = 3;
  assert.equal(pulseResponse(animal, p, 11.35), 0);
  assert.ok(pulseResponse(animal, p, 12) > 0);
  assert.equal(pulseResponse(animal, p, 19), 0);
  for (const s of all) {
    const a = { phase: 0.64, seed: 0.22, radius: 8, scale: 4 };
    motion(s, a, 1, 0.38);
    assert.ok(
      [a.heading, a.lift, a.bank, a.beat].every(Number.isFinite),
      s.name,
    );
  }
});
test("observation does not resize wildlife, and water gates marine populations", () => {
  let seed = 44;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const camera = new T.Camera();
  camera.position.set(0, 47, 0);
  const pop = inhabitants(
    (_, geo, n) => new T.InstancedMesh(geo, new T.ShaderMaterial(), n),
    { kind: 7, g: 0.68 },
    { zone: 0 },
    camera.position,
    () => -36,
    random,
    {count:0,pulses:[]},
  );
  pop.update(camera, 1, false, 1);
  assert.equal(pop.nearest.size, 1);
  camera.position.set(0, -20, 0);
  pop.update(camera, 2, true, 2);
  assert.equal(pop.nearest.size, 4);
  const target = pop.nearest.get(142),
    starting = target.center.clone(),
    size = target.scale;
  camera.position.x += 6;
  pop.update(camera, 3, true, 3);
  assert.equal(target.scale, size);
  assert.ok(target.center.equals(starting));
  for (const { obj } of pop.groups) {
    obj.geometry.dispose();
    obj.material.dispose();
    obj.dispose();
  }
});
