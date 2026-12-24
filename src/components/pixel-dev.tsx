"use client";

import { useEffect, useRef } from "react";
import {
  INTRO_MS,
  introPixels,
  PALETTE,
  poseAt,
  renderSprite,
  REST_POSE,
  SPRITE_SIZE,
  spritePaths,
  type PaletteKey,
} from "@/lib/pixel-dev";
import { cn } from "@/lib/utils";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const REST = renderSprite(REST_POSE);
const REST_PATHS = Object.entries(spritePaths(REST)) as Array<[PaletteKey, string]>;

/**
 * The intro plays once per page load. Set when it has finished, so coming
 * back to Home from another page starts on the whole picture; a visitor who
 * left before it finished sees it again.
 */
let introPlayed = false;

/**
 * The home hero's figure: a pixel-art developer at a laptop, drawn on a
 * canvas from src/lib/pixel-dev.ts. On the first visit it is put together
 * like a jigsaw, pixel by pixel, each in its place; after that (and at once on
 * a later return to the page) it types, blinks and looks around in a loop. It stands at the bottom centre of its box, as large as
 * whole device pixels allow. Reduced motion gets the finished picture, still;
 * without JavaScript a static SVG of it stands in.
 */
export function PixelDev({ className }: { className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!box || !canvas || !context) return;

    let cell = 1;
    const fit = (): void => {
      const dpr = window.devicePixelRatio || 1;
      const side = Math.min(box.clientWidth, box.clientHeight);
      cell = Math.max(1, Math.floor((side * dpr) / SPRITE_SIZE));
      const size = (cell * SPRITE_SIZE) / dpr;
      canvas.width = canvas.height = cell * SPRITE_SIZE;
      canvas.style.width = canvas.style.height = `${size}px`;
      canvas.style.left = `${Math.round((box.clientWidth - size) / 2)}px`;
    };
    const paint = (rows: string[]): void => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      rows.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
          const key = row[x];
          if (key === ".") continue;
          context.fillStyle = PALETTE[key as PaletteKey];
          context.fillRect(x * cell, y * cell, cell, cell);
        }
      });
    };

    /** Refits the canvas when its box changes size (a resize clears it), then calls back. */
    const onResize = (after: () => void): (() => void) => {
      if (typeof ResizeObserver === "undefined") return () => {};
      const observer = new ResizeObserver(() => {
        fit();
        after();
      });
      observer.observe(box);
      return () => observer.disconnect();
    };

    fit();
    if (window.matchMedia(REDUCED_MOTION).matches) {
      paint(REST);
      return onResize(() => paint(REST));
    }

    const pixels = introPixels(REST);
    const paintIntro = (t: number): void => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      for (const pixel of pixels) {
        if (t < pixel.appear) break; // they come in order of appearance
        context.fillStyle = PALETTE[pixel.key];
        context.fillRect(pixel.x * cell, pixel.y * cell, cell, cell);
      }
    };

    const skipIntro = introPlayed;
    let frame = 0;
    let start: number | undefined;
    let shown = ""; // the pose on the canvas, so identical frames are skipped
    let repaint = (): void => {}; // draws what the canvas last showed
    const tick = (now: number): void => {
      start ??= now;
      const t = now - start + (skipIntro ? INTRO_MS : 0);
      if (t < INTRO_MS) {
        repaint = () => paintIntro(t);
        repaint();
      } else {
        introPlayed = true;
        const pose = poseAt(t - INTRO_MS);
        const key = JSON.stringify(pose);
        if (key !== shown) {
          shown = key;
          const rows = renderSprite(pose);
          repaint = () => paint(rows);
          repaint();
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    // The observer runs after the frame's paint, so waiting for the next frame
    // would show the cleared canvas: paint the same picture again at once.
    const unobserve = onResize(() => repaint());

    return () => {
      cancelAnimationFrame(frame);
      unobserve();
    };
  }, []);

  return (
    <div
      ref={boxRef}
      role="img"
      aria-label="Pixel-art developer typing on a laptop"
      className={cn("relative", className)}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute bottom-0 [image-rendering:pixelated]"
      />
      <noscript>
        <svg
          aria-hidden="true"
          viewBox={`0 0 ${SPRITE_SIZE} ${SPRITE_SIZE}`}
          preserveAspectRatio="xMidYMax meet"
          shapeRendering="crispEdges"
          className="absolute inset-0 size-full"
        >
          {REST_PATHS.map(([key, d]) => (
            <path key={key} d={d} fill={PALETTE[key]} />
          ))}
        </svg>
      </noscript>
    </div>
  );
}
