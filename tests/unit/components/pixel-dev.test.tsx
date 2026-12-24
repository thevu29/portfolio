import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { INTRO_MS, poseAt, renderSprite, REST_POSE } from "@/lib/pixel-dev";

const filled = (rows: string[]): number => rows.join("").replaceAll(".", "").length;
const FILLED = filled(renderSprite(REST_POSE));

type Frame = (time: number) => void;

/** A fresh copy of the component: it remembers, per page load, that its intro has played. */
const load = async () => (await import("@/components/pixel-dev")).PixelDev;

/** requestAnimationFrame that only runs when the test steps it. */
function stubFrames(): { step: (time: number) => void; pending: () => number } {
  let queue: Frame[] = [];
  vi.stubGlobal("requestAnimationFrame", (frame: Frame) => queue.push(frame));
  vi.stubGlobal("cancelAnimationFrame", () => {
    queue = [];
  });
  return {
    pending: () => queue.length,
    step: (time) => {
      const frames = queue;
      queue = [];
      act(() => frames.forEach((frame) => frame(time)));
    },
  };
}

/** A 2D context that only counts what is drawn (jsdom has no canvas). */
function stubCanvas(): { fillRect: ReturnType<typeof vi.fn>; clearRect: ReturnType<typeof vi.fn> } {
  const context = { fillRect: vi.fn(), clearRect: vi.fn(), fillStyle: "" };
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
  return context;
}

function stubMotion(reduced: boolean): void {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduced && query.includes("reduce"),
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

/** A ResizeObserver the test fires by hand. */
function stubResize(): { resize: () => void } {
  const callbacks: (() => void)[] = [];
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        callbacks.push(callback);
      }
      observe(): void {}
      disconnect(): void {}
    },
  );
  return { resize: () => act(() => callbacks.forEach((callback) => callback())) };
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

describe("PixelDev (the hero's pixel-art developer)", () => {
  it("is one image with a name, its canvas hidden from assistive tech", async () => {
    const PixelDev = await load();
    stubCanvas();
    stubMotion(true);
    const { container } = render(<PixelDev />);
    expect(
      screen.getByRole("img", { name: "Pixel-art developer typing on a laptop" }),
    ).toBeInTheDocument();
    expect(container.querySelector("canvas")).toHaveAttribute("aria-hidden", "true");
  });

  it("ships a static picture for visitors without JavaScript", async () => {
    const PixelDev = await load();
    const html = renderToString(<PixelDev />);
    const fallback = html.slice(html.indexOf("<noscript>"), html.indexOf("</noscript>"));
    expect(fallback).toContain("<svg");
    expect(fallback).toContain('fill="#0088f2"');
    expect(fallback.match(/<path /g)?.length).toBeGreaterThan(10);
  });

  it("under reduced motion paints the finished picture once and never animates", async () => {
    const PixelDev = await load();
    const frames = stubFrames();
    const context = stubCanvas();
    stubMotion(true);
    render(<PixelDev />);
    expect(context.fillRect).toHaveBeenCalledTimes(FILLED);
    expect(frames.pending()).toBe(0);
  });

  it("starts empty, shows pixels one after another, and ends on the whole picture", async () => {
    const PixelDev = await load();
    const frames = stubFrames();
    const context = stubCanvas();
    stubMotion(false);
    render(<PixelDev />);
    expect(context.fillRect).not.toHaveBeenCalled();

    frames.step(1000); // the clock starts on the first frame
    frames.step(1150);
    const early = context.fillRect.mock.calls.length;
    expect(early).toBeGreaterThan(0);
    expect(early).toBeLessThan(FILLED);

    context.fillRect.mockClear();
    frames.step(1000 + INTRO_MS - 1); // every pixel has landed
    expect(context.fillRect).toHaveBeenCalledTimes(FILLED);

    context.fillRect.mockClear();
    frames.step(1000 + INTRO_MS + 20); // the idle loop takes over
    expect(context.fillRect).toHaveBeenCalledTimes(filled(renderSprite(poseAt(20))));
  });

  it("keeps moving after the intro, repainting only when the pose changes", async () => {
    const PixelDev = await load();
    const frames = stubFrames();
    const context = stubCanvas();
    stubMotion(false);
    render(<PixelDev />);
    frames.step(0);
    frames.step(INTRO_MS + 20);
    context.fillRect.mockClear();

    frames.step(INTRO_MS + 21); // same pose
    expect(context.fillRect).not.toHaveBeenCalled();
    frames.step(INTRO_MS + 400); // hands have moved
    expect(context.fillRect).toHaveBeenCalled();
    expect(frames.pending()).toBe(1);
  });

  // Resizing the canvas clears it, and the observer runs after the frame's paint:
  // waiting for the next frame would show an empty box for one frame per resize.
  it("paints the current picture again at once when its box is resized", async () => {
    const PixelDev = await load();
    const frames = stubFrames();
    const context = stubCanvas();
    const box = stubResize();
    stubMotion(false);
    render(<PixelDev />);
    frames.step(0);
    frames.step(INTRO_MS + 20);
    context.fillRect.mockClear();

    box.resize();
    expect(context.fillRect).toHaveBeenCalledTimes(filled(renderSprite(poseAt(20))));
  });

  it("paints the intro's pixels again at once when its box is resized mid-intro", async () => {
    const PixelDev = await load();
    const frames = stubFrames();
    const context = stubCanvas();
    const box = stubResize();
    stubMotion(false);
    render(<PixelDev />);
    frames.step(1000);
    context.fillRect.mockClear();
    frames.step(1900);
    const landed = context.fillRect.mock.calls.length;
    expect(landed).toBeGreaterThan(0);
    context.fillRect.mockClear();

    box.resize();
    expect(context.fillRect).toHaveBeenCalledTimes(landed);
  });

  it("stops asking for frames when it unmounts", async () => {
    const PixelDev = await load();
    const frames = stubFrames();
    stubCanvas();
    stubMotion(false);
    const { unmount } = render(<PixelDev />);
    expect(frames.pending()).toBe(1);
    unmount();
    expect(frames.pending()).toBe(0);
  });

  it("does nothing without a 2D context", async () => {
    const PixelDev = await load();
    const frames = stubFrames();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    stubMotion(false);
    expect(() => render(<PixelDev />)).not.toThrow();
    expect(frames.pending()).toBe(0);
  });

  it("plays the intro once per page load: back on the page, the picture is whole at once", async () => {
    const PixelDev = await load();
    const frames = stubFrames();
    const context = stubCanvas();
    stubMotion(false);
    const first = render(<PixelDev />);
    frames.step(0);
    frames.step(INTRO_MS + 20);
    first.unmount();
    context.fillRect.mockClear();

    render(<PixelDev />);
    frames.step(50_000); // its first frame
    expect(context.fillRect.mock.calls.length).toBeGreaterThan(FILLED * 0.95);
    context.fillRect.mockClear();
    frames.step(50_400); // and it is already typing
    expect(context.fillRect).toHaveBeenCalled();
  });

  it("plays the intro again if the visitor left before it had finished", async () => {
    const PixelDev = await load();
    const frames = stubFrames();
    const context = stubCanvas();
    stubMotion(false);
    const first = render(<PixelDev />);
    frames.step(0);
    frames.step(INTRO_MS / 2);
    first.unmount();
    context.fillRect.mockClear();

    render(<PixelDev />);
    frames.step(50_000);
    frames.step(50_150);
    const early = context.fillRect.mock.calls.length;
    expect(early).toBeGreaterThan(0);
    expect(early).toBeLessThan(FILLED);
  });
});
