// Fallback for WebGL-blocked browsers. These frames come from the same live engine.
export function previewRenderer(canvas) {
  const ctx = canvas.getContext("2d"),
    img = new Image();
  let mode = "",
    x = 0,
    y = 0,
    z = 1,
    dirty = true,
    planet = 0,
    hue = 0;
  img.onload = () => (dirty = true);
  function load() {
    const url = `/preview/${mode === "space" ? "space" : mode + planet}.jpg`;
    if (!img.src.endsWith(url)) img.src = url;
    dirty = true;
  }
  function render() {
    if (!dirty || !img.complete || !img.naturalWidth) return;
    dirty = false;
    const w = canvas.width,
      h = canvas.height,
      compact = w <= 850 || w <= h,
      orbit = mode === "orbit";
    const s = orbit
      ? (compact
          ? Math.min(h * 0.31, w * 0.41)
          : Math.min(h * 0.381, w * 0.296)) / 0.381
      : Math.max(h, (w * 9) / 16) * 1.14;
    const size = s * z,
      left = orbit
        ? w * (compact ? 0.535 : 0.647) - size * 1.7778 * 0.647
        : w * 0.5 - size * 0.8889,
      top = orbit
        ? h * (compact ? 0.355 : 0.477) - size * 0.477
        : (h - size) * 0.5;
    ctx.filter = "none";
    ctx.fillStyle = "#050811";
    ctx.fillRect(0, 0, w, h);
    ctx.filter = `hue-rotate(${hue}deg)`;
    ctx.drawImage(img, left + x, top + y, (size * 16) / 9, size);
    ctx.filter = "none";
  }
  function look(dx, dy) {
    x = Math.min(canvas.width * 0.18, Math.max(-canvas.width * 0.18, x + dx));
    y = Math.min(canvas.height * 0.18, Math.max(-canvas.height * 0.18, y + dy));
    dirty = true;
  }
  function move(v) {
    z = Math.min(3, Math.max(1, z * Math.exp(v)));
    dirty = true;
  }
  return {
    domElement: canvas,
    render,
    setPixelRatio() {},
    setSize(w, h) {
      canvas.width = w;
      canvas.height = h;
      dirty = true;
    },
    select(i, system, view) {
      planet = i;
      hue = system * 42;
      mode = view;
      x = y = 0;
      z = 1;
      load();
    },
    orbit(zoom, dx, dy) {
      if (zoom !== z) {
        z = zoom;
        dirty = true;
      }
      if (dx || dy) look(dx, dy);
      render();
    },
    flight(deep) {
      return {
        deep,
        resize() {},
        look,
        move,
        frame(dt, w, d, e) {
          if (w) move(w * dt);
          if (d || e) look(-d * dt * 150, e * dt * 150);
          render();
        },
        dispose() {},
      };
    },
  };
}
