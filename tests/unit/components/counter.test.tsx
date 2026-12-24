import { act, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Counter } from "@/components/counter";

/** The number sighted users see (the screen-reader copy never changes). */
const shown = (container: HTMLElement) =>
  container.querySelector('[aria-hidden="true"]')?.textContent;

type Frame = (time: number) => void;

/** IntersectionObserver that reports every observed element as on screen. */
function stubObserver(): void {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(private readonly callback: IntersectionObserverCallback) {}
      observe(target: Element): void {
        this.callback(
          [{ isIntersecting: true, target } as IntersectionObserverEntry],
          this as unknown as IntersectionObserver,
        );
      }
      disconnect(): void {}
    },
  );
}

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

const stubReducedMotion = (matches: boolean) =>
  vi.stubGlobal("matchMedia", (query: string) => ({ matches, media: query }));

afterEach(() => vi.unstubAllGlobals());

describe("Counter", () => {
  it("renders the final whole number in the markup", () => {
    const { container } = render(<Counter value={815} />);
    expect(shown(container)).toBe("815");
  });

  it("renders decimals to the given precision", () => {
    const { container } = render(<Counter value={3.69} decimals={2} />);
    expect(shown(container)).toBe("3.69");
  });

  it("keeps trailing zeros of the precision", () => {
    const { container } = render(<Counter value={4} decimals={1} />);
    expect(shown(container)).toBe("4.0");
  });

  it("gives screen readers the final number once, whatever is animating", () => {
    stubObserver();
    const frames = stubFrames();
    const { container } = render(<Counter value={815} />);
    frames.step(0);
    frames.step(200);
    expect(container.querySelector(".sr-only")).toHaveTextContent("815");
    expect(container.querySelectorAll(".sr-only")).toHaveLength(1);
  });

  it("stays on the final number where IntersectionObserver is missing", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    const { container } = render(<Counter value={815} />);
    expect(shown(container)).toBe("815");
  });

  it("does not animate under reduced motion", () => {
    stubReducedMotion(true);
    stubObserver();
    const frames = stubFrames();
    const { container } = render(<Counter value={815} />);
    expect(frames.pending()).toBe(0);
    expect(shown(container)).toBe("815");
  });

  it("counts up from zero when it scrolls into view and lands exactly on the value", () => {
    stubReducedMotion(false);
    stubObserver();
    const frames = stubFrames();
    const { container } = render(<Counter value={3.69} decimals={2} />);

    frames.step(1_000); // first frame: the clock starts
    expect(shown(container)).toBe("0.00");

    frames.step(1_300); // part way
    const midway = Number(shown(container));
    expect(midway).toBeGreaterThan(0);
    expect(midway).toBeLessThan(3.69);

    frames.step(60_000); // long after the end
    expect(shown(container)).toBe("3.69");
    expect(frames.pending()).toBe(0);
  });

  it("stops its animation when it unmounts", () => {
    stubReducedMotion(false);
    stubObserver();
    const frames = stubFrames();
    const { unmount } = render(<Counter value={815} />);
    expect(frames.pending()).toBe(1);
    unmount();
    expect(frames.pending()).toBe(0);
  });
});
