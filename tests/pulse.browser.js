// Run with npm run test:pulse. The test-only Vite plugin keeps inspection
// hooks out of the shipped app and uses the real world catalogue and shaders.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { createServer } from "vite";

function installProbe() {
  // Don't let glowing animals, crystals or particles hide a broken landscape.
  const render = renderer.render.bind(renderer);
  renderer.render = (scene, camera) => {
    if (scene.isScene)
      for (const obj of scene.children) {
        const tags = obj.material?.defines;
        if (!(tags?.GROUND || tags?.SEA || tags?.SKY)) obj.visible = false;
      }
    render(scene, camera);
  };
  window.worldNames = worlds.map((w) => w.name);
  window.measurePulse = (index, site) => {
    if (!context) throw new Error("WebGL 2 is required");
    const width = context.drawingBufferWidth,
      height = context.drawingBufferHeight;
    const pixels = () => {
      const data = new Uint8Array(width * height * 4);
      context.readPixels(
        0,
        0,
        width,
        height,
        context.RGBA,
        context.UNSIGNED_BYTE,
        data,
      );
      return data;
    };
    const difference = (a, b) => {
      let count = 0;
      for (let i = 0; i < a.length; i += 4) {
        if (
          Math.max(b[i] - a[i], b[i + 1] - a[i + 1], b[i + 2] - a[i + 2]) > 30
        )
          count++;
      }
      return (100 * count) / (width * height);
    };
    // Replay identical timestamps and camera positions in one browser task.
    // The only difference between the runs is the Space key event.
    const previous = flight;
    function replay(press) {
      flight = landscape(worlds[index], maps, renderer, site, graphics);
      try {
        flight.resize();
        // Aim below the horizon even at the high-altitude Zephora landing.
        flight.look(0, 210);
        const draw = (t) => flight.frame(0, 0, 0, 0, t);
        draw(1);
        if (press)
          canvas.dispatchEvent(
            new KeyboardEvent("keydown", {
              key: " ",
              code: "Space",
              bubbles: true,
            }),
          );
        canvas.dispatchEvent(
          new KeyboardEvent("keyup", {
            key: " ",
            code: "Space",
            bubbles: true,
          }),
        );
        return [1.8, 2.5, 3.5, 10].map((t) => {
          draw(t);
          return pixels();
        });
      } finally {
        flight.dispose();
        flight = previous;
      }
    }
    const off = replay(false),
      on = replay(true);
    return on.map((frame, i) => difference(off[i], frame));
  };
}

const server = await createServer({
  server: { host: "127.0.0.1", port: 0, hmr: false },
  plugins: [
    {
      name: "pulse-probe",
      transform(code, id) {
        if (id.endsWith("/main.js"))
          return code + `\n;(${installProbe.toString()})();`;
      },
    },
  ],
});
let browser;
try {
  await server.listen();
  browser = await chromium.launch(
    process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: "chrome" },
  );
  const page = await browser.newPage({ viewport: { width: 900, height: 600 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && errors.length < 5)
      errors.push(m.text().slice(0, 800));
  });
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(() => window.worldNames);
  if (process.argv.includes("--low")) {
    await page.locator("#keys").click();
    await page.locator("#quality").press("Home");
    assert.equal(await page.locator("#qualityName").textContent(), "Low");
    await page.locator("#close").click();
    await page.reload();
    await page.waitForFunction(() => window.worldNames);
    assert.equal(await page.locator("#space canvas").evaluate((c) => c.width), 360);
  }
  const names = await page.evaluate(() => window.worldNames);
  assert.ok(names.length >= 9);
  console.log(
    "Landscape pixels brightened at 0.8s, 1.5s, 2.5s and 9s after Space:",
  );
  const failures = [];
  for (const [index, name] of names.entries()) {
    for (const site of process.argv.includes("--all-regions")
      ? [0, 1, 2, 3]
      : [0]) {
      const scores = await page.evaluate(
        ([i, s]) => window.measurePulse(i, s),
        [index, site],
      );
      console.log(name, site, scores.map((n) => n.toFixed(2) + "%").join(" "));
      // Demand a sustained response, not a stray sparkle or permanent glow.
      if (
        scores.slice(0, 3).filter((x) => x >= 1).length < 2 ||
        scores[3] > 0.1
      )
        failures.push(`${name} region ${site}`);
      assert.deepEqual(errors, []);
    }
  }
  assert.deepEqual(
    failures,
    [],
    "Missing or persistent landscape pulse: " + failures.join(", "),
  );
} finally {
  await browser?.close();
  await server.close();
}
