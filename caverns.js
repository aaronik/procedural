import * as T from "three";

export const names = [
  "Tidal cathedral",
  "Sunstone canyon",
  "Sapphire crevasse",
  "Magma tubes",
  "Root sanctuary",
  "Prism hollows",
  "Rain galleries",
  "Pearl grotto",
  "Halite cloister",
];
// A continuous channel, open at both ends. Both the flight clearance sampler
// and the rendered surface use this same cross section.
export function canyonFloor(y, x, z) {
  const d = Math.max(Math.abs(x) - 35, -z - 18, z - 1120);
  const lower = -11 + 4 * Math.sin(z * 0.023) + 2 * Math.sin(x * 0.07);
  return T.MathUtils.lerp(
    Math.min(lower, y),
    y,
    T.MathUtils.smoothstep(d, 0, 87),
  );
}
export function caverns(mesh, region, origin, random) {
  const { kind } = region;
  const pts = [],
    faces = [];
  const variation = random() * 6.283;
  const longitudinal = 340,
    around = 168;
  const windows = [
    [0.24, 0.51, 0.039, 0.095],
    [0.49, 0.426, 0.056, 0.074],
    [0.714, 0.564, 0.044, 0.095],
    [0.83, 0.39, 0.023, 0.065],
  ];
  function hole(t, u) {
    return windows.some(
      ([z, a, len, arc]) =>
        ((t - z) / len) ** 2 + ((u - a) / arc) ** 2 <
        1 + 0.09 * Math.sin(87 * u + 34 * t),
    );
  }
  function vault(t, u, outer = false) {
    let a = (u - 0.5) * 3.84;
    const depth = 58 + 1048 * t;
    const bend = 14 * Math.sin(13 * t + variation) + 5 * Math.sin(35 * t);
    const ribs = Math.pow(
      0.5 + 0.5 * Math.cos(t * 91 + 0.91 * Math.sin(a * 3)),
      5,
    );
    const folds =
      6 * Math.cos(a * 10 + t * 18) +
      3.4 * Math.sin(a * 24 + t * 33) +
      1.1 * Math.cos(a * 69 + t * 113);
    let r =
      111 + 15 * Math.sin(t * 16) + 9 * Math.cos(t * 53) + folds - 12 * ribs;
    if (kind === 1) r += 9 * Math.sin(19 * a + Math.sin(t * 19));
    if (kind === 4) r += 7 * Math.sin(a * 7 + t * 26 + variation);
    if (kind === 0) r += 6 * Math.cos(a * 11 + t * 18 + variation);
    if (kind === 3) r += 9 * Math.sin(t * 12 + a * 6 + variation);
    if (kind === 2 || kind === 5) r += 4 * Math.abs(Math.sin(21 * a + 12 * t));
    if (outer) r += 43 + 12 * Math.cos(t * 70) + 5 * Math.sin(13 * a);
    const x = bend + r * Math.sin(a);
    const y =
      12 +
      (kind === 3 ? 1.04 : 1.16) * r * Math.cos(a) +
      4 * Math.sin(t * 83 + a * 3);
    return [
      origin.x + x,
      y,
      origin.z - depth + Math.cos(a * 4) * 9 + Math.sin(13 * a + 8 * t) * 3,
    ];
  }
  const stride = around + 1,
    layer = (longitudinal + 1) * stride;
  for (let outer = 0; outer < 2; outer++)
    for (let j = 0; j <= longitudinal; j++)
      for (let i = 0; i <= around; i++) {
        pts.push(...vault(j / longitudinal, i / around, outer));
      }
  const quad = (a, b, c, d) => faces.push(a, b, d, b, c, d);
  const open = (j, i) =>
    j < 0 ||
    j >= longitudinal ||
    i < 0 ||
    i >= around ||
    hole((j + 0.5) / longitudinal, (i + 0.5) / around);
  for (let j = 0; j < longitudinal; j++)
    for (let i = 0; i < around; i++) {
      if (open(j, i)) continue;
      const a = j * stride + i,
        b = a + 1,
        c = b + stride,
        d = c - 1;
      quad(a, b, c, d);
      quad(a + layer, d + layer, c + layer, b + layer);
      if (open(j - 1, i)) quad(a, a + layer, b + layer, b);
      if (open(j + 1, i)) quad(c, c + layer, d + layer, d);
      if (open(j, i - 1)) quad(d, d + layer, a + layer, a);
      if (open(j, i + 1)) quad(b, b + layer, c + layer, c);
    }
  const shell = new T.BufferGeometry();
  shell.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  shell.setIndex(faces);
  mesh("BRIDGE", shell);
  // Mineral teeth at the ceiling and walls; leave a central flight lane.
  const tooth = new T.CylinderGeometry(0.018, 1, 1, kind === 2 ? 6 : 11, 12);
  const pos = tooth.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const h = pos.getY(i) + 0.5;
    const scale =
      (1 - 0.34 * Math.sin(h * Math.PI)) *
      (0.92 + random() * 0.14 + 0.09 * Math.sin(h * 22));
    pos.setXYZ(i, pos.getX(i) * scale, h, pos.getZ(i) * scale);
  }
  const teeth = mesh("DRIP", tooth, 2140),
    mat = new T.Matrix4();
  for (let i = 0; i < teeth.count; i++) {
    let t, u;
    do {
      t = random();
      u = 0.14 + random() * 0.72;
    } while (hole(t, u));
    let [x, y, z] = vault(t, u);
    const up = i % 5 === 0 && Math.abs(x - origin.x) > 64;
    const width = 1.2 + random() ** 3 * 8.7;
    let h = width * (2.7 + random() * 4.1);
    if (Math.abs(x - origin.x) < 52) h = Math.min(h, Math.max(7, y - 69));
    mat.makeRotationZ((up ? 0 : Math.PI) + (random() - 0.5) * 0.32);
    mat.scale(new T.Vector3(width, h, width * (0.65 + 0.5 * random())));
    mat.setPosition(x, up ? -8 : y + width * 0.59, z);
    teeth.setMatrixAt(i, mat);
  }
}

