// The home hero's figure: an original pixel-art developer typing on a laptop,
// drawn cell by cell (no image file). Pure functions: the picture for a pose,
// the pose for a moment of the idle loop, and the order the intro puts the pixels down.

/** The picture is SPRITE_SIZE x SPRITE_SIZE cells. */
export const SPRITE_SIZE = 64;

export const PALETTE = {
  K: "#0e1016", // hair
  k: "#232936", // hair light
  v: "#5d6779", // steam
  B: "#0088f2", // rim light, the site's accent
  b: "#7cc4ff", // light blue
  s: "#eab894", // skin
  S: "#f6d3b6", // skin light
  d: "#c98d6c", // skin shade
  u: "#9db7d6", // mug shade
  g: "#07080b", // glasses frame, pupils, eyebrows
  l: "#d9ecff", // lens, mug
  w: "#ffffff", // eye white, teeth
  m: "#8a3e38", // mouth
  t: "#2f3b55", // hoodie
  T: "#47567a", // hoodie light
  x: "#1a2233", // hoodie shade
  L: "#3b4250", // laptop lid
  M: "#566072", // laptop lid light, desk edge
  N: "#262b35", // laptop lid shade
  D: "#151920", // desk
} as const;

export type PaletteKey = keyof typeof PALETTE;

export interface Pose {
  eyes: "front" | "left" | "right" | "down" | "closed";
  /** 1 = raised. */
  brows: 0 | 1;
  mouth: "smile" | "open" | "grin";
  /** -1 lifted, 0 resting on the keys, 1 pressing. */
  leftHand: -1 | 0 | 1;
  rightHand: -1 | 0 | 1;
  /** 1 = the head dips one cell (a nod). */
  head: 0 | 1;
  cursor: boolean;
  steam: 0 | 1 | 2;
  /** The code symbols in the air bob between two heights. */
  glyphs: 0 | 1;
  /** The laptop's mark pulses. */
  logo: 0 | 1;
  /** Where the screen's reflection sits in the lenses. */
  lens: 0 | 1 | 2;
}

export const REST_POSE: Pose = {
  eyes: "front",
  brows: 0,
  mouth: "smile",
  leftHand: 0,
  rightHand: 0,
  head: 0,
  cursor: true,
  steam: 0,
  glyphs: 0,
  logo: 0,
  lens: 0,
};

type Cell = PaletteKey | ".";
type Point = readonly [x: number, y: number];

// 3 x 5 symbols for the code in the air.
const LESS: Point[] = [
  [2, 0],
  [1, 1],
  [0, 2],
  [1, 3],
  [2, 4],
];
const SLASH: Point[] = [
  [2, 0],
  [2, 1],
  [1, 2],
  [0, 3],
  [0, 4],
];
const BRACE: Point[] = [
  [1, 0],
  [2, 0],
  [1, 1],
  [0, 2],
  [1, 3],
  [1, 4],
  [2, 4],
];
const mirrored = (cells: Point[]): Point[] => cells.map(([x, y]) => [2 - x, y]);

const STEAM: Point[][] = [
  [
    [58, 53],
    [59, 52],
    [60, 50],
    [59, 49],
  ],
  [
    [59, 53],
    [58, 51],
    [59, 50],
    [60, 48],
  ],
  [
    [58, 52],
    [60, 51],
    [59, 49],
    [58, 48],
  ],
];

const LENS_GLINT: Point[][] = [
  [
    [1, 25],
    [1, 26],
  ],
  [
    [1, 27],
    [1, 28],
  ],
  [
    [7, 26],
    [7, 27],
  ],
];

const PUPIL_X: Record<Exclude<Pose["eyes"], "closed">, number> = {
  left: 2,
  front: 3,
  down: 3,
  right: 4,
};

