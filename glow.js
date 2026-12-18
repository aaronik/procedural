import * as T from "three";

// The landscape shaders already return display-referred colors. Work in
// their native space and compress the added light only near white.
export function glowPass(renderer, world, uniforms) {
  const capable = renderer.extensions.has("EXT_color_buffer_float");
  const source = new T.WebGLRenderTarget(1, 1, {
    type: capable ? T.HalfFloatType : T.UnsignedByteType,
    samples: capable ? 2 : 0,
  });
  const layers = Array.from(
    { length: 5 },
    () => new T.WebGLRenderTarget(1, 1, { depthBuffer: false }),
  );
  const vertexShader = `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
  const camera = new T.Camera();
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  quad.material.dispose();
  const params = {
    image: { value: null },
    dx: { value: new T.Vector2() },
    first: { value: 0 },
    night: uniforms.nocturne,
    dusk: uniforms.twilight,
    volcanic: { value: world.kind === 3 ? 1 : 0 },
  };
  layers.forEach((layer, i) => (params["blur" + i] = { value: layer.texture }));
  function pass(fragmentShader) {
    return new T.ShaderMaterial({
      uniforms: params,
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
    });
  }
  const down =
    pass(`varying vec2 v;uniform sampler2D image;uniform vec2 dx;uniform float first,night,dusk,volcanic;
  vec3 sampleLight(vec2 p){
    vec3 c=texture2D(image,p).rgb;
    if(first<.5)return c;
    float peak=max(c.r,max(c.g,c.b));
    float sat=peak-min(c.r,min(c.g,c.b));
    float threshold=.84-.32*night-.075*dusk;
    float luminous=smoothstep(threshold,threshold+.45,peak+sat*.27);
    return min(c,vec3(2.2))*luminous*(.55+.45*smoothstep(.12,.44,sat));
  }
  void main(){
    vec2 d=dx*.75;
    vec3 c=sampleLight(v)*4.;
    c+=sampleLight(v+d)+sampleLight(v-d)+sampleLight(v+vec2(d.x,-d.y))+sampleLight(v+vec2(-d.x,d.y));
    gl_FragColor=vec4(c*.125,1.);
  }`);
  const combine =
    pass(`varying vec2 v;uniform sampler2D image,blur0,blur1,blur2,blur3,blur4;
  uniform float night,dusk,volcanic;
  vec3 soft(sampler2D img){vec2 q=.82/vec2(textureSize(img,0));return .25*(texture2D(img,v+q).rgb+texture2D(img,v-q).rgb+texture2D(img,v+vec2(q.x,-q.y)).rgb+texture2D(img,v+vec2(-q.x,q.y)).rgb);}
  void main(){
    vec3 base=max(texture2D(image,v).rgb,vec3(0.));
    vec3 halo=.12*soft(blur0)+.22*soft(blur1)+.32*soft(blur2)+.32*soft(blur3)+.28*soft(blur4);
    float intensity=mix(.17+.56*night+.15*dusk,.38,volcanic);
    vec3 color=base+halo*intensity*(1.-clamp(base*.69,0.,1.));
    vec3 above=max(vec3(0.),color-.83);
    color=min(color,vec3(.83))+above/(1.+5.9*above);
    gl_FragColor=vec4(color,1.);
  }`);
  return {
    resize(w, h, multisample = true) {
      const samples = capable && multisample ? 2 : 0;
      if (samples !== source.samples) {
        source.dispose();
        source.samples = samples;
      }
      source.setSize(w, h);
      for (const layer of layers) {
        w = Math.max(1, w >> 1);
        h = Math.max(1, h >> 1);
        layer.setSize(w, h);
      }
    },
    render(scene, view) {
      renderer.setRenderTarget(source);
      renderer.render(scene, view);
      quad.material = down;
      let input = source;
      for (const layer of layers) {
        params.first.value = Number(input === source);
        params.dx.value.set(1 / input.width, 1 / input.height);
        params.image.value = input.texture;
        renderer.setRenderTarget(layer);
        renderer.render(quad, camera);
        input = layer;
      }
      params.image.value = source.texture;
      quad.material = combine;
      renderer.setRenderTarget(null);
      renderer.render(quad, camera);
    },
    dispose() {
      source.dispose();
      layers.forEach((t) => t.dispose());
      quad.geometry.dispose();
      down.dispose();
      combine.dispose();
    },
  };
}