// Approximate scattered light by depth testing slices inside each shaft. No billboard starbursts or camera-facing light cones.
export function shafts(scene, uniforms) {
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    vertexShader: `uniform vec2 entry;varying vec3 point;varying vec3 source;
 void main(){
  source=vec3(entry.x,0.,entry.y)+instanceMatrix[3].xyz;
  point=mat3(instanceMatrix)*position+source;
  point.y+=72.5;point.z+=(float(gl_InstanceID%23)-11.)*3.5;
  gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
 }`,
    fragmentShader: `uniform float kind,clock,nocturne,twilight;uniform sampler2D field;
 varying vec3 point,source;
 void main(){
  vec3 rel=point-source;float y=rel.y/145.;
  vec3 view=normalize(point-cameraPosition);
  float edge=length(rel.xz)/41.;
  float weight=pow(max(0.,1.-edge*edge),2.)*smoothstep(0.,.21,y)*(1.-smoothstep(.74,1.,y));
  float streak=texture2D(field,rel.xz*.012+clock*.001).r;
  vec3 tint=mix(vec3(.94,.8,.49),vec3(.27,.54,1.),nocturne);
  if(kind==3.)tint=vec3(1.,.23,.05);
  if(kind==4.)tint=mix(vec3(.58,.91,.42),vec3(.06,.84,.66),nocturne);
  gl_FragColor=vec4(tint,weight*(.013+.032*streak)*smoothstep(0.,29.,distance(point,cameraPosition)));
 }`,
  });
  material.forceSinglePass = true;
  const sheets = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    material,
    4 * 23,
  );
  const matrix = new T.Matrix4();
  // A stack of thin vertical slices through each opening.
  [
    [0, -309],
    [-37, -572],
    [23, -806],
    [-59, -927],
  ].forEach(([x, z], i) => {
    for (let j = 0; j < 23; j++) {
      matrix.makeScale(82, 145, 1);
      matrix.setPosition(x, 0, z);
      const k = i * 23 + j;
      sheets.setMatrixAt(k, matrix);
    }
  });
  sheets.frustumCulled = false;
  scene.add(sheets);
  return sheets;
}
