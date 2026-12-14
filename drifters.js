import { pulseShader } from "./resonance.js";
import * as T from "three";

// A continuous dome curled back on itself at the rim, trailing fine tentacles.
// Anatomy tags: azimuth, meridian, tissue (0 bell, 1 filament, 2 organ).
function bellGeometry() {
  const positions = [],
    tags = [],
    faces = [];
  function sheet(cols, rows, shape) {
    const start = positions.length / 3;
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const [x, y, z, ...tag] = shape(i / cols, j / rows);
        positions.push(x, y, z);
        tags.push(...tag);
        if (i && j) {
          const k = start + j * (cols + 1) + i;
          faces.push(k, k - 1, k - cols - 1, k - 1, k - cols - 2, k - cols - 1);
        }
      }
  }
  sheet(72, 18, (u, v) => {
    const a = u * 2 * Math.PI,
      t = v * 1.9;
    const petal = Math.cos(a * 12 + t * 0.8),
      fold = Math.cos(6 * a - t);
    const r = Math.sin(t) * (0.91 + v * v * (0.063 * petal + 0.06 * fold));
    return [
      r * Math.cos(a),
      0.77 * Math.cos(t) + v ** 4 * (0.11 * petal + 0.08 * fold),
      r * Math.sin(a),
      u,
      v,
      0,
    ];
  });
  sheet(24, 12, (u, v) => {
    const a = u * 2 * Math.PI,
      r = Math.sin(v * Math.PI) * (0.25 + 0.07 * Math.sin(a * 6));
    return [r * Math.cos(a), 0.46 - v * 0.88, r * Math.sin(a), u, v, 2];
  });
  for (let j = 0; j < 18; j++)
    sheet(3, 24, (u, v) => {
      const a = (j * Math.PI) / 9,
        b = a + 0.33 * Math.sin(v * 4 + j),
        long = j % 3 === 0;
      const r =
        (long ? 0.38 : 0.72) * (1 - 0.44 * v) +
        0.096 * Math.sin(a * 7 + v * 10);
      const width = (long ? 0.052 : 0.024) * (1 - 0.86 * v);
      return [
        r * Math.sin(b) + width * Math.cos(u * 6.283),
        -0.095 - v * (long ? 3.5 : 1.62 + Math.cos(a * 4) * 0.6),
        r * Math.cos(b) + width * Math.sin(u * 6.283),
        j / 18,
        v,
        1,
      ];
    });
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("tissue", new T.Float32BufferAttribute(tags, 3));
  g.setIndex(faces);
  return g;
}

export function drifters(scene, uniforms, kind, origin, height, random) {
  if (kind !== 0 && kind !== 5) return;
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `attribute vec3 tissue;uniform float clock,kind;uniform vec3 eye;${pulseShader}
 varying vec3 anatomy,world;varying float response,phase,fade;
 void main(){
  vec4 root=instanceMatrix[3];float seed=instanceMatrix[0].x;
  vec3 center=root.xyz;
  center.xz+=1800.*floor((eye.xz-center.xz)/1800.+.5);
  phase=clock*(.96+seed*.45)+seed*37.;
  center+=vec3(11.*sin(clock*.13+seed*27.),5.*sin(phase*.45),13.*cos(clock*.18+seed*26.));
  response=reaction(center,vec4(-.12,.14,.22,2.1));
  center.y+=response*root.w*.46;
  vec3 p=position;float v=tissue.y;
  float beat=.5+.5*sin(phase+response*.55);
  if(tissue.z==0.){
    p.xz*=1.+.15*beat-.18*v*v*beat;
    p.y+=.16*beat-.28*beat*v*v;
  }else if(tissue.z==1.){
    p.xz+=vec2(.46*sin(phase*.64-v*4.+tissue.x*2.),.23*cos(phase-v*6.+tissue.x*3.))*v;
    p.x+=v*.54;p.y-=.18*beat*(1.-v);
  }
  anatomy=tissue;world=center+p*root.w;
  fade=(1.-smoothstep(560.,855.,distance(eye,center)))*smoothstep(.1,.78,distance(eye,center)/root.w);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`,
    fragmentShader: `uniform float kind,nocturne,twilight,mirrorPass;
 varying vec3 anatomy,world;varying float response,phase,fade;
 void main(){
  if(mirrorPass>.5 && world.y<0.)discard;
  float u=anatomy.x,v=anatomy.y;
  vec3 n=normalize(cross(dFdx(world),dFdy(world)));
  float fresnel=pow(1.-clamp(abs(dot(normalize(cameraPosition-world),n)),0.,1.),2.);
  float vein=pow(.5+.5*cos(75.398*u+v*1.5),12.);
  float band=exp(-abs(v-.93)*75.);
  float ripple=pow(.5+.5*sin(phase*2.-v*7.),6.);
  vec3 edge=kind==0.?vec3(.1,.95,.99):vec3(1.,.27,.66);
  vec3 body=kind==0.?vec3(.055,.25,.54):vec3(.35,.11,.63);
  vec3 glow=mix(edge,vec3(.73,1.,1.),response);
  vec3 color=body+glow*(.18+.68*vein+fresnel*.62+band*1.42+.61*ripple+response*.82);
  float opacity=.31+.26*fresnel+.27*vein+.34*band;
  if(anatomy.z==1.){
   float bead=pow(.5+.5*sin(v*46.-phase*3.+u*9.),9.);
   color=glow*(.66+.87*bead+response)+body*.46;opacity=.86*(1.-v*.55);
  }else if(anatomy.z==2.){color=glow*(1.45+.68*ripple+response);opacity=.81;}
  float fog=exp(-distance(cameraPosition,world)*.0011);
  gl_FragColor=vec4(color*(.69+nocturne*.42+twilight*.24),clamp(opacity*fade*fog,0.,1.));
 }`,
  });
  material.forceSinglePass = true;
  const drift = new T.InstancedMesh(bellGeometry(), material, 55);
  const matrix = new T.Matrix4();
  for (let i = 0; i < drift.count; i++) {
    const group = Math.floor(i / 5),
      child = i % 5;
    const x =
      origin.x +
      (group === 0 ? -83 : Math.cos(group * 2.4) * (190 + group * 60)) +
      (child ? random() - 0.5 : 0) * 122;
    const z =
      origin.z +
      (group === 0 ? -191 : Math.sin(group * 2.4) * (190 + group * 60)) +
      (child ? random() - 0.5 : 0) * 110;
    const size = child ? 3 + random() * 6 : 13 + random() * 6;
    const y = Math.max(
      height(x, z) + size * 2.85,
      origin.y +
        (group === 0 ? 22 : group * 6) +
        (child ? random() - 0.5 : 0) * 59,
    );
    matrix.identity();
    matrix.setPosition(x, y, z);
    matrix.elements[15] = size;
    matrix.elements[0] = random();
    drift.setMatrixAt(i, matrix);
  }
  drift.frustumCulled = false;
  drift.renderOrder = 1;
  scene.add(drift);
  return drift;
}
