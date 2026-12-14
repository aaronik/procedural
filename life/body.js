import * as T from "three";

// The principal axis is X, dorsal is Y and lateral is Z. Each surface has
// a pigment index, a local UV frame and a joint. Motion is applied about
// the joint, rather than scaling an animal with camera distance.
export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
export const TAU = Math.PI * 2;
export const axes = [V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)];
export function bodyKit() {
  const points = [],
    cells = [],
    surface = [],
    bones = [];
  let motion = 0,
    pivot = V(),
    shift = 0;
  function joint(id, center = V(), phase = 0) {
    motion = id;
    pivot = center;
    shift = phase;
  }
  function sheet(n, m, ink, fn) {
    const start = points.length / 3;
    for (let i = 0; i <= n; i++)
      for (let k = 0; k <= m; k++) {
        const u = i / n,
          v = k / m,
          p = fn(u, v);
        points.push(p.x, p.y, p.z);
        surface.push(ink, u, v, shift);
        bones.push(pivot.x, pivot.y, pivot.z, motion);
        if (k && i) {
          const q = start + i * (m + 1) + k;
          cells.push(q - m - 2, q - 1, q, q, q - m - 1, q - m - 2);
        }
      }
  }
  function oval(center, rx, ry, rz, ink, detail = 8) {
    sheet(detail, detail + 3, ink, (t, u) => {
      const a = u * TAU,
        r = Math.sin(t * Math.PI);
      return V(
        center.x + rx * Math.cos(t * Math.PI),
        center.y + ry * r * Math.sin(a),
        center.z + rz * r * Math.cos(a),
      );
    });
  }
  function tube(path, width, ink, steps = 9, sides = 5) {
    const centers = [],
      frames = [];
    let side;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        p = path(t);
      const tangent = path(Math.min(1, t + 0.001))
        .sub(path(Math.max(0, t - 0.001)))
        .normalize();
      if (!side) side = Math.abs(tangent.y) > 0.9 ? V(1) : V(0, 1);
      side = side
        .clone()
        .addScaledVector(tangent, -side.dot(tangent))
        .normalize();
      centers.push(p);
      frames.push([side, tangent.clone().cross(side)]);
    }
    sheet(steps, sides, ink, (t, u) => {
      const i = Math.round(steps * t),
        [x, y] = frames[i],
        w = typeof width === "function" ? width(t) : width;
      return centers[i]
        .clone()
        .addScaledVector(x, Math.cos(u * TAU) * w)
        .addScaledVector(y, Math.sin(u * TAU) * w);
    });
  }
  function limb(a, b, c, w, ink, end = 0.11, steps = 8) {
    const path = new T.QuadraticBezierCurve3(a, b, c);
    tube(
      (t) => path.getPoint(t),
      (t) => w * (1 - t * (1 - end)),
      ink,
      steps,
    );
  }
  function fin(base, tip, bulge, wide, ink, fluting = 0.025, n = 12) {
    sheet(n, 5, ink, (t, v) => {
      const f = Math.sin(t * Math.PI),
        s = v * 2 - 1;
      const p = base
        .clone()
        .lerp(tip, t)
        .addScaledVector(bulge, f)
        .addScaledVector(wide, s * (0.028 + f ** 0.67));
      p.y += fluting * (Math.cos(t * TAU * 3) * s + 0.42 * s * s) * f;
      return p;
    });
  }
  function loop(c, r, w, ink, x = axes[0], y = axes[1], lobes = 0) {
    tube(
      (t) => {
        let a = t * TAU,
          d = r * (1 + 0.068 * Math.cos(a * lobes));
        return c
          .clone()
          .addScaledVector(x, Math.cos(a) * d)
          .addScaledVector(y, Math.sin(a) * d);
      },
      w,
      ink,
      36,
      6,
    );
  }
  function eye(x, y, z, sz = 0.038) {
    for (let sign of [-1, 1]) {
      const c = V(x, y, z * sign);
      oval(c, sz * 1.32, sz, sz, 0, 5);
      c.z += sign * sz * 0.38;
      oval(c, sz * 0.78, sz * 0.81, sz, 5, 5);
    }
  }
  function finish() {
    const g = new T.BufferGeometry();
    for (const [name, values, size] of [
      ["position", points, 3],
      ["trait", surface, 4],
      ["joint", bones, 4],
    ])
      g.setAttribute(name, new T.Float32BufferAttribute(values, size));
    g.setIndex(cells);
    g.computeBoundingSphere();
    return g;
  }
  return { sheet, oval, tube, limb, fin, loop, eye, joint, finish };
}
