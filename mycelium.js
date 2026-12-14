import { capacity } from "./resonance.js";
import * as T from "three";

// Link each grove into a spanning tree. Distances for the second pulse travel
// along real edges instead of an expanding screen-space ring.
export function links(nodes) {
  const edges = [],
    connected = new Set([0]);
  while (connected.size < nodes.length) {
    let best = Infinity,
      edge;
    for (const a of connected)
      for (let b = 0; b < nodes.length; b++) {
        if (connected.has(b)) continue;
        const d = nodes[a].distanceTo(nodes[b]);
        if (d < best) {
          best = d;
          edge = [a, b];
        }
      }
    if (!edge) break;
    edges.push(edge);
    connected.add(edge[1]);
  }
  return edges;
}
export function roots(mesh, trees, height, rand) {
  const anchors = [];
  for (const obj of trees) {
    const matrix = new T.Matrix4();
    for (let i = 0; i < obj.count; i++) {
      obj.getMatrixAt(i, matrix);
      const p = new T.Vector3().setFromMatrixPosition(matrix);
      p.y = height(p.x, p.z);
      if (p.y > 5 && p.y < 170) anchors.push(p);
    }
  }
  if (anchors.length < 2) return;
  const v = [],
    tags = [],
    idx = [],
    paths = [],
    adjacency = anchors.map(() => []);
  for (const [a, b] of links(anchors)) {
    const p = anchors[a],
      q = anchors[b],
      length = p.distanceTo(q),
      steps = Math.max(12, Math.ceil(length / 1.38));
    const side = new T.Vector3(q.z - p.z, 0, p.x - q.x).normalize();
    let total = 0,
      last = null;
    const first = v.length / 3;
    const bend = rand() * 8;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const center = p
        .clone()
        .lerp(q, t)
        .addScaledVector(
          side,
          Math.sin(Math.PI * t) *
            (Math.sin(12 * t + bend) * 6 + Math.cos(44 * t) * 1.1),
        );
      center.y = height(center.x, center.z) + 0.54;
      if (last) total += last.distanceTo(center);
      last = center;
      const r = 0.38 + 0.56 * Math.cos(Math.PI * t) ** 6;
      for (let j = 0; j <= 6; j++) {
        const angle = (j * Math.PI) / 3;
        const pos = center.clone().addScaledVector(side, r * Math.cos(angle));
        pos.y += r * Math.sin(angle);
        v.push(...pos.toArray());
        tags.push(total, 0, j / 6);
        if (i && j) {
          const k = v.length / 3 - 1;
          idx.push(k - 1, k - 8, k, k - 8, k - 7, k);
        }
      }
    }
    paths.push({ a, b, total, first, end: v.length / 3 });
    adjacency[a].push([b, total]);
    adjacency[b].push([a, total]);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  geometry.setIndex(idx);
  const timing = new T.Float32BufferAttribute(tags, 3);
  geometry.setAttribute("pathway", timing);
  mesh("ROOT", geometry);
  // Each call can enter the network at a different tree. Store absolute
  // arrival times per vertex so later calls never reroute earlier ones.
  const arrivals = Array.from({ length: capacity / 4 }, (_, i) => {
    const times = new T.BufferAttribute(
      new Float32Array(timing.count * 4).fill(-100),
      4,
    );
    geometry.setAttribute(`arrival${i}`, times);
    return times;
  });
  let slot = 0;
  return function transmit(origin, time) {
    const distances = anchors.map((p) => p.distanceTo(origin));
    const nearest = distances.indexOf(Math.min(...distances));
    // The graph is a tree, so a single traversal gives all arrival times.
    function visit(i, from, d) {
      distances[i] = d;
      for (const [j, cost] of adjacency[i])
        if (j !== from) visit(j, i, d + cost);
    }
    visit(nearest, -1, Math.min(distances[nearest], 175));
    const times = arrivals[Math.floor(slot / 4)];
    for (const { a, b, total, first, end } of paths)
      for (let j = first; j < end; j++) {
        const s = timing.getX(j);
        times.setComponent(
          j,
          slot % 4,
          time + Math.min(distances[a] + s, distances[b] + total - s) / 149,
        );
      }
    times.needsUpdate = true;
    slot = (slot + 1) % capacity;
  };
}
