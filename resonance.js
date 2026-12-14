import * as T from "three";

export const capacity = 32;
// Particle systems and landscape shaders share the same list and travel speed.
export const pulseShader = `
uniform vec4 pulses[${capacity}];
uniform int pulseCount;
float reaction(vec3 p,vec4 envelope){
 float response=0.;
 for(int i=0;i<pulseCount;i++){
   vec4 wave=pulses[i];
   float age=clock-wave.w-distance(p,wave.xyz)/108.;
   response=max(response,smoothstep(envelope.x,envelope.y,age)*(1.-smoothstep(envelope.z,envelope.w,age)));
 }
 return response;
}`;

// Keep newest first so expired calls can be dropped from the end. Recycle
// vectors rather than allocating new GPU uniform arrays during rapid taps.
export function resonance(uniforms, camera) {
  const trail = Array.from({ length: 10 }, () => new T.Vector4(0, 0, 0, -100));
  const pulses = Array.from(
    { length: capacity },
    () => new T.Vector4(0, 0, 0, -100),
  );
  const calls = { pulses, count: 0 };
  uniforms.trail = { value: trail };
  uniforms.pulses = { value: pulses };
  uniforms.pulseCount = { value: 0 };
  let prevTime = -1;
  function sing() {
    const p = camera.position;
    const wave = pulses.pop();
    wave.set(p.x, p.y, p.z, uniforms.clock.value);
    pulses.unshift(wave);
    uniforms.pulseCount.value = calls.count = Math.min(
      capacity,
      calls.count + 1,
    );
    return wave;
  }
  function update(time) {
    while (calls.count && time - pulses[calls.count - 1].w > 8) calls.count--;
    uniforms.pulseCount.value = calls.count;
    const p = camera.position;
    if (time - prevTime > 0.31) {
      for (let i = trail.length - 1; i > 0; i--) trail[i].copy(trail[i - 1]);
      prevTime = time;
    }
    trail[0].set(p.x, p.y, p.z, time);
  }
  return { sing, update, calls };
}
