import { describe, expect, it } from "vitest";
import {
  INTRO_MS,
  introPixels,
  LOOP_MS,
  PALETTE,
  poseAt,
  renderSprite,
  REST_POSE,
  SPRITE_SIZE,
  spritePaths,
  type Pose,
} from "@/lib/pixel-dev";

const rest = renderSprite(REST_POSE);
const filled = (rows: string[]) => rows.join("").replaceAll(".", "").length;

/** Cells that differ between two sprites, as "x,y". */
function changed(a: string[], b: string[]): Array<[number, number]> {
  const cells: Array<[number, number]> = [];
  for (let y = 0; y < SPRITE_SIZE; y++) {
    for (let x = 0; x < SPRITE_SIZE; x++) if (a[y][x] !== b[y][x]) cells.push([x, y]);
  }
  return cells;
}

const pose = (overrides: Partial<Pose>): string[] => renderSprite({ ...REST_POSE, ...overrides });
/** Samples the idle loop every 10ms. */
const loop = (): Pose[] => Array.from({ length: LOOP_MS / 10 }, (_, i) => poseAt(i * 10));

describe("renderSprite (the pixel-art developer)", () => {
  it("is a 64 x 64 grid of palette keys and empty cells", () => {
    expect(rest).toHaveLength(SPRITE_SIZE);
    for (const row of rest) {
      expect(row).toHaveLength(SPRITE_SIZE);
      for (const key of row) expect(key === "." || key in PALETTE).toBe(true);
    }
  });

  it("draws the same picture for the same pose", () => {
    expect(renderSprite(REST_POSE)).toEqual(rest);
  });

  it("has the laptop's glowing mark, the desk and both hands", () => {
    expect(rest[52].slice(30, 34)).toBe("BBBB");
    expect(rest[62]).toMatch(/M{40,}/);
    expect(rest[60].slice(7, 11)).toBe("ssss");
    expect(rest[60].slice(53, 56)).toBe("ddd");
  });

  it("carries the rim light over the crown, so the dark hair has an edge all the way round", () => {
    for (let x = 20; x <= 44; x++) {
      const top = rest.findIndex((row) => row[x] !== ".");
      expect(top).toBeLessThan(14);
      expect(rest[top][x]).toBe("B");
    }
  });

  it("draws the steam lighter than the hair, and the desk under the whole mug", () => {
    const steam = rest.slice(46, 55).map((row) => row.slice(57));
    expect(steam.join("")).not.toContain("k");
    expect(steam.join("").replaceAll(".", "").length).toBeGreaterThan(0);
    expect(rest[62].slice(57, 63)).toBe("MMMMMM");
  });

  it("closes the eyes inside the lenses only", () => {
    const cells = changed(rest, pose({ eyes: "closed" }));
    expect(cells.length).toBeGreaterThan(0);
    for (const [x, y] of cells) {
      expect(y).toBeGreaterThanOrEqual(25);
      expect(y).toBeLessThanOrEqual(29);
      expect((x >= 23 && x <= 29) || (x >= 35 && x <= 41)).toBe(true);
    }
  });

  it.each(["left", "right", "down"] as const)("moves the pupils when looking %s", (eyes) => {
    expect(changed(rest, pose({ eyes })).length).toBeGreaterThan(0);
  });

  it("raises the eyebrows by one row", () => {
    const raised = pose({ brows: 1 });
    expect(rest[22].slice(24, 30)).toBe("gggggg");
    expect(raised[21].slice(24, 30)).toBe("gggggg");
    expect(raised[22].slice(24, 30)).not.toContain("g");
  });

  it.each(["open", "grin"] as const)("changes the mouth only, for %s", (mouth) => {
    const cells = changed(rest, pose({ mouth }));
    expect(cells.length).toBeGreaterThan(0);
    for (const [x, y] of cells) {
      expect(y).toBeGreaterThanOrEqual(34);
      expect(y).toBeLessThanOrEqual(38);
      expect(x).toBeGreaterThanOrEqual(26);
      expect(x).toBeLessThanOrEqual(37);
    }
  });

  it("moves each hand on its own side of the laptop", () => {
    for (const [x] of changed(rest, pose({ leftHand: 1 }))) expect(x).toBeLessThan(12);
    for (const [x] of changed(rest, pose({ rightHand: -1 }))) expect(x).toBeGreaterThan(52);
    expect(changed(rest, pose({ leftHand: -1 })).length).toBeGreaterThan(0);
  });

  it("nods the head without touching the laptop or the desk", () => {
    const cells = changed(rest, pose({ head: 1 }));
    expect(cells.length).toBeGreaterThan(0);
    for (const [, y] of cells) expect(y).toBeLessThan(46);
  });

  it("keeps the small loops (cursor, steam, code, mark, lens) away from the face", () => {
    const extras = changed(rest, pose({ cursor: false, steam: 2, glyphs: 1, logo: 1 }));
    expect(extras.length).toBeGreaterThan(0);
    for (const [x, y] of extras) expect(x < 19 || x > 46 || y > 46).toBe(true);
    for (const [x, y] of changed(rest, pose({ lens: 2 }))) {
      expect(y).toBeGreaterThanOrEqual(25);
      expect(y).toBeLessThanOrEqual(29);
      expect((x >= 23 && x <= 29) || (x >= 35 && x <= 41)).toBe(true);
    }
  });
});

