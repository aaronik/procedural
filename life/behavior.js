// Patterns vary with home climate. Baseline speed is in radians per second;
// the angle and its first derivative stay continuous over a full orbit.
const rhythms = [
  [1.1, 0.35, 2, 0.09], // tide: skim in pairs
  [0.84, 0.55, 4, 0.22], // dunes: stop and burrow
  [0.68, 0.29, 3, 0.16], // ice: long glides
  [1.14, 0.39, 5, 0.31], // vents: tight spirals
  [1, 0.51, 3, 0.14], // forest: browse in clearings
  [0.81, 0.48, 2, 0.09], // tundra: synchronised displays
  [0.69, 0.37, 4, 0.32], // sky: rise in thermals
  [1.35, 0.18, 5, 0.084], // ocean: dart and regroup
  [0.93, 0.65, 3, 0.17], // salt: coordinated stalks
];
export function motion(species, animal, time, echo) {
  const [frequency, rest, cycles, drift] = rhythms[species.kind];
  const { mode, zone, guild } = species;
  const speed =
    {
      fly: 0.32,
      walk: 0.15,
      float: 0.17,
      spin: 0.195,
      coil: 0.26,
      swim: 0.54,
      skim: 0.36,
    }[mode] ?? 0;
  const phase =
    time * speed * frequency * (0.79 + 0.048 * guild + 0.072 * zone) +
    animal.phase;
  const walking = mode === "walk" || mode === "coil";
  const orbit =
    phase + ((walking ? 0.89 : rest) * Math.sin(phase * cycles)) / cycles;
  const height = Math.sin(phase * cycles + animal.seed) * drift;
  animal.heading = orbit;
  animal.lift =
    height * animal.radius +
    (mode === "fly" || mode === "float" ? animal.scale * echo * 0.71 : 0);
  animal.social = echo;
  animal.bank = mode === "fly" ? Math.cos(phase * cycles) * 0.26 : 0;
  // Make a grazing pause visible in the actual stride as well as translation.
  animal.beat = walking ? orbit * 19 : time;
}

export function pulseResponse(animal, pulse, clock) {
  if (clock - pulse.w > 8) return 0;
  const age = clock - pulse.w - animal.center.distanceTo(pulse) / 108;
  const reply = age - animal.slot * 0.17;
  if (reply < 0 || reply > 2.6) return 0;
  const fade = Math.sin((Math.PI * reply) / 2.6);
  return fade * fade;
}
