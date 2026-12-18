import { presets, savedPreset, ultra } from "./graphics.js";
import { fieldGuide } from "./life/guide.js";
import { journal } from "./journal.js";
import { createAmbience } from "./ambience.js";
import { previewRenderer } from "./preview.js";
import * as T from "three";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "./style.css";
import orbit from "./orbit.glsl?raw";
import { cruise } from "./cruise.js";
import { landscape } from "./surface.js";
const $ = (s) => document.querySelector(s),
  on = (type, fn) => window.addEventListener(type, fn);
const paths = {
  Day: "M12 7a5 5 0 1 0 .01 0 M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5L19 19 M5 19l1.5-1.5 M17.5 6.5L19 5",
  Sunset:
    "M2 17h20M6 21h12M7 14a5 5 0 0 1 10 0 M12 3v3M4 7l2 2 M20 7l-2 2M2 13h1 M21 13h1",
  Night: "M19 16A9 9 0 0 1 8 4a9 9 0 1 0 11 12 M17 3v6M14 6h6",
  keys: "M2 5h20v14H2z M5 9h.5M9 9h.5M13 9h.5M17 9h.5M5 12h.5M9 12h.5M13 12h.5M17 12h.5M8 15h8",
  left: "M14 6l-6 6 6 6",
  right: "M10 6l6 6-6 6",
  orbit:
    "M13 4a8 8 0 1 0 7 8M18 4a2 2 0 1 0 .1 0 M12 9a3 3 0 1 0 .01 0 M4 18a2 2 0 1 0 .1 0",
  full: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
  sound: "M2 9h4l5-4v14l-5-4H2z M16 10l5 5m0-5-5 5",
  audio: "M2 9h4l5-4v14l-5-4H2z M15 9q3 3 0 6 M18 6q6 6 0 12",
  land: "M4 13l16-9-6 17-3-7-7-1z M11 14l9-10",
  wave: "M2 7q2-3 5 0t5 0 5 0 5 0M2 12q2-3 5 0t5 0 5 0 5 0M2 17q2-3 5 0t5 0 5 0 5 0",
  temp: "M9 13V5a3 3 0 0 1 6 0v8a5 5 0 1 1-6 0M12 10v7",
  gravity: "M12 3a9 9 0 1 0 .01 0M12 7v10m-4-4 4 4 4-4",
  peak: "M1 19l7-13 4 7 4-9 7 15z M6 10l3 2 1-2",
};
const icon = (k) =>
  `<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`;
document
  .querySelectorAll("i")
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
for (const k of ["sound", "full"]) $("#" + k).innerHTML = icon(k);
let system = 0,
  index = 0,
  worlds,
  flight,
  spin = 0,
  tilt = 0,
  zoom = 1,
  drag,
  elapsed = 0,
  busy = false,
  still = 0;
