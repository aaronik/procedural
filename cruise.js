import * as T from "three";
// Each pass analytically intersects one sphere, composited far to near.
export function cruise(worlds, current, renderer, quad, source, nearest) {
  const scene = new T.Scene(),
    camera = new T.Camera(),
    basis = new T.Matrix3(),
    eye = new T.Vector3(0, 0, 8),
    radial = new T.Vector3(),
    velocity = new T.Vector3();
  let yaw = 0,
    pitch = 0,
    thrust = 0;
  const bodies = worlds.map((w, i) => {
    const slot = (i - current + worlds.length) % worlds.length,
      a = [0.24, -0.32, -0.13, -0.64, 0.62, 0.084, -0.57, 0.42, 0.125][slot],
      r = slot === 0 ? 10 : 18 + 11 * Math.sin(i * 34) ** 2;
    const position = new T.Vector3(
      r * Math.sin(a),
      r * [0, 0.17, -0.18, -0.21, 0.19, 0.395, 0.4, -0.32, -0.423][slot],
      8 - r * Math.cos(a),
    );
    return { position, radius: 1.25 + w.seed, world: w, i };
  });
  function pass(body) {
    let uniforms = {};
    for (let key in source) uniforms[key] = { value: source[key].value };
    const mat = new T.ShaderMaterial({
      vertexShader: quad.material.vertexShader,
      fragmentShader: quad.material.fragmentShader,
      uniforms,
      defines: { DEEP: 1 },
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    const obj = new T.Mesh(quad.geometry, mat);
    obj.frustumCulled = false;
    scene.add(obj);
    const w = body?.world || worlds[current];
    for (const k of ["seed", "kind", "water", "weather", "g"])
      uniforms[k].value = w[k];
    ["ocean", "coast", "low", "high", "air"].forEach(
      (k, i) => (uniforms[k].value = w.colors[i]),
    );
    uniforms.delta = { value: new T.Vector3() };
    uniforms.satellitePass = { value: body?.parent ? 1 : 0 };
    uniforms.radius = { value: body?.radius || 0 };
    uniforms.viewBasis = { value: basis };
    uniforms.spin.value = uniforms.tilt.value = 0;
    return { obj, uniforms };
  }
  pass();
  // Small moving satellites use the same analytical depth convention as their
  // parent. They are flyby objects, not additional landing destinations.
  const satellites = bodies
    .filter((b) => b.i !== 3)
    .map((b) => ({
      parent: b,
      position: new T.Vector3(),
      world: b.world,
      radius: b.radius * (0.113 + 0.098 * b.world.seed),
    }));
  const objects = bodies.concat(satellites);
  objects.forEach((b) => Object.assign(b, pass(b)));
  return {
    deep: true,
    resume() {
      thrust = 0;
      return current;
    },
    resize() {
      scene.children.forEach(
        (o) => (o.material.uniforms.aspect.value = innerWidth / innerHeight),
      );
    },
    look(dx, dy) {
      yaw -= dx * 0.003;
      pitch = T.MathUtils.clamp(pitch - dy * 0.003, -1.56, 1.56);
    },
    move(v) {
      thrust += v * 6;
    },
    frame(dt, w, d, e, time) {
      camera.rotation.set(pitch, yaw, 0, "YXZ");
      camera.updateMatrix();
      basis.setFromMatrix4(camera.matrix);
      velocity
        .set(d * dt * 4, e * dt * 4, -w * dt * 4 - thrust * 0.1)
        .applyMatrix3(basis);
      thrust *= 0.9;
      for (const rock of satellites) {
        const parent = rock.parent;
        const a =
          parent.i * 1.59 + time * (0.008 + 0.013 * parent.world.seed) + 2.87;
        const arm = parent.radius * (2.14 + 0.48 * parent.world.seed);
        rock.position
          .set(
            Math.cos(a) * arm,
            Math.sin(a) * arm * 0.65,
            Math.sin(a) * arm * 0.76,
          )
          .add(parent.position);
      }
      // Keep high-speed approaches outside the sphere and retain tangential motion.
      velocity.clampLength(0, 1.25);
      eye.add(velocity);
      for (const b of objects) {
        radial.subVectors(eye, b.position);
        const clearance = b.radius + (b.parent ? 0.14 : 0.45);
        if (radial.lengthSq() < clearance ** 2) {
          eye.copy(b.position).add(radial.setLength(clearance));
          thrust = 0;
        }
      }
      let min = Infinity,
        closest;
      for (const b of objects) {
        const u = b.uniforms;
        u.delta.value.subVectors(b.position, eye);
        const dist = u.delta.value.length();
        b.obj.renderOrder = 1 / dist;
        u.time.value = time;
        u.spin.value = time * 0.013;
        if (!b.parent && dist - b.radius < min) {
          min = dist - b.radius;
          closest = b.i;
        }
      }
      if (closest !== current) {
        current = closest;
        nearest(current);
      }
      renderer.render(scene, camera);
    },
    dispose() {
      scene.children.forEach((o) => o.material.dispose());
    },
  };
}
