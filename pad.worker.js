// Every tone and swell completes a whole number of cycles. This makes the
// wrap a normal one-sample step with no change in amplitude or slope.
self.onmessage = ({ data: rate }) => {
  const seconds = 48;
  const length = seconds * rate;
  const left = new Float32Array(length);
  const right = new Float32Array(length);
  // Keep the low harmonics in tune to avoid throbbing on small speakers.
  // Hz, level, swell depth, swell cycles, pan, phase (turns)
  const voices = [
    [55, 0.018, 0, 0, 0, 0.21],
    [110, 0.041, 0.003, 1, -0.08, 0],
    [165, 0.029, 0.003, 1, 0.12, 0.48],
    [220, 0.014, 0.003, 2, -0.26, 0.23],
    [247, 0.005, 0.004, 1, 0.48, 0.65],
    [330, 0.009, 0.003, 2, -0.42, 0.78],
    [370, 0.004, 0.003, 1, 0.32, 0.28],
    [554.375, 0.002, 0.0015, 1, -0.54, 0.74],
    [660, 0.0015, 0.001, 2, 0.58, 0.12],
  ];
  const tau = 2 * Math.PI;
  for (const [hz, level, depth, cycles, pan, phase] of voices) {
    const l = Math.cos(((pan + 1) * tau) / 8);
    const r = Math.sin(((pan + 1) * tau) / 8);
    const step = (tau * hz) / rate;
    const swell = (tau * cycles) / length;
    for (let i = 0; i < length; i++) {
      const gain = level + depth * Math.sin(i * swell + phase * tau);
      const sample = gain * Math.sin(i * step + phase * tau);
      left[i] += sample * l;
      right[i] += sample * r;
    }
  }
  self.postMessage([left, right], [left.buffer, right.buffer]);
};
