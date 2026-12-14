import * as T from "three";
import native from "./native.glsl?raw";
import { catalogue, localSpecies } from "./catalog.js";
import { specimen } from "./specimen.js";
import { pigments } from "./population.js";
import { climate } from "../geology.js";
import "./guide.css";

const key = "astra.sightings.v1";
export function fieldGuide(dialog, content) {
  const seen = new Set();
  try {
    const data = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(data))
      for (const i of data)
        if (Number.isInteger(i) && i >= 0 && i < 180) seen.add(i);
  } catch {}
  let closePreview;
  function record(s) {
    if (!s || seen.has(s.id)) return false;
    seen.add(s.id);
    try {
      localStorage.setItem(key, JSON.stringify([...seen]));
    } catch {}
    return true;
  }
  function clean() {
    closePreview?.();
    closePreview = null;
    dialog.classList.remove("fieldGuide");
  }
  dialog.addEventListener("close", () => {
    if (!dialog.open) clean();
  });
  function open(worlds, index, flight, observe) {
    clean();
    dialog.classList.add("fieldGuide");
    const here = flight?.region;
    let planet = index,
      zone = here?.zone ?? 0,
      selected = flight?.subject?.guild ?? 0;
    content.innerHTML = `<div class="label">Field guide</div><h2 id="lineage"></h2>
  <div class="filters"><select aria-label="Planet" id="guideWorld"></select><select aria-label="Region" id="guideZone"></select></div>
  <div class="plates"><div id="speciesList"></div><section><div id="plate"><canvas aria-label="Rotating specimen. Drag to rotate."></canvas><small id="plateId"></small></div>
  <h3 id="speciesName"></h3><div id="family"></div><p id="note"></p><button id="watch"></button></section></div>
  <div id="observations"></div>`;
    const find = (id) => content.querySelector("#" + id);
    const canvas = content.querySelector("canvas");
    const worldSelect = find("guideWorld"),
      zoneSelect = find("guideZone");
    worlds.forEach((w, i) => worldSelect.add(new Option(w.name, i)));
    worldSelect.value = index;
    const viewer = plate(canvas);
    closePreview = viewer.dispose;
    function pick(i) {
      selected = i;
      const s = localSpecies(planet, zone)[i];
      viewer.show(s);
      [...find("speciesList").children].forEach((item, j) =>
        item.setAttribute("aria-pressed", j === i),
      );
      find("speciesName").textContent = s.name;
      find("family").textContent =
        s.family +
        " · " +
        {
          fly: "Aerial",
          float: "Drifter",
          root: "Rooted",
          reef: "Reef",
          swim: "Aquatic",
          walk: "Ground",
          skim: "Waterline",
          spin: "Rotating",
          coil: "Undulating",
        }[s.mode];
      find("note").textContent = s.habit;
      find("plateId").textContent =
        `№ ${String(s.id + 1).padStart(3, "0")} / 180`;
      const active = here && planet === index && zone === here.zone;
      const matching = active && s.marine === flight.depth > 0;
      const watch = find("watch");
      watch.textContent =
        flight?.subject?.id === s.id
          ? "Return to flight"
          : matching
            ? "Observe in habitat →"
            : s.marine
              ? "Visit reef and observe →"
              : "Visit habitat and observe →";
      watch.onclick = () => {
        dialog.close();
        observe(s);
      };
    }
    function list() {
      const species = localSpecies(planet, zone);
      find("lineage").textContent = species[0].lineage;
      find("speciesList").replaceChildren(
        ...species.map((s, i) => {
          const button = document.createElement("button");
          button.innerHTML = `<span>${s.name}</span><small>${seen.has(s.id) ? "✓ Sighted" : s.marine ? "Below water" : s.family}</small>`;
          button.onclick = () => pick(i);
          return button;
        }),
      );
      find("observations").textContent =
        `${catalogue[planet].filter((s) => seen.has(s.id)).length} / 20 sighted on ${worlds[planet].name}  ·  ${seen.size} / 180 in your collection`;
      pick(selected);
    }
    function regions() {
      zoneSelect.replaceChildren(
        ...[0, 1, 2, 3].map(
          (i) => new Option(climate(worlds[planet], i).name, i),
        ),
      );
      zoneSelect.value = zone;
      list();
    }
    worldSelect.onchange = () => {
      planet = Number(worldSelect.value);
      zone = planet === index && here ? here.zone : 0;
      selected = 0;
      regions();
    };
    zoneSelect.onchange = () => {
      zone = Number(zoneSelect.value);
      selected = 0;
      list();
    };
    if (!dialog.open) dialog.showModal();
    regions();
    dialog.scrollTop = 0;
  }
  return { open, record };
}

