export type Control = {
  name: string;
  description: string;
  value: number | string | boolean;
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
};
export const controls: Record<string, Control[]> = {
  "motion-sidebar": [
    { name: "videoNavigation", value: false, description: "Switch from folders to the video navigation example." },
  ],
  "hanging-id": [
    {
      name: "name",
      value: "Alex Morgan",
      max: 18,
      description: "Name on the front of the badge.",
    },
    {
      name: "role",
      value: "Software Engineer",
      max: 28,
      description: "Job title below the name.",
    },
    {
      name: "location",
      value: "Mumbai, India",
      max: 28,
      description: "City or region next to the pin.",
    },
  ],
  "dot-field": [
    {
      name: "spacing",
      value: 24,
      min: 14,
      max: 48,
      unit: "px",
      description: "Distance between dot centers.",
    },
    {
      name: "radius",
      value: 200,
      min: 60,
      max: 360,
      unit: "px",
      description: "How far the pointer pushes dots away.",
    },
  ],
  filmstrip: [
    {
      name: "sliceHeight",
      value: 31,
      min: 15,
      max: 65,
      unit: "vh",
      description: "Height of the images at rest.",
    },
    {
      name: "wave",
      value: 1,
      min: 0,
      max: 1,
      step: 0.05,
      description: "Lift and tilt during a fast scroll.",
    },
  ],
  keyboard: [
    {
      name: "restY",
      value: 125,
      min: 65,
      max: 150,
      description: "Vertical offset in SVG units. Lower values raise the keys.",
    },
    {
      name: "rebound",
      value: 45,
      min: 0,
      max: 150,
      unit: "ms",
      description: "Time to spring back between taps.",
    },
    {
      name: "soundEnabled",
      value: true,
      description: "Play a mechanical click on press.",
    },
  ],
};