describe("poseAt (the idle loop)", () => {
  it("is the same for the same moment, and repeats every loop", () => {
    for (const ms of [0, 130, 3300, 7000, 11999]) {
      expect(poseAt(ms)).toEqual(poseAt(ms));
      expect(poseAt(ms + LOOP_MS)).toEqual(poseAt(ms));
    }
  });

  it("copes with a negative clock", () => {
    expect(poseAt(-50)).toEqual(poseAt(LOOP_MS - 50));
  });

  it("types with alternating hands, never both down at once", () => {
    const typing = loop().filter((p) => p.leftHand !== 0 || p.rightHand !== 0);
    expect(typing.length).toBeGreaterThan(LOOP_MS / 10 / 3);
    for (const p of typing) expect(p.leftHand).toBe(-p.rightHand);
    expect(typing.some((p) => p.leftHand === 1)).toBe(true);
    expect(typing.some((p) => p.rightHand === 1)).toBe(true);
  });

  it("looks at the screen while typing", () => {
    for (const p of loop()) {
      if (p.leftHand !== 0) expect(["down", "closed"]).toContain(p.eyes);
    }
  });

  it("rests the hands between bursts, and looks around then", () => {
    const resting = loop().filter((p) => p.leftHand === 0 && p.rightHand === 0);
    expect(resting.length).toBeGreaterThan(0);
    const looks = new Set(resting.map((p) => p.eyes));
    expect(looks.has("front")).toBe(true);
    expect(looks.has("left")).toBe(true);
    expect(looks.has("right")).toBe(true);
  });

  it("blinks, raises the eyebrows and grins at some point", () => {
    const poses = loop();
    expect(poses.some((p) => p.eyes === "closed")).toBe(true);
    expect(poses.some((p) => p.brows === 1)).toBe(true);
    expect(poses.some((p) => p.mouth === "grin")).toBe(true);
  });

  it("keeps a blink short", () => {
    const closed = loop().filter((p) => p.eyes === "closed").length * 10;
    expect(closed).toBeLessThan(LOOP_MS / 10);
  });

  it("blinks the cursor and cycles the steam", () => {
    const poses = loop();
    expect(new Set(poses.map((p) => p.cursor)).size).toBe(2);
    expect(new Set(poses.map((p) => p.steam)).size).toBe(3);
  });
});

describe("introPixels (the picture put together like a jigsaw)", () => {
  const pixels = introPixels(rest);

  it("has one pixel per filled cell, in that cell", () => {
    expect(pixels).toHaveLength(filled(rest));
    for (const p of pixels) expect(rest[p.y][p.x]).toBe(p.key);
    expect(new Set(pixels.map((p) => `${p.x},${p.y}`)).size).toBe(pixels.length);
  });

  it("puts them down in the same order every time", () => {
    expect(introPixels(rest)).toEqual(pixels);
  });

  it("puts them down all over the picture, not row by row", () => {
    const firstFifty = pixels.slice(0, 50);
    expect(new Set(firstFifty.map((p) => p.y)).size).toBeGreaterThan(20);
    expect(new Set(firstFifty.map((p) => p.x)).size).toBeGreaterThan(20);
  });

  it("is in the order of appearance, from the first moment to before the intro ends", () => {
    expect(pixels[0].appear).toBe(0);
    for (let i = 1; i < pixels.length; i++) {
      expect(pixels[i].appear).toBeGreaterThanOrEqual(pixels[i - 1].appear);
    }
    expect(pixels[pixels.length - 1].appear).toBeLessThan(INTRO_MS);
  });

  it("starts one piece at a time, then speeds up", () => {
    const at = (share: number) => pixels[Math.floor((pixels.length - 1) * share)].appear;
    const last = at(1);
    expect(at(0.1)).toBeGreaterThan(last * 0.25); // the first tenth takes over a quarter of the time
    expect(last - at(0.5)).toBeLessThan(last * 0.35); // the second half under a third
  });

  it("does not keep the visitor waiting: whole in under two seconds", () => {
    expect(INTRO_MS).toBeLessThanOrEqual(2000);
  });

  it("has nothing to put down for an empty picture", () => {
    expect(introPixels(Array(SPRITE_SIZE).fill(".".repeat(SPRITE_SIZE)))).toEqual([]);
  });

  it("copes with a picture of one pixel", () => {
    const one = Array.from({ length: SPRITE_SIZE }, (_, y) =>
      y === 3 ? `..K${".".repeat(SPRITE_SIZE - 3)}` : ".".repeat(SPRITE_SIZE),
    );
    expect(introPixels(one)).toEqual([{ x: 2, y: 3, key: "K", appear: 0 }]);
  });
});

describe("spritePaths (static SVG fallback)", () => {
  const paths = spritePaths(rest);

  it("gives one path per colour in use", () => {
    const used = new Set(rest.join("").replaceAll(".", ""));
    expect(new Set(Object.keys(paths))).toEqual(used);
  });

  it("covers exactly the filled cells", () => {
    const area = Object.values(paths)
      .flatMap((d) => [...d.matchAll(/h(\d+)v1/g)])
      .reduce((sum, match) => sum + Number(match[1]), 0);
    expect(area).toBe(filled(rest));
  });

  it("is empty for an empty picture", () => {
    expect(spritePaths(Array(SPRITE_SIZE).fill(".".repeat(SPRITE_SIZE)))).toEqual({});
  });
});