/** The picture for a pose: SPRITE_SIZE rows of palette keys, "." for an empty cell. */
export function renderSprite(pose: Pose): string[] {
  const grid: Cell[][] = Array.from({ length: SPRITE_SIZE }, () =>
    Array<Cell>(SPRITE_SIZE).fill("."),
  );
  const px = (x: number, y: number, key: Cell): void => {
    if (x >= 0 && x < SPRITE_SIZE && y >= 0 && y < SPRITE_SIZE) grid[y][x] = key;
  };
  const rect = (x: number, y: number, w: number, h: number, key: Cell): void => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, key);
  };
  const ellipse = (cx: number, cy: number, rx: number, ry: number, key: Cell): void => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, key);
      }
    }
  };
  const stamp = (x0: number, y0: number, key: Cell, cells: Point[]): void =>
    cells.forEach(([x, y]) => px(x0 + x, y0 + y, key));

  // Hoodie: light on the left shoulder, rim light on the right one.
  for (let y = 43; y < SPRITE_SIZE; y++) {
    const half = Math.min(24, 14 + Math.round((y - 43) * 1.6));
    rect(32 - half, y, half * 2, 1, "t");
  }
  for (let x = 8; x < 56; x++) {
    const top = grid.findIndex((row) => row[x] === "t");
    if (top < 0) continue;
    px(x, top, x < 32 ? "T" : "B");
    if (x < 30) px(x, top + 1, "T");
  }
  ellipse(32, 43, 8.5, 3.2, "x"); // hood opening
  rect(29, 46, 1, 3, "T"); // drawstrings
  rect(34, 46, 1, 3, "T");

  // Neck, with the chin's shadow.
  rect(28, 38, 8, 6, "s");
  rect(28, 38, 8, 2, "d");

  // The head, one cell lower on a nod.
  const dy = pose.head;
  ellipse(32, 14 + dy, 13.6, 9.6, "K"); // hair behind the head
  rect(19, 14 + dy, 3, 12, "K");
  rect(43, 14 + dy, 3, 11, "K");
  rect(20, 27 + dy, 2, 5, "s"); // ears
  rect(43, 27 + dy, 2, 5, "d");
  ellipse(32, 27 + dy, 11, 12.2, "s"); // face
  rect(22, 21 + dy, 21, 11, "s");
  for (let y = 22 + dy; y < 39 + dy; y++) {
    const last = grid[y].lastIndexOf("s");
    if (last > 38) {
      px(last, y, "d");
      if (y > 30 + dy) px(last - 1, y, "d");
    }
  }
  rect(24, 32 + dy, 2, 2, "S"); // cheek light
  // Fringe, parted right of centre.
  for (let x = 21; x <= 43; x++) {
    const fringe = x < 35 ? 18 - Math.round((x - 21) * 0.18) : 15 + Math.round((x - 35) * 0.4);
    for (let y = 12; y <= fringe; y++) px(x, y + dy, "K");
  }
  const hairLights: Array<[x: number, y: number, length: number]> = [
    [23, 8, 8],
    [27, 6, 9],
    [36, 8, 6],
    [24, 12, 6],
    [37, 12, 4],
    [26, 15, 4],
  ];
  hairLights.forEach(([x, y, length]) => rect(x, y + dy, length, 1, "k"));
  // Rim light: one cell on the hair's outer edge.
  for (let y = 7 + dy; y < 26 + dy; y++) {
    const first = grid[y].indexOf("K");
    const last = grid[y].lastIndexOf("K");
    if (first >= 0 && first < 24) px(first, y, "B");
    if (last > 40) px(last, y, "B");
  }
  // ...and over the crown, so the dark hair has an edge on the dark field all the way round.
  for (let x = 19; x <= 45; x++) {
    const top = grid.findIndex((row) => row[x] === "K" || row[x] === "k");
    if (top >= 0 && top < 14 + dy) px(x, top, "B");
  }
  // Eyebrows.
  const browY = 22 - pose.brows + dy;
  rect(24, browY, 6, 1, "g");
  rect(35, browY, 6, 1, "g");
  // Glasses and eyes.
  for (const x0 of [22, 34]) {
    rect(x0, 24 + dy, 9, 7, "g");
    rect(x0 + 1, 25 + dy, 7, 5, "l");
    if (pose.eyes === "closed") {
      rect(x0 + 2, 28 + dy, 4, 1, "g");
    } else {
      rect(x0 + 2, 26 + dy, 4, 3, "w");
      const pupilX = x0 + PUPIL_X[pose.eyes];
      if (pose.eyes === "down") {
        rect(x0 + 2, 26 + dy, 4, 1, "s"); // lowered lid
        rect(pupilX, 27 + dy, 2, 2, "g");
      } else {
        rect(pupilX, 26 + dy, 2, 3, "g");
        px(pupilX, 26 + dy, "w"); // sparkle
      }
    }
    LENS_GLINT[pose.lens].forEach(([x, y]) => px(x0 + x, y + dy, "b"));
  }
  rect(31, 26 + dy, 3, 1, "g"); // bridge
  rect(20, 25 + dy, 2, 1, "g"); // temples
  rect(43, 25 + dy, 2, 1, "g");
  // Nose.
  px(32, 32 + dy, "d");
  px(32, 33 + dy, "d");
  px(33, 33 + dy, "d");
  // Mouth.
  if (pose.mouth === "open") {
    rect(31, 35 + dy, 2, 2, "m");
  } else if (pose.mouth === "grin") {
    rect(28, 35 + dy, 8, 1, "m");
    rect(29, 36 + dy, 6, 1, "w");
    rect(29, 37 + dy, 6, 1, "m");
  } else {
    rect(29, 36 + dy, 6, 1, "m");
    px(28, 35 + dy, "m");
    px(35, 35 + dy, "m");
  }

  // Laptop, seen from behind: lit top edge, glowing mark.
  rect(11, 47, 42, 15, "L");
  rect(11, 47, 42, 1, "M");
  rect(11, 47, 1, 15, "M");
  rect(52, 48, 1, 14, "N");
  rect(12, 61, 41, 1, "N");
  px(11, 47, ".");
  px(52, 47, ".");
  rect(30, 52, 4, 4, "B");
  rect(31, 53, 2, 2, pose.logo ? "w" : "b");

  // Desk.
  rect(5, 62, 58, 1, "M");
  rect(3, 63, 61, 1, "D");

  // Hands on the keys, beside the lid: lifted, resting or pressing.
  const hand = (x: number, w: number, lift: -1 | 0 | 1, fill: Cell, light: Cell): void => {
    const top = 59 + lift;
    rect(x, top, w, 62 - top, fill);
    rect(x + (light === "S" ? 1 : 0), top - 1, w - 1, 1, light);
  };
  hand(7, 4, pose.leftHand, "s", "S");
  hand(53, 3, pose.rightHand, "d", "s");

  // Mug, with steam.
  rect(57, 56, 5, 6, "l");
  rect(57, 58, 5, 1, "B");
  rect(61, 56, 1, 6, "u");
  px(62, 58, "l");
  px(62, 59, "l");
  STEAM[pose.steam].forEach(([x, y]) => px(x, y, "v"));

  // Code in the air: </> and { }, bobbing against each other, and a cursor.
  const tagY = 30 - pose.glyphs;
  stamp(2, tagY, "b", LESS);
  stamp(6, tagY, "b", SLASH);
  stamp(10, tagY, "b", mirrored(LESS));
  const braceY = 17 + pose.glyphs;
  stamp(50, braceY, "B", BRACE);
  stamp(55, braceY, "B", mirrored(BRACE));
  if (pose.cursor) rect(53, 31, 3, 1, "b");

  return grid.map((row) => row.join(""));
}

