import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { resonance, capacity } from "../resonance.js";
import { roots } from "../mycelium.js";

test("rapid taps keep distinct times and positions and expire independently", () => {
  const camera = new T.Camera(),
    uniforms = { clock: { value: 1 } };
  const song = resonance(uniforms, camera);
  song.sing();
  camera.position.x = 10;
  uniforms.clock.value = 1.2;
  song.sing();
  assert.deepEqual(
    uniforms.pulses.value.slice(0, 2).map((p) => p.toArray()),
    [
      [10, 0, 0, 1.2],
      [0, 0, 0, 1],
    ],
  );
  song.update(9.1);
  assert.equal(uniforms.pulseCount.value, 1);
  assert.equal(song.calls.pulses[0].w, 1.2);
  song.update(9.3);
  assert.equal(song.calls.count, 0);
  for (let i = 0; i <= capacity; i++) {
    uniforms.clock.value = 10 + i * 0.1;
    song.sing();
  }
  assert.equal(song.calls.count, capacity);
  assert.equal(song.calls.pulses.at(-1).w, 10.1);
});
test("a second root transmission from another tree preserves the first route", () => {
  let geometry;
  const trees = {
    count: 2,
    getMatrixAt(i, m) {
      m.makeTranslation(100 * i, 0, 0);
    },
  };
  const send = roots(
    (_, g) => (geometry = g),
    [trees],
    () => 25,
    () => 0.5,
  );
  send(new T.Vector3(0, 25, 0), 1);
  const times = geometry.attributes.arrival0;
  const first = times.getX(times.count - 1);
  send(new T.Vector3(100, 25, 0), 1.2);
  assert.equal(times.getX(times.count - 1), first);
  assert.ok(
    times.getX(0) < first && times.getY(0) > times.getY(times.count - 1),
  );
  geometry.dispose();
});
