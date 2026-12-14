// The audio device only has to read one resident stereo buffer. Neither
// animation frames nor JS timers schedule the loop boundary.
export function createAmbience() {
  const context = new AudioContext({ latencyHint: 0.18 });
  const output = context.createGain();
  output.gain.value = 0;
  output.connect(context.destination);
  let enabled = false;
  let ready = false;
  let timer;

  function fade() {
    const now = context.currentTime;
    output.gain.setTargetAtTime(enabled ? 1 : 0, now, enabled ? 0.4 : 0.055);
  }

  const worker = new Worker(new URL("./pad.worker.js", import.meta.url), {
    type: "module",
  });
  worker.onmessage = ({ data: channels }) => {
    worker.terminate();
    const buffer = context.createBuffer(
      2,
      channels[0].length,
      context.sampleRate,
    );
    channels.forEach((samples, i) => buffer.copyToChannel(samples, i));
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(output);
    source.start();
    ready = true;
    if (enabled) fade();
  };
  worker.postMessage(context.sampleRate);

  return () => {
    clearTimeout(timer);
    enabled = !enabled;
    if (enabled) context.resume();
    if (ready) fade();
    if (!enabled) {
      // Wait for the audio clock, including buffered output, before suspending.
      const end = context.currentTime + 0.8;
      function check() {
        if (enabled || context.state !== "running") return;
        if (context.currentTime >= end) context.suspend();
        else timer = setTimeout(check, 100);
      }
      timer = setTimeout(check, 850);
    }
    return enabled;
  };
}
