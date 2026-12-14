import * as T from "three";

// Find exits in low areas or along the waterline rather than intersecting
// the mountains. Each vent is a persistent world-space source.
export function vents(scene, uniforms, world, origin, height, rand) {
  const kind = world.kind;
  if (![1, 2, 3].includes(kind)) return;
  const sources = [],
    attributes = [];
  for (let i = 0; i < 26; i++) {
    const side = i % 2 ? 1 : -1;
    let best = Infinity,
      source;
    for (let j = 0; j < 90; j++) {
      const x =
        origin.x + (i < 2 ? side * (78 + rand() * 110) : (rand() - 0.5) * 3400);
      const z =
        origin.z + (i < 2 ? -176 - rand() * 270 : (rand() - 0.5) * 3400);
      const y = height(x, z);
      const score = kind === 2 ? Math.abs(y - 6) : Math.abs(y + 27);
      if (score < best) {
        source = [x, Math.max(0, y) - 1, z];
        best = score;
      }
    }
    const scale = (i === 0 ? 1 : 0.39 + 0.71 * rand()) / Math.sqrt(world.g);
    const count = kind === 3 ? 265 : 110;
    for (let j = 0; j < count; j++) {
      sources.push(...source, scale);
      attributes.push(rand(), rand(), rand(), j / count);
    }
  }
  const geometry = new T.InstancedBufferGeometry();
  geometry.copy(new T.PlaneGeometry(1, 1));
  geometry.setAttribute(
    "vent",
    new T.InstancedBufferAttribute(new Float32Array(sources), 4),
  );
  geometry.setAttribute(
    "jitter",
    new T.InstancedBufferAttribute(new Float32Array(attributes), 4),
  );
  geometry.instanceCount = sources.length / 4;
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `uniform float clock,wind,kind,gravity;
   attribute vec4 vent,jitter;
   varying vec2 vUv;varying float intensity,heat,age;
   void main(){
    vec3 center=vent.xyz;
    float seed=vent.x*.12+vent.z*.47;
    float beat=.5+.5*sin(seed+clock*.66);
    float t=fract(clock*(.083+jitter.y*.05)+jitter.x);
    float a=jitter.z*6.283;
    float size=1.;float scale=vent.w;
    intensity=1.;heat=0.;
    if(kind==1.){
      // Funnel bends downwind while dust expands at its base and crown.
      float spin=a+t*21.+clock*.88;
      float radius=(6.+24.*t*t+19.*exp(-t*19.))*(.43+jitter.y);
      center+=scale*vec3(radius*cos(spin)+wind*t*t*84.+t*12.*sin(seed+t*9.+clock*.71),t*289.,radius*sin(spin));
      size=scale*(18.+t*39.+jitter.y*22.);intensity=.48;
    }else if(kind==2.){
      float h=t*(137.+beat*36.);
      center+=scale*vec3(cos(a)*t*24.+wind*t*t*93.,h,sin(a)*t*27.);
      size=scale*(5.+t*48.); intensity=.39*(.64+beat);
    }else if(jitter.w<.74){
      // Ballistic fragments follow the same gravity used by precipitation.
      t=fract(clock*(.22+jitter.y*.054)*sqrt(gravity)+jitter.x);
      float height=scale*(22.+117.*beat)*(.33+.67*jitter.z);
      float radius=scale*t*(9.+jitter.y*46.);
      center+=vec3(cos(a)*radius,4.*height*t*(1.-t),sin(a)*radius);
      size=scale*(4.+9.*(1.-t)*jitter.y);heat=1.;
    }else{
      center+=scale*vec3(cos(a)*t*42.+wind*t*t*192.,t*370.,sin(a)*t*38.);
      size=scale*(31.+t*104.);intensity=.37;
    }
    vec4 view=viewMatrix*vec4(center,1.);
    intensity*=(1.-smoothstep(930.,1920.,length(view.xyz)))*smoothstep(3.,64.,-view.z)*(1.-smoothstep(.6,1.,t));
    view.xy+=position.xy*size;
    gl_Position=projectionMatrix*view;vUv=uv;age=t;
   }`,
    fragmentShader: `uniform float kind,nocturne,twilight;uniform sampler2D field;
   varying vec2 vUv;varying float intensity,heat,age;
   void main(){
    vec2 p=vUv-.5;float r=length(p);
    if(r>.5||intensity<.001)discard;
    vec3 col=kind==1.?vec3(.91,.51,.24):kind==2.?vec3(.81,.96,1.):vec3(.154,.095,.092);
    col*=1.-.51*nocturne-.26*twilight;
    float grain=texture2D(field,p*.096+age*.05).g;
    if(kind==3.)col+=vec3(.81,.112,.01)*exp(-age*6.)*grain;
    float opacity=(1.-smoothstep(.07,.5,r))*intensity*grain;
    if(heat>.5){
      col=mix(vec3(1.78,.31,.016),vec3(2.,1.4,.62),exp(-r*14.)*(1.-age));
      opacity=intensity*(1.-smoothstep(.04,.16,r)+.38*exp(-r*7.));
    }
    gl_FragColor=vec4(col,opacity);
   }`,
  });
  const plume = new T.Mesh(geometry, mat);
  plume.frustumCulled = false;
  plume.renderOrder = 2;
  scene.add(plume);
  return plume;
}