const base = [
  [
    "Aurelia",
    "Oceanic",
    24,
    1.02,
    "052457 17d6d2 214b32 ac9464 469dff",
    0.524,
    0.86,
    0.351,
  ],
  [
    "Vesper",
    "Red desert",
    58,
    0.74,
    "45190f d97c38 9d341d ffc082 ff834b",
    0.17,
    0.18,
    0.12,
  ],
  [
    "Nivara",
    "Glacial",
    -47,
    0.82,
    "0c3556 69dcfe a3cbe2 f8ffff 84beff",
    0.37,
    0.47,
    0.7,
  ],
  [
    "Thyra",
    "Volcanic",
    382,
    1.46,
    "df2804 ff970d 231e23 664232 ff5824",
    0.32,
    0.13,
    0.85,
  ],
  [
    "Sylva",
    "Rainforest",
    31,
    1.18,
    "08373e 43ba91 134729 a3ae4a 6dedbb",
    0.404,
    0.58,
    0.2,
  ],
  [
    "Ilyra",
    "Violet tundra",
    8,
    0.91,
    "1d1247 925ce4 572773 f2afe2 a776ff",
    0.46,
    0.52,
    0.57,
  ],
  [
    "Zephora",
    "Sky archipelago",
    16,
    0.38,
    "294974 a1e5ec 185342 9fc650 68cbef",
    0.56,
    0.82,
    0.46,
  ],
  [
    "Nerith",
    "Coral abyss",
    27,
    0.68,
    "02123c 00c7bc c25352 ffb86c 4973ee",
    0.666,
    0.37,
    0.795,
  ],
  [
    "Solenne",
    "Salt flats",
    36,
    1.29,
    "74394e fbc5b2 b25c40 fff2cd ed9775",
    0.395,
    0.12,
    0.292,
  ],
];
function generate() {
  let n = system * 91273;
  const rng = () =>
      (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296,
    pick = (a) => a[Math.floor(rng() * a.length)];
  worlds = base.map(
    ([name, type, temp, g, colors, water, weather, seed], i) => {
      if (system) {
        name =
          pick([
            "Ev",
            "Ar",
            "Ve",
            "Y",
            "Ly",
            "Ca",
            "Sol",
            "Ny",
            "Ky",
            "Ae",
            "Za",
          ]) +
          pick(["re", "lo", "sa", "me", "ri", "th", "no", "ven", "an"]) +
          pick(["ia", "a", "on", "is", "ea", "os", "us"]);
        temp += Math.round(30 * rng() - 15);
        g = 0.5 + rng();
        water += 0.14 * rng() - 0.07;
        seed = rng();
        weather *= 0.5 + rng();
      }
      const hue = system ? (rng() - 0.5) * 0.42 : 0;
      return {
        name,
        type,
        temp,
        g,
        seed,
        water,
        weather,
        kind: i,
        colors: colors.split(" ").map((hex) => {
          let c = new T.Color("#" + hex).convertLinearToSRGB();
          if (system) c.offsetHSL(hue, 0, 0);
          return c;
        }),
      };
    },
  );
}
const viewport = document.createElement("canvas"),
  context = viewport.getContext("webgl2", {
    antialias: true,
    powerPreference: "high-performance",
  });
const preview = !context;
const renderer = preview
  ? previewRenderer(viewport)
  : new T.WebGLRenderer({ canvas: viewport, context, antialias: true });
$("#space").append(renderer.domElement);
const scene = new T.Scene(),
  camera = new T.Camera(),
  loader = new T.TextureLoader(),
  U = {};
const set = (key, value) =>
  U[key] ? (U[key].value = value) : (U[key] = { value });
const maps = {};
if (!preview)
  await Promise.all(
    [
      "cloud",
      "atlas",
      "rock",
      "sky",
      "moon",
      "grass",
      "cliff",
      "waves",
      "strata",
      "bedrock",
    ].map(async (key) => {
      let tex = await loader.loadAsync(`/${key}.jpg`);
      tex.wrapS = tex.wrapT = T.RepeatWrapping;
      maps[key] = tex;
      set(key, tex);
    }),
  );
function apply(w) {
  for (const k of ["seed", "kind", "water", "weather", "g"]) set(k, w[k]);
  ["ocean", "coast", "low", "high", "air"].forEach((k, i) =>
    set(k, w.colors[i]),
  );
}
const quad = new T.Mesh(
  new T.PlaneGeometry(2, 2),
  new T.ShaderMaterial({
    uniforms: U,
    vertexShader: `varying vec2 uv0;void main(){uv0=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: orbit,
  }),
);
quad.frustumCulled = false;
scene.add(quad);
let graphics = ultra;
try {
  graphics = savedPreset(localStorage.getItem("astra.graphics"));
} catch {
  /* Keep the default when storage is unavailable. */
}
function resize() {
  const a = innerWidth / innerHeight,
    small = a <= 1 || innerWidth <= 850;
  renderer.setPixelRatio(
    graphics.scale *
      Math.min(
        devicePixelRatio,
        Math.sqrt(3200000 / (innerWidth * innerHeight)),
      ),
  );
  renderer.setSize(innerWidth, innerHeight, false);
  set("aspect", a);
  set("center", new T.Vector2(small ? 0.535 : 0.647, small ? 0.645 : 0.523));
  set(
    "zoom",
    zoom * (small ? Math.min(0.31, a * 0.41) : Math.min(0.381, a * 0.296)),
  );
  flight?.resize(graphics);
}
function catalog() {
  generate();
  renderer.setSize(128, 128, false);
  set("center", new T.Vector2(0.5, 0.5));
  for (let [k, x] of Object.entries({
    zoom: 0.5,
    aspect: 1,
    spin: 0,
    tilt: 0,
    time: 0,
    mini: 1,
  }))
    set(k, x);
  $("#worlds").replaceChildren(
    ...worlds.map((w, i) => {
      apply(w);
      if (preview) w.img = `/preview/thumb${i}.png`;
      else {
        renderer.render(scene, camera);
        w.img = renderer.domElement.toDataURL();
      }
      let el = document.createElement("button");
      el.className = "thumb";
      el.title = w.name;
      el.innerHTML = `<img alt="${w.name}" src="${w.img}">`;
      el.onclick = () => travel(i);
      return el;
    }),
  );
  set("mini", 0);
}
function updatePhase() {
  const button = $("#phase");
  button.innerHTML = icon(flight.phase) + `<span>${flight.phase}</span>`;
  button.ariaLabel = `${flight.phase} · Change time of day`;
}
$("#phase").onclick = (e) => {
  if (!flight?.phase) return;
  if (e.detail) e.currentTarget.blur();
  flight.nextPhase();
  updatePhase();
};
const discoveries = journal($("#bearing"), toast);
let photoPending = false;
function requestPhoto() {
  if (!busy) photoPending = true;
}
// Read in the very same frame as the draw; no preserveDrawingBuffer penalty.
function finishPhoto() {
  if (!photoPending) return;
  photoPending = false;
  const w = worlds[index];
  const place =
    flight?.subject?.name ??
    (flight?.tracking
      ? "Migration"
      : flight?.depth > 0
        ? "Reef"
        : (flight?.region?.name ?? (flight?.deep ? "Space" : "Orbit")));
  const name = `Astra-${w.name}-${place}-${Date.now()}.png`;
  renderer.domElement.toBlob((blob) => {
    if (!blob) {
      toast("Unable to capture this view");
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    toast("Photo captured · " + w.name);
  }, "image/png");
}
function follow() {
  if (!flight?.follow) {
    toast("Whale tracking is available on living surfaces outside caverns");
    return;
  }
  flight.follow();
  discoveries.pause(flight.tracking);
  toast(
    flight.tracking
      ? "Following sky whales · Drag to orbit · L to return"
      : "Free steering restored",
  );
}
function guide() {
  if (flight?.tracking) {
    toast(
      flight.subject
        ? "Press Esc to leave wildlife view"
        : "Press L to leave whale tracking first",
    );
    return;
  }
  if (flight?.secret) discoveries.toggle();
  else toast("Open a surface outside a cavern to use the guide");
}
const diveButton = $("#dive");
diveButton.onclick = () => {
  if (flight?.canDive && !flight.tracking && !flight.toggleDive())
    toast("Move over deeper water to dive");
};
function show() {
  const w = worlds[index];
  apply(w);
  resize();
  if (preview)
    renderer.select(
      index,
      system,
      flight?.deep ? "space" : flight ? "land" : "orbit",
    );
  discoveries.enter(flight, w, system);
  $("#name").textContent = w.name;
  $("#label").textContent = flight?.deep
    ? "Free flight · Nearest planet"
    : flight
      ? "Surface flight"
      : `Planet ${String(index + 1).padStart(2, "0")} / ${String(worlds.length).padStart(2, "0")}`;
  document.body.classList.toggle("terrain", !!flight?.region);
  $("#field").hidden = preview;
  $("#watching").hidden = true;
  document.body.classList.toggle("ocean", !!flight?.canDive);
  if (flight?.region) {
    updatePhase();
    $("#label").textContent = flight.region.name;
    $("#region").textContent = "Next region →";
    $("#cave").textContent = flight.region.cave ? "Exit cave" : "Cavern";
  }
  $("#stats").innerHTML =
    `<span>${icon(index ? "peak" : "wave")}${w.type}</span><b></b><span>${icon("temp")}${w.temp}°C</span><b></b><span>${icon("gravity")}${w.g.toFixed(2)} g</span>`;
  if (flight?.region)
    $("#stats").innerHTML =
      `<span>${icon("gravity")}${w.g.toFixed(2)} g</span><b></b><span>${icon("temp")}${w.temp}°C</span><b></b><span>${icon("wave")}${flight.region.precip}</span>`;
  $("#land").innerHTML =
    icon("land") +
    (flight?.deep
      ? "Enter orbit"
      : flight
        ? "Return to orbit"
        : "Explore planet");
  document
    .querySelectorAll(".thumb")
    .forEach((el, i) => el.classList.toggle("current", index === i));
  document.body.classList.toggle("flying", !!flight);
}
const keys = new Set(),
  modal = $("dialog");
const field = fieldGuide(modal, $("#content"));
let request = null;
function findSpecies(species) {
  if (busy) return;
  if (flight?.subject?.id === species.id) {
    endWatch();
    return;
  }
  if (
    index === species.kind &&
    flight?.region?.zone === species.zone &&
    species.marine === flight.depth > 0 &&
    flight.fauna.nearest.has(species.id)
  ) {
    observe(species.id);
    return;
  }
  const w = worlds[species.kind];
  const start = Math.floor((w.site ?? 0) / 4) * 4;
  if (species.zone === 3) w.previousSite = start;
  w.site = start + species.zone;
  travel(species.kind, true, false, species);
}
function observationRequest() {
  if (!request || busy || !flight?.fauna) return;
  if (request.species.marine && !request.diving) {
    request.diving = true;
    if (!flight.toggleDive()) {
      toast("No deep water at this landing site");
      request = null;
      return;
    }
  }
  if (
    flight.fauna.nearest.has(request.species.id) &&
    (!request.species.marine || flight.depth > 7)
  ) {
    const id = request.species.id;
    request = null;
    observe(id);
  } else if (elapsed > request.expires) {
    request = null;
    toast("No nearby specimen · Try V to browse the local wildlife");
  }
}
function observe(id) {
  if (!flight?.fauna || busy) return;
  const candidates = flight.fauna.profiles.filter((s) =>
    flight.fauna.nearest.has(s.id),
  );
  if (id === undefined) {
    const i = candidates.findIndex((s) => s.id === flight.subject?.id);
    if (!candidates.length) {
      toast("No nearby life in this habitat");
      return;
    }
    if (i === candidates.length - 1) {
      endWatch();
      return;
    }
    id = candidates[i + 1].id;
  }
  if (!flight.observe(id)) {
    toast("No nearby specimen · Try another part of the region");
    return;
  }
  discoveries.pause(flight.tracking);
  if (!flight.subject) {
    toast("Free steering restored");
    return;
  }
  field.record(flight.subject);
  toast(`${flight.subject.name} · V to cycle · Esc to return`);
}
function endWatch() {
  if (!flight?.subject) return;
  flight.release();
  diveButton.disabled = false;
  discoveries.pause(false);
  toast("Free steering restored");
}
function openField() {
  if (busy) return;
  keys.clear();
  if (preview) {
    toast("Enable WebGL 2 for the live field guide");
    return;
  }
  field.open(worlds, index, flight, findSpecies);
}
$("#field").onclick = openField;
let timer;
function toast(t) {
  clearTimeout(timer);
  $("#toast").textContent = t;
  $("#toast").style.opacity = 1;
  timer = setTimeout(() => ($("#toast").style.opacity = 0), 4200);
}
let spaceFlight;
function startCruise() {
  if (!spaceFlight) {
    spaceFlight = preview
      ? renderer.flight(true)
      : cruise(worlds, index, renderer, quad, U, (i) => {
          index = i;
          show();
        });
  }
  flight = spaceFlight;
  index = flight.resume?.() ?? index;
  if (!preview) toast("WASD to fly · Drag to look · Shift to boost");
}
function travel(i, down = false, newSystem = false, subject = null) {
  if (busy) return;
  busy = true;
  request = subject
    ? { species: subject, diving: false, expires: elapsed + 6 }
    : null;
  modal.close();
  $("#fade").style.opacity = 1;
  keys.clear();
  setTimeout(() => {
    if (!flight?.deep) flight?.dispose();
    flight = null;
    if (newSystem) {
      spaceFlight?.dispose();
      spaceFlight = null;
      system++;
      catalog();
    }
    index = (i + worlds.length) % worlds.length;
    spin = tilt = 0;
    zoom = 1;
    if (down === "space") {
      startCruise();
    } else if (down) {
      flight = preview
        ? renderer.flight(false)
        : landscape(
            worlds[index],
            maps,
            renderer,
            worlds[index].site ?? 0,
            graphics,
          );
      if (subject) toast(`Approaching ${subject.name}…`);
      else if (flight.canDive)
        toast(
          matchMedia("(pointer: coarse)").matches
            ? "Tap Dive to explore the reef"
            : "B to dive · V to observe wildlife · Space to pulse",
        );
      else if (flight.follow && !matchMedia("(pointer: coarse)").matches)
        toast("V to observe wildlife · L for whales · Space to pulse");
      else if (flight.sing)
        toast(
          matchMedia("(pointer: coarse)").matches
            ? "Double-tap the landscape to send a light pulse"
            : "V to observe wildlife · I for the field guide · Space to pulse",
        );
      else if (!preview)
        toast("WASD to fly · Drag to look · Q / E for altitude");
    }
    show();
    requestAnimationFrame(() => {
      busy = false;
      $("#fade").style.opacity = 0;
    });
  }, 450);
}
$("#region").onclick = () => {
  if (!flight?.region || busy) return;
  const w = worlds[index];
  w.previousSite = w.site ?? 0;
  w.site = (w.site ?? 0) + 1;
  travel(index, true);
};
$("#cave").onclick = cave;
function cave() {
  if (!flight?.region || busy) return;
  const w = worlds[index];
  const start = Math.floor((w.site ?? 0) / 4) * 4;
  if (flight.region.cave) w.site = w.previousSite ?? start;
  else {
    w.previousSite = w.site ?? 0;
    w.site = start + 3;
  }
  travel(index, true);
}
$("#next").onclick = () => travel(index + 1);
$("#prev").onclick = () => travel(index - 1);
$("#land").onclick = () => travel(index, !flight);
$("#map").onclick = () => {
  $("#content").innerHTML =
    `<div class="label">Star map</div><h2>System ${String(system + 1).padStart(3, "0")}</h2>` +
    worlds
      .map(
        (w, i) =>
          `<button class="row" data-i="${i}"><img src="${w.img}">${w.name}<small>${w.type}</small></button>`,
      )
      .join("") +
    '<button id="free">Free flight · F</button><button id="system">Generate next system →</button>';
  modal.showModal();
  document
    .querySelectorAll("[data-i]")
    .forEach((e) => (e.onclick = () => travel(+e.dataset.i)));
  $("#free").onclick = () =>
    flight?.deep ? modal.close() : travel(index, "space");
  $("#system").onclick = () => travel(0, "space", true);
  if (!preview) {
    const book = document.createElement("button");
    book.className = "logbutton";
    book.textContent = "Field guide · I";
    book.onclick = openField;
    $("#content").insertBefore(book, $("#system"));
    const journalButton = document.createElement("button");
    journalButton.className = "logbutton";
    journalButton.textContent = "Discovery journal";
    journalButton.onclick = () => {
      discoveries.list($("#content"));
      const back = document.createElement("button");
      back.className = "logbutton";
      back.textContent = "← Star map";
      back.onclick = () => {
        modal.close();
        $("#map").click();
      };
      $("#content").append(back);
    };
    $("#content").insertBefore(journalButton, $("#system"));
    if (flight?.follow) {
      const b = document.createElement("button");
      b.className = "logbutton";
      b.textContent =
        flight.tracking && !flight.subject
          ? "Stop following · L"
          : "Follow sky whales · L";
      b.onclick = () => {
        modal.close();
        follow();
      };
      $("#content").insertBefore(b, journalButton);
    }
    if (flight?.secret) {
      const b = document.createElement("button");
      b.className = "logbutton";
      b.textContent = "Toggle discovery guide · G";
      b.onclick = () => {
        modal.close();
        guide();
      };
      $("#content").insertBefore(b, journalButton);
    }
  }
};
let inverted = true;
try {
  const saved = localStorage.getItem("astra.invert");
  // With split legacy settings, prefer an explicit opt-out on either axis.
  inverted =
    saved === null
      ? localStorage.getItem("astra.invert.x") !== "false" &&
        localStorage.getItem("astra.invert.y") !== "false"
      : saved === "true";
} catch {
  /* Storage may be blocked; keep session defaults. */
}
$("#keys").onclick = () => {
  $("#content").innerHTML =
    '<div class="label">Flight guide</div><h2>Controls</h2>' +
    (preview
      ? ""
      : `<div class="graphics row">
      <label for="quality">Graphics</label><output for="quality" id="qualityName"></output>
      <input type="range" id="quality" min="0" max="${presets.length - 1}" step="1">
      <small>Faster</small><small>More detail</small></div>`) +
    '<label class="row">Invert controls (mouse and touch)<input type="checkbox" id="invert"></label>' +
    [
      ["Look around / rotate", "Drag"],
      ["Fly forward / back", "W / S · Scroll"],
      ["Strafe", "A / D"],
      ["Rise / descend", "E / Q"],
      ["Boost", "Shift"],
      ["Free flight between planets", "F"],
      ["Switch planet", "← / →"],
      ["Enter orbit / explore", "Enter"],
      ["Next surface region", "R"],
      ["Cavern / previous region", "C"],
      ["Dive / surface · ocean worlds", "B"],
      ["Day / sunset / night", "T"],
      ["Light pulse · all surfaces", "Space / double-tap"],
      ["Discovery guide", "G"],
      ["Follow sky whales", "L"],
      ["Field guide", "I"],
      ["Watch / cycle local species", "V"],
      ["End wildlife view", "Esc"],
      ["Star map", "M"],
      ["Save photo without interface", "P"],
      ["Toggle interface", "H"],
    ]
      .map(([a, b]) => `<div class="row">${a}<kbd>${b}</kbd></div>`)
      .join("");
  const slider = $("#quality");
  if (slider) {
    slider.value = presets.indexOf(graphics);
    const describe = () => {
      const name = presets[slider.valueAsNumber].name;
      $("#qualityName").textContent = name;
      slider.setAttribute("aria-valuetext", name);
    };
    describe();
    slider.oninput = describe;
    // Commit on release so a swipe only rebuilds the terrain grid once.
    slider.onchange = () => {
      graphics = presets[slider.valueAsNumber];
      resize();
      try {
        localStorage.setItem("astra.graphics", graphics.name);
      } catch {
        /* Session only. */
      }
    };
  }
  const input = $("#invert");
  input.checked = inverted;
  input.onchange = () => {
    inverted = input.checked;
    try {
      localStorage.setItem("astra.invert", String(inverted));
    } catch {
      /* The setting still applies until reload. */
    }
  };
  modal.showModal();
};
$("#close").onclick = () => modal.close();
modal.onclick = (e) => {
  if (e.target === modal) modal.close();
};
$("#full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen?.();
let toggleAudio;
$("#sound").onclick = (event) => {
  // Pointer clicks should leave Enter available for flight controls.
  if (event.detail > 0) event.currentTarget.blur();
  toggleAudio ??= createAmbience();
  const active = toggleAudio();
  $("#sound").innerHTML = icon(active ? "audio" : "sound");
  $("#sound").ariaLabel = active ? "Mute audio" : "Enable audio";
};
// Clicking a flight action must not bind the next Space press to that
// button. Keep normal focus/activation for keyboard and assistive input.
$("#hud").addEventListener(
  "click",
  (event) => {
    if (event.detail > 0) event.target.closest("button")?.blur();
  },
  true,
);
modal.addEventListener("close", () => keys.clear());
on("resize", resize);
on("blur", () => keys.clear());
on("keydown", (e) => {
  if (modal.open) return;
  if (e.key === "Enter" && e.target.matches("button:focus-visible")) return;
  let k = e.key.toLowerCase();
  keys.add(k);
  if (
    e.code === "Space" &&
    flight?.sing &&
    !e.target.matches("button:focus-visible")
  ) {
    e.preventDefault();
    if (!e.repeat) flight.sing();
    return;
  }
  if (e.repeat) return;
  if (k === "f") travel(index, flight?.deep ? false : "space");
  if (k === "c") cave();
  if (k === "g") guide();
  if (k === "i") openField();
  if (k === "v") {
    request = null;
    observe();
  }
  if (k === "escape") {
    request = null;
    endWatch();
  }
  if (k === "b" && flight?.subject) endWatch();
  if (k === "l") {
    request = null;
    follow();
  }
  if (k === "p") requestPhoto();
  if (k === "h") $("#hud").classList.toggle("hidden");
  if (k === "escape") $("#hud").classList.remove("hidden");
  let id = {
    arrowleft: "prev",
    arrowright: "next",
    enter: "land",
    m: "map",
    r: "region",
    t: "phase",
    b: "dive",
  }[k];
  if (id) {
    e.preventDefault();
    $("#" + id).click();
  }
});
on("keyup", (e) => keys.delete(e.key.toLowerCase()));
const canvas = renderer.domElement;
let tap;
canvas.onpointerdown = (e) => {
  if (flight?.sing && e.isPrimary) {
    if (
      tap &&
      e.timeStamp - tap.timeStamp < 335 &&
      Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY) < 30
    ) {
      flight.sing();
      tap = null;
    } else tap = e;
  }
  canvas.setPointerCapture(e.pointerId);
  drag = e;
};
canvas.onlostpointercapture = () => (drag = null);
canvas.onpointermove = (e) => {
  if (!drag) return;
  const direction = inverted ? -1 : 1;
  const x = (e.clientX - drag.clientX) * direction;
  const y = (e.clientY - drag.clientY) * direction;
  drag = e;
  if (flight) flight.look(x, y);
  else {
    if (preview) renderer.orbit(zoom, x, y);
    spin -= (x * 0.005) / zoom;
    tilt -= (y * 0.005) / zoom;
    still = elapsed + 3;
  }
};
function approach(v) {
  if (flight) flight.move(v);
  else {
    zoom = T.MathUtils.clamp(zoom * Math.exp(v), 0.23, 2.6);
    if (zoom < 0.27) travel(index, "space");
    if (zoom > 2.55) travel(index, true);
  }
}
canvas.onwheel = (e) => approach(-e.deltaY * 0.0012);
let prev = performance.now();
function loop(t) {
  requestAnimationFrame(loop);
  let dt = Math.min(0.05, (t - prev) * 0.001);
  prev = t;
  elapsed += dt;
  let axis = (a, b) => Number(keys.has(a)) - Number(keys.has(b)),
    speed = dt * (keys.has("shift") ? 4 : 1);
  if (flight) {
    if (!busy && !flight.tracking)
      discoveries.update(flight, worlds[index], elapsed);
    if (flight.canDive) {
      diveButton.disabled = flight.tracking;
      const caption =
        flight.depth > 0 ? `Surface · ${Math.ceil(flight.depth)} m` : "Dive";
      if (diveButton.textContent !== caption) diveButton.textContent = caption;
    }
    flight.frame(
      speed,
      axis("w", "s"),
      axis("d", "a"),
      axis("e", "q"),
      elapsed,
    );
    observationRequest();
    const nameplate = $("#watching");
    if (flight.subject) {
      nameplate.hidden = false;
      const caption = `${flight.subject.name}  ·  ${flight.subject.family}  ×`;
      if (nameplate.textContent !== caption) nameplate.textContent = caption;
    } else nameplate.hidden = true;
    finishPhoto();
    return;
  }
  spin += speed * axis("d", "a") + (!drag && elapsed > still ? 0.009 * dt : 0);
  tilt += speed * axis("e", "q");
  if (axis("w", "s")) approach(speed * 0.68 * axis("w", "s"));
  set("spin", spin);
  set("tilt", tilt);
  set("time", elapsed);
  const a = innerWidth / innerHeight;
  set(
    "zoom",
    zoom *
      (a <= 1 || innerWidth <= 850
        ? Math.min(0.31, a * 0.41)
        : Math.min(0.381, a * 0.296)),
  );
  if (preview)
    renderer.orbit(
      zoom,
      speed * axis("a", "d") * 120,
      speed * axis("e", "q") * 120,
    );
  else renderer.render(scene, camera);
  finishPhoto();
}
catalog();
startCruise();
show();
loop(prev);
$("#fade").style.opacity = 0;
setTimeout(() => $("#fade").classList.remove("initial"), 500);

if (preview) {
  document.body.classList.add("preview");
  $("#hud").insertAdjacentHTML(
    "beforeend",
    '<div id="notice">Preview · Enable WebGL 2 for live flight</div>',
  );
}
$("#watching").onclick = endWatch;
const thrust = $("#thrust");
thrust.oncontextmenu = (e) => e.preventDefault();
thrust.onpointerdown = (e) => {
  thrust.setPointerCapture(e.pointerId);
  keys.add("w");
};
thrust.onlostpointercapture = () => keys.delete("w");
