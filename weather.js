import { pulseShader } from "./resonance.js";
import * as T from "three";
// Depth-tested particles in a wrapping volume. Simulate falling snow, rain,
// airborne sand or volcanic embers without moving thousands of objects in JS.
export function weather(scene, uniforms, kind, rand) {
  if (kind === 5 || kind === 8) return;
  const points = new Float32Array((kind === 4 ? 12500 : 5200) * 3);
  for (let i = 0; i < points.length; i++) points[i] = rand() * 96;
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.BufferAttribute(points, 3));
  const mat = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `uniform float clock,gravity,kind,wind,storm; ${pulseShader}
 varying float opacity,glint;
 void main(){
 float drift=sin(position.z*5.+clock*.91);float speed=((kind==4.||kind==6.)?24.:kind==2.?3.:kind==3.?-2.:.65)*sqrt(gravity);
 vec3 p=position+vec3(clock*wind*9.+drift,-clock*speed,drift*2.+clock*1.7);
 p=mod(p-cameraPosition+48.,96.)-48.;
 if(kind==0.||kind==7.)p.y=mod(p.y+clock*4.,4.)-cameraPosition.y;
 vec4 eye=viewMatrix*vec4(cameraPosition+p,1.);
 opacity=(1.-smoothstep(23.,47.,length(p)))*smoothstep(.8,6.,-eye.z)*smoothstep(0.,5.,p.y+cameraPosition.y)*(kind==0.?.42:storm);
 glint=0.;
 if(kind==2.&&pulseCount>0){
  glint=reaction(cameraPosition+p,vec4(-.04,.045,.11,.36));
  opacity*=1.+1.6*glint;
 }
 gl_Position=projectionMatrix*eye;
 gl_PointSize=clamp(((kind==4.||kind==6.)?211.:kind==2.?62.+96.*glint:32.)/max(.5,-eye.z),1.,(kind==4.||kind==6.)?23.:6.);
 }`,
    fragmentShader: `uniform float kind;varying float opacity,glint;
 void main(){vec2 q=gl_PointCoord-.5;vec3 tint=vec3(.86,.94,1.);
 if(kind==4.||kind==6.)q.x=(q.x-.3*q.y)*6.;
 if(kind==2.)tint=mix(tint,vec3(.16,1.,.96),glint);
 if(kind==1.)tint=vec3(1.,.64,.32);
 if(kind==3.)tint=vec3(1.,.39,.06);
 float a=(1.-smoothstep(.02,.5,length(q)))*opacity;
 gl_FragColor=vec4(tint,a*((kind==4.||kind==6.)?.46:1.));}`,
  });
  const obj = new T.Points(geo, mat);
  obj.frustumCulled = false;
  scene.add(obj);
  return obj;
}

// Faint wind-borne pollen in the foreground; the surrounding air responds
// briefly after the pulse passes, even when there is no plant in view.
export function pollen(scene, uniforms, kind, rand) {
  if (![0, 4, 5, 6, 7].includes(kind)) return;
  const points = new Float32Array(1740 * 3);
  for (let i = 0; i < points.length; i++) points[i] = rand() * 116;
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.BufferAttribute(points, 3));
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `uniform float kind,clock,wind,nocturne,twilight;${pulseShader} varying vec3 color; varying float opacity;
 void main(){
  float a=position.x+clock*.8;
  vec3 q=position+vec3(clock*wind*1.7+sin(a),clock*.32+sin(a+position.z),cos(a*.84));
  vec3 d=mod(q-cameraPosition+58.,116.)-58.;
  float dist=length(d);
  float burst=reaction(d+cameraPosition,vec4(-.08,.14,.22,1.44));
  d+=d/max(.01,dist)*max(0.,7.-dist)*.6;
  d.y+=2.7*burst;
  float rhythm=.5+.5*sin(a*1.8+position.y);
  opacity=smoothstep(1.,5.,dist)*(1.-smoothstep(33.,57.,dist))*(.09+.32*twilight+.7*nocturne+burst)*(.13+.87*rhythm*rhythm);
  opacity*=smoothstep(0.,8.,d.y+cameraPosition.y)*(1.-smoothstep(117.,256.,cameraPosition.y));
  vec4 view=viewMatrix*vec4(cameraPosition+d,1.);
  gl_Position=projectionMatrix*view;
  gl_PointSize=clamp((117.+150.*burst)/max(1.,-view.z),2.,19.);
  color=kind==5.?mix(vec3(.92,.24,.81),vec3(.23,.87,1.),rhythm):(kind==4.||kind==6.)?vec3(1.,.74,.18):vec3(.14,.68,1.);
 }`,
    fragmentShader: `varying float opacity;varying vec3 color;
 void main(){float r=distance(gl_PointCoord,vec2(.5));gl_FragColor=vec4(color,opacity*(exp(-r*r*78.)+.23*exp(-r*r*13.)));}`,
  });
  const dust = new T.Points(geometry, material);
  dust.frustumCulled = false;
  dust.renderOrder = 4;
  scene.add(dust);
  return dust;
}
