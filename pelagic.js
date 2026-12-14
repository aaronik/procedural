import { pulseShader } from "./resonance.js";
import * as T from "three";

export const isOcean = (kind) => kind === 0 || kind === 7;
// The arrival shelf opens onto a winding fault. Use the same cross-section
// in the CPU clearance sampler and in the GPU elevation function.
export function seabed(raw, x, z, kind) {
  const shelf = 1 - T.MathUtils.smoothstep(Math.hypot(x, z * 0.54), 65, 145);
  const channel = x - 32 * Math.sin(z * 0.014);
  const drop =
    (kind === 7 ? 225 : 112) *
    (1 - T.MathUtils.smoothstep(Math.abs(channel), 12, 59)) *
    T.MathUtils.smoothstep(z, 83, 216) *
    (1 - T.MathUtils.smoothstep(z, 630, 838));
  return (
    Math.min(
      raw,
      T.MathUtils.lerp(
        raw,
        -40 + 6 * Math.sin(x * 0.18) + 3 * Math.sin(z * 0.27),
        shelf,
      ),
    ) - drop
  );
}
function coral(random, kelp) {
  const points = [],
    tags = [],
    indices = [];
  function stem(start, axis, len, radius, level, angle) {
    const side = new T.Vector3(Math.cos(angle), 0, Math.sin(angle));
    const end = start.clone().addScaledVector(axis, len);
    const rings = kelp ? 14 : 4,
      around = kelp ? 3 : 5;
    const right = new T.Vector3().crossVectors(side, axis).normalize();
    side.crossVectors(axis, right).normalize();
    for (let j = 0; j <= rings; j++) {
      const t = j / rings,
        base = start
          .clone()
          .lerp(end, t)
          .addScaledVector(side, 0.1 * len * Math.sin(Math.PI * t));
      for (let k = 0; k <= around; k++) {
        let u = k / around,
          a = u * Math.PI * 2;
        let r = radius * (kelp ? Math.sin(t * Math.PI) ** 0.54 : 1 - t * 0.37);
        const pt = base
          .clone()
          .addScaledVector(side, r * (kelp ? u * 2 - 1 : Math.sin(a)))
          .addScaledVector(
            right,
            r * (kelp ? 0.21 * Math.sin(u * 3.14) : Math.cos(a)),
          );
        points.push(...pt.toArray());
        tags.push(t, level, u);
        const i = points.length / 3 - 1;
        if (j && k)
          indices.push(
            i,
            i - around - 1,
            i - 1,
            i - 1,
            i - around - 1,
            i - around - 2,
          );
      }
    }
    if (level > 0)
      for (const sign of [-1, 1]) {
        const direction = axis
          .clone()
          .addScaledVector(side, sign * (0.44 + random() * 0.53))
          .addScaledVector(right, (random() - 0.5) * 0.74);
        direction.y = Math.abs(direction.y) + 0.24;
        direction.normalize();
        stem(
          end,
          direction,
          len * (0.63 + random() * 0.23),
          radius * 0.68,
          level - 1,
          angle + random() * 1.9,
        );
      }
  }
  for (let j = 0; j < (kelp ? 8 : 3); j++) {
    let a = j * 2.4;
    const r = kelp ? 0.18 : 0.36;
    stem(
      new T.Vector3(),
      new T.Vector3(r * Math.cos(a), 0.75 + random() * 0.22, r * Math.sin(a)),
      kelp ? 0.95 : 0.34,
      kelp ? 0.06 : 0.052,
      kelp ? 0 : 3,
      a,
    );
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setAttribute("reef", new T.Float32BufferAttribute(tags, 3));
  g.setIndex(indices);
  return g;
}
function fish() {
  const shell = new T.SphereGeometry(1, 12, 8);
  shell.scale(0.21, 0.34, 0.91);
  const p = Array.from(shell.attributes.position.array),
    index = Array.from(shell.index.array);
  function fin(a, b, c) {
    const n = p.length / 3;
    p.push(...a, ...b, ...c);
    index.push(n, n + 1, n + 2);
  }
  for (const sign of [-1, 1]) {
    fin([0, 0, 0.71], [0, sign * 0.44, 1.36], [0, 0, 1.09]);
    fin([0, 0.23, -0.24], [0, 0.55, 0.26], [0, 0.23, 0.58]);
    fin(
      [sign * 0.155, 0, -0.33],
      [sign * 0.52, -0.13, 0.21],
      [sign * 0.15, -0.08, 0.27],
    );
  }
  shell.dispose();
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setIndex(index);
  return g;
}
export function reef(mesh, random) {
  const mat = new T.Matrix4();
  const population = [];
  for (const kelp of [false, true]) {
    const garden = mesh(
      kelp ? "KELP" : "CORAL",
      coral(random, kelp),
      kelp ? 515 : 720,
    );
    population.push(garden);
    for (let i = 0; i < garden.count; i++) {
      mat.makeRotationY(random() * 6.283);
      mat.setPosition(
        random() * 245,
        kelp ? 4 + random() * 15 : 3 + random() ** 1.4 * 14,
        random() * 245,
      );
      mat.elements[15] = random();
      garden.setMatrixAt(i, mat);
    }
  }
  const school = mesh("FISH", fish(), 1260);
  population.push(school);
  for (let i = 0; i < school.count; i++) {
    const group = Math.floor(i / 35);
    mat.identity();
    mat.setPosition(
      group < 5 ? (group - 2) * 8 : (((group * 0.618) % 1) - 0.5) * 207,
      group < 5 ? -23 - group * 2 : -14 - (group % 8) * 8,
      group < 5 ? -37 - 9 * group : (((group * 0.414) % 1) - 0.5) * 214,
    );
    mat.elements[0] = 0.36 + random() * 0.87;
    mat.elements[1] = random();
    mat.elements[2] = random();
    mat.elements[3] = group;
    school.setMatrixAt(i, mat);
  }
  return population;
}

// Plankton in a gently rising water column. Particle positions are stable in
// world space and each cell wraps only after it has faded out of view.
export function plankton(scene, uniforms, random) {
  const points = new Float32Array(3400 * 3);
  for (let j = 0; j < points.length; j++) points[j] = random() * 82;
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `uniform float clock;${pulseShader}varying float alpha;varying float response;
 void main(){vec3 p=position+vec3(sin(clock*.34+position.y),clock*.42,clock*.17);
 vec3 d=mod(p-cameraPosition+41.,82.)-41.;
 vec3 world=cameraPosition+d;
 response=0.;
 for(int i=0;i<pulseCount;i++){
   float age=clock-pulses[i].w-distance(world,pulses[i].xyz)/108.;
   response=max(response,exp(-abs(age)*3.));
 }
 float l=length(d);alpha=smoothstep(1.,7.,l)*(1.-smoothstep(24.,40.,l))*smoothstep(.2,3.,-world.y)*(.46+.33*sin(clock+position.x));
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 gl_PointSize=clamp((73.+response*106.)/max(l,.1),1.,11.);}`,
    fragmentShader: `varying float alpha,response;void main(){float r=distance(gl_PointCoord,vec2(.5));gl_FragColor=vec4(mix(vec3(.31,.88,.92),vec3(1.,.51,.23),response),alpha*exp(-r*r*38.));}`,
  });
  const obj = new T.Points(geometry, material);
  obj.frustumCulled = false;
  scene.add(obj);
  return obj;
}
