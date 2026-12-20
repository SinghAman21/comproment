type Entry = [string, string, number, number[], string?, string?];
const entries: Entry[] = [
  ["Axis", "Towers against storm clouds", 0.33, [11, 29, 52, 81]],
  ["Muse", "Portrait in blue light", 0.45, [12, 27, 62, 76]],
  ["Alpine", "Forested mountain valley", 0.53, [9, 15, 35, 52, 73, 78]],
  ["P&H", "Angular white facade", 0.63, [16, 42, 72], "#bcbcbc", "#ded8d1"],
  ["Atelier", "Portrait in a grey coat", 0.46, [8, 15, 24, 49, 55, 68, 80]],
  ["Tide", "Blue ocean swell", 0.45, [12, 29, 57, 82]],
  ["Form", "Green bottle", 0.5, [10, 24, 61, 79]],
  ["Nocturne", "Starry peaks", 0.55, [8, 18, 24, 30, 48, 56, 74, 84]],
  ["Indigo", "Blue hooded jacket", 0.4, [12, 22, 31, 56, 69, 81]],
  ["Grid", "Glass skyscrapers", 0.62, [15, 33, 54, 80]],
  ["Route", "Road through sandstone", 0.48, [9, 23, 46, 62, 80]],
  [
    "All Your/Days",
    "Studio portrait in black",
    0.4,
    [11, 15, 19, 52, 56, 60, 64, 22, 39, 63, 77],
    "#d0ccc3",
    "#62c295",
  ],
  [
    "Dribbble",
    "Basketball on a winter court",
    0.51,
    [10.5, 20.7, 33, 35.6, 49, 52, 66.5, 78.5],
    "#19191c",
    "#ff899b",
  ],
  ["Studio", "Glass partitions in an office", 0.34, [10, 20, 42, 58, 67, 77]],
  [
    "Ben/Mingo",
    "Monument Valley",
    0.31,
    [12, 16, 20, 31, 45, 54, 73, 77],
    "#879ea0",
    "#e1e3ab",
  ],
  [
    "Epicurrence/Nº6",
    "Mountain view through a tent",
    0.53,
    [7, 11, 15, 19, 36, 40, 44, 60, 64, 68, 72, 31, 35, 71],
    "#a5a5a5",
    "#ca998a",
  ],
  ["Index", "Portrait on black", 0.52, [9, 19, 46, 67, 81]],
  ["Sol", "Sun over distant hills", 0.58, [13, 41, 76]],
  ["Neon", "City street at night", 0.47, [16, 34, 49, 78]],
  ["Optic", "Camera equipment", 0.48, [11, 25, 58, 65, 76]],
  ["Mode", "Yellow tracksuit", 0.51, [8, 29, 54, 79]],
  ["Maison", "White country home", 0.52, [11, 24, 30, 53, 59, 80]],
  ["Still", "Lakeside cabin", 0.71, [11, 19, 48, 67, 73]],
  ["Coast", "Rocky coastline", 0.61, [9, 28, 40, 66, 83]],
  ["Rouge", "Red streetwear", 0.44, [12, 19, 47, 63, 76]],
  ["Roots", "Sunlight through a tree", 0.52, [14, 26, 48, 64, 82]],
  ["Signal", "Circuit board", 0.57, [8, 23, 32, 50, 67, 82]],
  ["Vista", "Alpine village", 0.28, [12, 24, 49, 61, 75]],
  ["Grove", "Forest river", 0.47, [13, 22, 51, 67, 79]],
  ["Haze", "Layers of hills", 0.43, [10, 26, 56, 81]],
];
const themes = [
  ["#212522", "#e1e3ab"],
  ["#222130", "#c2bcff"],
  ["#263333", "#9de5d9"],
  ["#312322", "#ffc5ad"],
];
export const projects = entries.map(
  ([title, alt, focus, positions, stage, accent], i) => {
    const [bg, ink] = themes[i % themes.length];
    const ball = title === "Dribbble";
    const client = title.replace("/", " ");
    return {
      title,
      alt,
      focus,
      positions,
      stage: stage ?? bg,
      accent: accent ?? ink,
      index: i + 1,
      image: `/photos/${i + 1}.jpg`,
      completed: ball ? "November 2019" : `June ${2017 + (i % 4)}`,
      type: ball ? "Inspirational" : "Portfolio",
      role: "Front-end dev & motion",
      client,
      summary: ball
        ? "A social platform for creatives to share work and discover new designers."
        : `A photographic study for ${client} exploring light and form through motion.`,
      url: ball ? "https://dribbble.com/" : `/photos/${i + 1}.jpg`,
    };
  },
);