/** Length of the idle loop. */
export const LOOP_MS = 12_000;

interface Beat {
  until: number;
  /** Milliseconds per keystroke; absent = the hands rest. */
  keystroke?: number;
  eyes: Exclude<Pose["eyes"], "closed">;
  brows?: 1;
  mouth?: Pose["mouth"];
}

// Three bursts of typing; between them a look up, a read of the code in the
// air, and a pleased look at the end.
const SCRIPT: Beat[] = [
  { until: 3200, keystroke: 120, eyes: "down" },
  { until: 4000, eyes: "front" },
  { until: 6600, keystroke: 120, eyes: "down" },
  { until: 7400, eyes: "left", brows: 1 },
  { until: 8000, eyes: "right" },
  { until: 10_400, keystroke: 90, eyes: "down" },
  { until: LOOP_MS, eyes: "front", brows: 1, mouth: "grin" },
];

const BLINK_EVERY_MS = 3700;
const BLINK_MS = 130;
/** The first blink comes a while after the picture is whole. */
const FIRST_BLINK_MS = 1500;

/** The pose at a moment of the idle loop (any clock value; the loop repeats). */
export function poseAt(ms: number): Pose {
  const t = ((ms % LOOP_MS) + LOOP_MS) % LOOP_MS;
  const beat = SCRIPT.find((b) => t < b.until) ?? SCRIPT[SCRIPT.length - 1];
  const stroke = beat.keystroke ? Math.floor(t / beat.keystroke) : undefined;
  const typing = stroke !== undefined;
  const leftHand = !typing ? 0 : stroke % 2 === 0 ? 1 : -1;
  return {
    eyes: (t + BLINK_EVERY_MS - FIRST_BLINK_MS) % BLINK_EVERY_MS < BLINK_MS ? "closed" : beat.eyes,
    brows: beat.brows ?? 0,
    // Now and then the mouth rounds in concentration.
    mouth: beat.mouth ?? (typing && stroke % 16 >= 13 ? "open" : "smile"),
    leftHand,
    rightHand: leftHand === 0 ? 0 : leftHand === 1 ? -1 : 1,
    head: typing && stroke % 4 === 0 ? 1 : 0,
    cursor: Math.floor(t / 530) % 2 === 0,
    steam: (Math.floor(t / 420) % 3) as Pose["steam"],
    glyphs: (Math.floor(t / 900) % 2) as Pose["glyphs"],
    logo: (Math.floor(t / 1300) % 2) as Pose["logo"],
    lens: typing ? ((Math.floor(t / 240) % 3) as Pose["lens"]) : 0,
  };
}