// One dedicated WebGL context reused for every specimen, including animated
// flight and swimming joints. It never overwrites the live flight framebuffer.
let renderer;
function plate(canvas) {
  if (!renderer) {
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true, canvas });
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
  } else {
    canvas.replaceWith(renderer.domElement);
    canvas = renderer.domElement;
  }
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(35, 1, 0.05, 80);
  camera.position.set(0, 0.37, 4);
  camera.lookAt(0, 0, 0);
  const uniforms = Object.fromEntries(
    Object.entries({
      clock: 0,
      journey: 0,
      nocturne: 0.55,
      twilight: 0,
      eye: camera.position,
      lightDir: new T.Vector3(0.34, 0.79, 0.52),
    }).map(([k, value]) => [k, { value }]),
  );
  const material = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms,
    defines: { NATIVE: 1, PLATE: 1 },
    vertexShader: `#define VERT
 uniform float journey,clock;uniform vec3 eye;varying vec3 wp;
 ${native}
 void main(){wp=nativePosition();gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
    fragmentShader: `uniform float nocturne,twilight;uniform vec3 lightDir;varying vec3 wp;
 ${native}
 void main(){vec3 base,emission;shadeNative(normalize(wp-cameraPosition),base,emission);gl_FragColor=vec4(base+emission*.8,1.);}`,
  });
  let obj,
    frame,
    angle = 0.34,
    tilt = 0.08,
    drag,
    last = 0;
  const mat = new T.Matrix4(),
    center = new T.Vector3(),
    scale = new T.Vector3(),
    orientation = new T.Quaternion();
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (w && h) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
  });
  resize.observe(canvas);
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = e;
  };
  canvas.onlostpointercapture = () => (drag = null);
  canvas.onpointermove = (e) => {
    if (!drag) return;
    angle += (e.clientX - drag.clientX) * 0.012;
    tilt = T.MathUtils.clamp(
      tilt + (e.clientY - drag.clientY) * 0.012,
      -1.4,
      1.4,
    );
    drag = e;
  };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function draw(now) {
    frame = requestAnimationFrame(draw);
    if (!obj) return;
    const dt = Math.min(0.05, (now - last) * 0.001);
    last = now;
    if (!reduce) {
      uniforms.journey.value += dt;
      if (!drag) angle += dt * 0.25;
    }
    orientation.setFromEuler(new T.Euler(tilt, angle, 0, "XYZ"));
    const b = obj.geometry.boundingSphere;
    const bounds = obj.geometry.boundingBox;
    const h = bounds.max.y - bounds.min.y;
    const fit = Math.min(
      1.31,
      1.01 * camera.aspect,
      (1.63 * b.radius) / Math.max(0.05, h),
    );
    scale.setScalar(fit / b.radius);
    center.copy(b.center).negate().multiply(scale).applyQuaternion(orientation);
    mat.compose(center, orientation, scale);
    mat.elements[15] = 0.18;
    obj.setMatrixAt(0, mat);
    obj.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
  }
  frame = requestAnimationFrame(draw);
  function clear() {
    if (obj) {
      scene.remove(obj);
      obj.geometry.dispose();
      obj.dispose();
      obj = null;
    }
  }
  return {
    show(s) {
      clear();
      angle = 0.42;
      tilt = 0.26;
      const values = pigments(s);
      values.displayMode = 1;
      for (const [k, value] of Object.entries(values)) uniforms[k] = { value };
      obj = new T.InstancedMesh(specimen(s), material, 1);
      obj.geometry.computeBoundingBox();
      obj.frustumCulled = false;
      scene.add(obj);
    },
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      clear();
      material.dispose();
      canvas.onpointerdown =
        canvas.onpointermove =
        canvas.onlostpointercapture =
          null;
      renderer.renderLists.dispose();
    },
  };
}
