// Fixed budgets, never adjusted by frame rate or device detection.
export const presets = [
  {
    name: "Low",
    density: 0.22,
    scale: 0.4,
    spacing: 4,
    shadow: 0,
    mirror: 0.24,
    skyOnly: true,
  },
  {
    name: "Medium",
    density: 0.46,
    scale: 0.6,
    spacing: 3,
    shadow: 512,
    mirror: 0.32,
    skyOnly: true,
  },
  {
    name: "High",
    density: 0.75,
    scale: 0.8,
    spacing: 2,
    shadow: 1024,
    mirror: 0.42,
    skyOnly: false,
  },
  {
    name: "Ultra",
    density: 1,
    scale: 1,
    spacing: 1,
    shadow: 1536,
    mirror: 0.52,
    skyOnly: false,
  },
];
export const ultra = presets.at(-1);

export function savedPreset(name) {
  return presets.find((preset) => preset.name === name) ?? ultra;
}