/**
 * Length of the intro: the picture is put together like a jigsaw, one pixel
 * at a time in its own place, slowly at first, then faster and faster.
 */
export const INTRO_MS = 1800;

/** The last pixel goes down here; the whole picture then holds a moment before it moves. */
const PLACED_BY_MS = 1650;
/** Below 1: the first pieces go down one by one, the rest in a rush. */
const PACE = 0.45;

export interface IntroPixel {
  /** Its place in the picture. */
  x: number;
  y: number;
  key: PaletteKey;
  /** When it is put down (ms into the intro). */
  appear: number;
}

/** Small seeded generator, so the order is the same on every visit. */
function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** One entry per filled cell, in the (shuffled) order they are put down. */
export function introPixels(rows: string[], seed = 7): IntroPixel[] {
  const cells: Array<Omit<IntroPixel, "appear">> = [];
  rows.forEach((row, y) => {
    [...row].forEach((key, x) => {
      if (key !== ".") cells.push({ x, y, key: key as PaletteKey });
    });
  });
  const random = mulberry32(seed);
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  const last = Math.max(1, cells.length - 1);
  return cells.map((cell, i) => ({ ...cell, appear: PLACED_BY_MS * (i / last) ** PACE }));
}

/** One SVG path per colour (runs of cells, a cell = 1 unit), for a static picture. */
export function spritePaths(rows: string[]): Partial<Record<PaletteKey, string>> {
  const paths: Partial<Record<PaletteKey, string>> = {};
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const key = row[x];
      let end = x + 1;
      while (end < row.length && row[end] === key) end++;
      if (key !== ".") {
        const width = end - x;
        const k = key as PaletteKey;
        paths[k] = `${paths[k] ?? ""}M${x} ${y}h${width}v1h-${width}z`;
      }
      x = end;
    }
  });
  return paths;
}
