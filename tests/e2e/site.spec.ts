import { expect, test, type Locator, type Page } from "@playwright/test";
import { cv } from "../../src/content/cv";

const ROUTES = [
  { path: "/", heading: cv.profile.name, nav: "Home" },
  { path: "/projects", heading: "Projects", nav: "Projects" },
  { path: "/about", heading: "About", nav: "About" },
  { path: "/cv", heading: "CV", nav: "CV" },
] as const;

function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.on("pageerror", (err) => errors.push(err.message));
  return errors;
}

// The header has no page links (they live in the menu): the footer's are the ones that slide.
const nav = (page: Page) => page.getByRole("navigation", { name: "Pages" });
const openMenu = async (page: Page) => {
  await page.getByRole("button", { name: "Open menu" }).click();
  return page.getByRole("dialog", { name: "Menu" });
};

for (const route of ROUTES) {
  test(`${route.path} renders without console errors and the menu marks it current`, async ({
    page,
  }) => {
    const errors = collectConsoleErrors(page);
    await page.goto(route.path);
    await expect(page.getByRole("heading", { level: 1, name: route.heading })).toBeVisible();
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    const menu = await openMenu(page);
    await expect(menu.getByRole("link", { name: route.nav, exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(errors).toEqual([]);
  });
}

test("nav links navigate between pages", async ({ page }) => {
  await page.goto("/");
  await nav(page).getByRole("link", { name: "Projects" }).click();
  await expect(page).toHaveURL(/\/projects$/);
  await nav(page).getByRole("link", { name: "CV" }).click();
  await expect(page).toHaveURL(/\/cv$/);
  const menu = await openMenu(page);
  await expect(menu.getByRole("link", { name: "Home", exact: true })).not.toHaveAttribute(
    "aria-current",
    "page",
  );
});

test("the header shows the name and the menu button, no page links", async ({ page }) => {
  await page.goto("/");
  const header = page.locator("header").first();
  await expect(header.getByRole("link")).toHaveCount(1);
  await expect(header.getByRole("link", { name: cv.profile.name })).toHaveAttribute("href", "/");
  await expect(header.getByRole("button", { name: "Open menu" })).toBeVisible();
});

test.describe("page slides (pages read in nav order)", () => {
  /** Records the slide keyframes React's view transition runs. */
  const recordSlides = (page: Page) =>
    page.evaluate(() => {
      const seen: string[] = [];
      (window as unknown as { __slides: string[] }).__slides = seen;
      const sample = () => {
        for (const a of document.getAnimations()) {
          const effect = a.effect as KeyframeEffect | null;
          const name = (a as CSSAnimation).animationName;
          if (!name?.startsWith("page-slide") || !effect?.pseudoElement) continue;
          const side = effect.pseudoElement.includes("old") ? "old" : "new";
          // Direction only (sign of the resolved offset), so the distance can be tuned.
          const offset = String(
            effect.getKeyframes().find((k) => k.translate && k.translate !== "none")?.translate ??
              "",
          );
          const entry = `${side}:${offset.startsWith("-") ? "left" : "right"}`;
          if (!seen.includes(entry)) seen.push(entry);
        }
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
  const slides = (page: Page) =>
    page.evaluate(() => (window as unknown as { __slides: string[] }).__slides);
  // Before hydration a <Link> is a plain <a>: a full page load, no transition.
  const hydrated = (page: Page) => expect(page.locator("html")).toHaveClass(/\blenis\b/);

  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
  });

  test("a later page slides in from the right", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await recordSlides(page);
    await nav(page).getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect
      .poll(() => slides(page))
      .toEqual(expect.arrayContaining(["old:left", "new:right"]));
  });

  test("an earlier page slides in from the left", async ({ page }) => {
    await page.goto("/cv");
    await hydrated(page);
    await recordSlides(page);
    await nav(page).getByRole("link", { name: "Projects" }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect
      .poll(() => slides(page))
      .toEqual(expect.arrayContaining(["old:right", "new:left"]));
  });

  test("the old page is gone before the new one shows (no overlap)", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await page.evaluate(() => {
      const fades: { side: string; start: number; end: number }[] = [];
      (window as unknown as { __fades: typeof fades }).__fades = fades;
      const sample = () => {
        for (const a of document.getAnimations()) {
          const pseudo = (a.effect as KeyframeEffect | null)?.pseudoElement ?? "";
          if (!(a as CSSAnimation).animationName?.startsWith("page-fade") || !pseudo) continue;
          const side = pseudo.includes("old") ? "old" : "new";
          if (fades.some((f) => f.side === side)) continue;
          const { delay = 0, duration = 0 } = a.effect!.getComputedTiming();
          fades.push({ side, start: Number(delay), end: Number(delay) + Number(duration) });
        }
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    await nav(page).getByRole("link", { name: "Projects" }).click();
    const fades = await expect
      .poll(() =>
        page.evaluate(
          () =>
            (window as unknown as { __fades: { side: string; start: number; end: number }[] })
              .__fades,
        ),
      )
      .toHaveLength(2)
      .then(() =>
        page.evaluate(
          () =>
            (window as unknown as { __fades: { side: string; start: number; end: number }[] })
              .__fades,
        ),
      );
    const old = fades.find((f) => f.side === "old")!;
    const next = fades.find((f) => f.side === "new")!;
    expect(next.start).toBeGreaterThanOrEqual(old.end);
  });

  test("still slides where view-transition-class is ignored (iOS Safari)", async ({ page }) => {
    // React tags the page with style.viewTransitionClass; on iOS that never
    // matched, leaving the browser's default in-place crossfade (overlap).
    await page.addInitScript(() => {
      Object.defineProperty(CSSStyleDeclaration.prototype, "viewTransitionClass", {
        configurable: true,
        get: () => "",
        set: () => {},
      });
    });
    await page.goto("/");
    await hydrated(page);
    await recordSlides(page);
    await nav(page).getByRole("link", { name: "About" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-slide", "forward");
    await expect
      .poll(() => slides(page))
      .toEqual(expect.arrayContaining(["old:left", "new:right"]));
    // Cleared once the slide is over.
    await expect(page.locator("html")).not.toHaveAttribute("data-slide", { timeout: 3_000 });
  });

  test("the nav stays put while the page slides", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("header").first()).toHaveCSS("view-transition-name", "site-header");
  });

  test("no slide under reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await hydrated(page);
    await nav(page).getByRole("link", { name: "Projects" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Projects" })).toBeVisible();
    const running = await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => (a as CSSAnimation).animationName?.startsWith("page-slide"))
        .map((a) => a.effect?.getComputedTiming().duration),
    );
    expect(running.every((d) => d === 0)).toBe(true);
  });
});

test.describe("home hero", () => {
  test("names the person, states the role and offers the contact link", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator("[data-field]").first();
    await expect(hero.getByRole("heading", { level: 1, name: cv.profile.name })).toBeVisible();
    await expect(hero.getByText("Software engineer building reliable web products.")).toBeVisible();
    await expect(hero.getByRole("link", { name: /Let's talk/ })).toHaveAttribute(
      "href",
      `mailto:${cv.profile.email}`,
    );
  });

  test("hangs a staff badge that leads to the About page", async ({ page }) => {
    await page.goto("/");
    const badge = page
      .locator("[data-field]")
      .first()
      .getByRole("link", { name: `About ${cv.profile.name}` });
    await expect(badge).toBeVisible();
    await expect(badge).toContainText(cv.profile.title);
    await expect(badge).toHaveAttribute("href", "/about");
  });

  test("the badge stays off phones, where the figure has the field to itself", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await expect(page.getByRole("link", { name: `About ${cv.profile.name}` })).toBeHidden();
  });

  test("beside the badge, the contact chip shows the address, not the badge's name and title again", async ({
    page,
  }) => {
    await page.goto("/");
    const chip = page
      .locator("[data-field]")
      .first()
      .getByRole("link", { name: /Let's talk/ });
    await expect(chip.getByText(cv.profile.email)).toBeVisible();
    await expect(chip.getByText(cv.profile.title)).toBeHidden();
    await expect(chip.locator("img")).toBeHidden();
  });

  test("on phones, with no badge, the contact chip keeps the photo, the name and the title", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    const chip = page
      .locator("[data-field]")
      .first()
      .getByRole("link", { name: /Let's talk/ });
    await expect(chip.getByText(cv.profile.name)).toBeVisible();
    await expect(chip.getByText(cv.profile.title)).toBeVisible();
    await expect(chip.locator("img")).toBeVisible();
    await expect(chip.getByText(cv.profile.email)).toBeHidden();
  });
});

test.describe("hero figure (pixel-art developer)", () => {
  const figure = (page: Page) =>
    page
      .locator("[data-field]")
      .first()
      .getByRole("img", { name: "Pixel-art developer typing on a laptop" });
  /** How many cells of the 64 x 64 picture are painted, and a fingerprint of the canvas. */
  const painted = (page: Page) =>
    figure(page)
      .locator("canvas")
      .evaluate((canvas: HTMLCanvasElement) => {
        const cell = canvas.width / 64;
        const data = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
        let cells = 0;
        for (let y = 0; y < 64; y++) {
          for (let x = 0; x < 64; x++) {
            const i =
              (Math.floor((y + 0.5) * cell) * canvas.width + Math.floor((x + 0.5) * cell)) * 4;
            if (data[i + 3] > 0) cells++;
          }
        }
        return { cells, whole: Number.isInteger(cell), print: canvas.toDataURL() };
      });
  const WHOLE = 1700; // every pose fills a little over 1800 cells

  test("is put together pixel by pixel, then keeps moving", async ({ page }) => {
    // Paused before the page loads: time only moves when the test runs it.
    await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
    await page.goto("/");
    await expect(async () => {
      await page.clock.runFor(16);
      expect(
        await figure(page)
          .locator("canvas")
          .evaluate((c: HTMLCanvasElement) => c.width),
      ).toBeGreaterThan(64);
    }).toPass();

    await page.clock.runFor(300);
    const early = await painted(page);
    expect(early.whole).toBe(true);
    expect(early.cells).toBeGreaterThan(0);
    expect(early.cells).toBeLessThan(WHOLE / 2);

    await page.clock.runFor(700);
    const later = (await painted(page)).cells;
    expect(later).toBeGreaterThan(early.cells);
    expect(later).toBeLessThan(WHOLE);

    await page.clock.runFor(1200);
    const whole = await painted(page);
    expect(whole.cells).toBeGreaterThan(WHOLE);
    await page.clock.runFor(600);
    expect((await painted(page)).print).not.toBe(whole.print);
  });

  test("plays the intro on the first visit only: back from another page it is whole at once", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    await expect
      .poll(async () => (await painted(page)).cells, { timeout: 8_000 })
      .toBeGreaterThan(WHOLE);

    await nav(page).getByRole("link", { name: "About" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "About" })).toBeVisible();
    await page.locator("header").first().getByRole("link", { name: cv.profile.name }).click();
    await expect(page.getByRole("heading", { level: 1, name: cv.profile.name })).toBeVisible();

    // The first thing it paints is the whole figure, not scattered pixels.
    await expect.poll(async () => (await painted(page)).cells).toBeGreaterThan(0);
    expect((await painted(page)).cells).toBeGreaterThan(WHOLE);
  });

  test("under reduced motion it is whole at once and stays still", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect.poll(async () => (await painted(page)).cells).toBeGreaterThan(WHOLE);
    const first = await painted(page);
    await page.waitForTimeout(700);
    expect((await painted(page)).print).toBe(first.print);
  });

  for (const size of [
    { width: 1440, height: 900 },
    { width: 1024, height: 768 },
    { width: 375, height: 667 },
  ]) {
    test(`stands clear of the name and the contact chip at ${size.width}x${size.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(size);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      const hero = page.locator("[data-field]").first();
      const canvas = (await figure(page).locator("canvas").boundingBox())!;
      const name = (await hero.getByRole("heading", { level: 1 }).boundingBox())!;
      const chip = (await hero.getByRole("link", { name: /Let's talk/ }).boundingBox())!;
      expect(canvas.width).toBeGreaterThan(190);
      expect(canvas.y).toBeGreaterThanOrEqual(80); // below the header bar
      expect(canvas.y + canvas.height).toBeLessThanOrEqual(name.y + 1);
      expect(canvas.y + canvas.height).toBeLessThanOrEqual(chip.y + 1);
    });
  }
});

test.describe("links that underline on hover do it with a spring", () => {
  const line = (link: Locator) =>
    link.locator(".spring-underline").evaluate((el) => {
      const style = getComputedStyle(el, "::after");
      return { scale: new DOMMatrix(style.transform).a, easing: style.transitionTimingFunction };
    });

  /** Hovers the link: its line starts at nothing, overshoots, settles, and goes again on leaving. */
  async function expectSpring(page: Page, link: Locator): Promise<void> {
    await link.scrollIntoViewIfNeeded();
    expect((await line(link)).scale).toBe(0);
    await link.hover();
    expect((await line(link)).easing).toContain("linear(");
    let peak = 0;
    await expect
      .poll(async () => {
        const { scale } = await line(link);
        peak = Math.max(peak, scale);
        return scale;
      })
      .toBeCloseTo(1, 2);
    expect(peak).toBeGreaterThanOrEqual(1);
    await expect(link).toHaveCSS("text-decoration-line", "none");
    await page.mouse.move(0, 0);
    await expect.poll(async () => (await line(link)).scale).toBe(0);
  }

  test("footer page links and the footer's email", async ({ page }) => {
    await page.goto("/");
    await expectSpring(page, nav(page).getByRole("link", { name: "About" }));
    await expectSpring(
      page,
      page.locator("footer").getByRole("link", { name: cv.profile.email, exact: true }),
    );
  });

  test("the profile links of the closing call to action", async ({ page }) => {
    await page.goto("/");
    const cta = page.getByRole("region", { name: "Let's build something." });
    await expectSpring(page, cta.getByRole("link", { name: "GitHub" }));
  });

  test("the company name on the timeline", async ({ page }) => {
    await page.goto("/about");
    await expectSpring(page, page.getByRole("link", { name: cv.experience[0].company }).first());
  });

  test("the contact links in the menu", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    const menu = await openMenu(page);
    await expect(menu.getByRole("link", { name: "Download CV" })).toBeVisible();
    for (const name of [cv.profile.email, "GitHub", "LinkedIn", "Download CV"]) {
      await expect(menu.getByRole("link", { name }).locator(".spring-underline")).toHaveCount(1);
    }
    await expectSpring(page, menu.getByRole("link", { name: "GitHub" }));
  });
});

test.describe("header", () => {
  const header = (page: Page) => page.locator("header").first();

  test("is bare at the top of every page, so it takes the page's own ground", async ({ page }) => {
    for (const route of ROUTES) {
      await page.goto(route.path);
      await expect(header(page)).toHaveCSS("position", "fixed");
      await expect(header(page)).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      await expect(header(page)).toHaveCSS("border-bottom-width", "0px");
    }
  });

  test("slides away on the way down and comes back on the way up", async ({ page }) => {
    await page.goto("/projects");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    await page.mouse.move(600, 400);
    await page.mouse.wheel(0, 1200);
    await expect(header(page)).toHaveAttribute("data-hidden", "");
    await expect(header(page)).not.toBeInViewport();

    await page.mouse.wheel(0, -200);
    await expect(header(page)).not.toHaveAttribute("data-hidden");
    await expect(header(page)).toBeInViewport();
    // Away from the top it needs its own ground to stay readable over the page.
    await expect(header(page)).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(header(page).getByRole("link", { name: cv.profile.name })).toBeVisible();
  });

  test("hides on every page, also after its own link brought the visitor there", async ({
    page,
  }) => {
    await page.goto("/projects");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    await header(page).getByRole("link", { name: cv.profile.name }).click();
    await expect(page.getByRole("heading", { level: 1, name: cv.profile.name })).toBeVisible();
    await page.mouse.move(600, 400);
    await page.mouse.wheel(0, 1200);
    await expect(header(page)).toHaveAttribute("data-hidden", "");
    await expect(header(page)).not.toBeInViewport();
  });

  test("keyboard focus brings a hidden bar back", async ({ page }) => {
    await page.goto("/projects");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    await page.mouse.move(600, 400);
    await page.mouse.wheel(0, 1200);
    await expect(header(page)).toHaveAttribute("data-hidden", "");
    await header(page).getByRole("link", { name: cv.profile.name }).focus();
    await expect(header(page)).toBeInViewport();
  });
});

test.describe("menu", () => {
  const button = (page: Page) => page.getByRole("button", { name: "Open menu" });
  const menu = (page: Page) => page.getByRole("dialog", { name: "Menu" });
  const hydrated = (page: Page) => expect(page.locator("html")).toHaveClass(/\blenis\b/);

  test("opens from the keyboard, closes on Escape and gives focus back", async ({ page }) => {
    await page.goto("/about");
    await hydrated(page);
    await button(page).focus();
    await page.keyboard.press("Enter");
    await expect(menu(page)).toBeVisible();
    await expect(menu(page).getByRole("link", { name: "Download CV" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu(page)).toBeHidden();
    await expect(button(page)).toBeFocused();
  });

  test("a page link changes the page and closes the menu", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await button(page).click();
    await menu(page)
      .getByRole("navigation", { name: "Menu" })
      .getByRole("link", { name: "Projects" })
      .click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(menu(page)).toBeHidden();
    await expect(page.getByRole("heading", { level: 1, name: "Projects" })).toBeVisible();
  });

  test("the page behind does not scroll while the menu is open", async ({ page }) => {
    await page.goto("/");
    await hydrated(page);
    await button(page).click();
    await expect(menu(page)).toBeVisible();
    await page.mouse.move(640, 360);
    await page.mouse.wheel(0, 1500);
    await page.waitForTimeout(600); // longer than Lenis takes to settle a wheel step
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });

  test("fits a 375px screen", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");
    await hydrated(page);
    await button(page).click();
    await expect(menu(page)).toBeVisible();
    const overflow = await menu(page).evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("home still shows the name, the links and the numbers", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: cv.profile.name })).toBeVisible();
    await expect(page.getByRole("link", { name: cv.profile.email, exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Things I've shipped" })).toBeVisible();
    const numbers = page.locator("dl").first();
    await expect(numbers).toContainText("5+");
    await expect(numbers).toContainText("Years of experience");
    await expect(numbers.locator(".reveal").first()).toHaveCSS("opacity", "1");
  });

  test("the hero figure is a static picture", async ({ page }) => {
    await page.goto("/");
    const figure = page.getByRole("img", { name: "Pixel-art developer typing on a laptop" });
    await expect(figure.locator("svg")).toBeVisible();
    expect(await figure.locator("svg path").count()).toBeGreaterThan(10);
  });
});

test("project photos are decorative: the card is named by its project", async ({ page }) => {
  await page.goto("/projects");
  for (const project of cv.projects) {
    const card = page.locator(`#${project.slug}`);
    await expect(card.getByRole("heading", { level: 2, name: project.name })).toBeVisible();
    if (project.image) await expect(card.locator("img")).toHaveAttribute("alt", "");
  }
  await expect(page.locator("main")).toContainText("illustrative stock images");
});

test.describe("CV page", () => {
  test("lists every company, role, project and school as HTML", async ({ page }) => {
    await page.goto("/cv");
    const main = page.locator("main");
    for (const exp of cv.experience) {
      await expect(main).toContainText(exp.company);
      for (const role of exp.roles) await expect(main).toContainText(role.title);
    }
    for (const project of cv.projects) {
      await expect(main).toContainText(project.name);
    }
    for (const edu of cv.education) await expect(main).toContainText(edu.school);
  });

  test("hides the phone number (it stays in the PDF only)", async ({ page }) => {
    await page.goto("/cv");
    await expect(page.getByRole("link", { name: cv.profile.email }).first()).toBeVisible();
    await expect(page.locator("body")).not.toContainText(cv.profile.phone);
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  });

  test("has no Portfolio link (it stays in the PDF only)", async ({ page }) => {
    await page.goto("/cv");
    await expect(page.getByRole("link", { name: "GitHub" }).first()).toBeVisible();
    await expect(page.locator("main").getByRole("link", { name: "Portfolio" })).toHaveCount(0);
  });

  test("puts the download first and shows where each profile link leads", async ({ page }) => {
    await page.goto("/cv");
    const main = page.getByRole("main");
    const download = main.getByRole("link", { name: "Download PDF" });
    const email = main.getByRole("link", { name: cv.profile.email }).first();
    const [downloadBox, emailBox] = [await download.boundingBox(), await email.boundingBox()];
    expect(downloadBox!.y).toBeLessThan(emailBox!.y);
    // The tile's value is the address, not the label said twice.
    await expect(main.getByRole("link", { name: /^github\.com\/\S+$/ })).toHaveAttribute(
      "href",
      cv.profile.github,
    );
    await expect(main.getByRole("link", { name: /^linkedin\.com\/\S+$/ })).toHaveAttribute(
      "href",
      cv.profile.linkedin,
    );
  });

  test("Download PDF serves the generated PDF", async ({ page, request }) => {
    await page.goto("/cv");
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.getByRole("link", { name: "Download PDF" }).click(),
    ]);
    expect(download.suggestedFilename()).toBe("CV_NguyenTheVu.pdf");

    const res = await request.get("/CV_NguyenTheVu.pdf");
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("application/pdf");
    expect((await res.body()).subarray(0, 5).toString("latin1")).toBe("%PDF-");
  });
});

test("home project cards jump to that project on /projects", async ({ page }) => {
  await page.goto("/");
  const target = cv.projects[2];
  await page
    .getByRole("link", { name: new RegExp(target.name) })
    .first()
    .click();
  await expect(page).toHaveURL(new RegExp(`/projects#${target.slug}$`));
  await expect(page.locator(`#${target.slug}`)).toBeInViewport();
});

for (const size of [
  { width: 1440, height: 900 },
  { width: 375, height: 812 },
]) {
  test(`a jump to a project lands its title clear of the header bar at ${size.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(size);
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    const [target] = cv.projects;
    const card = page.getByRole("link", { name: target.name }).last();
    await card.scrollIntoViewIfNeeded();
    await card.click();
    await expect(page).toHaveURL(new RegExp(`/projects#${target.slug}$`));
    const title = page.locator(`#${target.slug} h2`);
    await expect(title).toBeInViewport();
    // Wait for the jump to settle (it scrolls up the page, which brings the bar back).
    let last = -1;
    await expect
      .poll(async () => {
        const y = await page.evaluate(() => window.scrollY);
        const settled = y === last;
        last = y;
        return settled;
      })
      .toBe(true);
    const header = page.locator("header").first();
    await expect.poll(async () => (await header.boundingBox())!.y).toBe(0); // the bar has slid back in
    const bar = (await header.boundingBox())!;
    const heading = (await title.boundingBox())!;
    expect(heading.y).toBeGreaterThanOrEqual(bar.y + bar.height);
  });
}

test("the header bar has its ground when a page loads already scrolled", async ({ page }) => {
  await page.goto(`/projects#${cv.projects[2].slug}`);
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(200);
  await expect(page.locator("header").first()).toHaveAttribute("data-floating", "");
  await expect(page.locator("header").first()).not.toHaveCSS(
    "background-color",
    "rgba(0, 0, 0, 0)",
  );
});

test("no id is used twice in the document, even with earlier pages kept by the router", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  for (const route of ROUTES.slice(1)) {
    await nav(page).getByRole("link", { name: route.nav }).click();
    await expect(page.getByRole("heading", { level: 1, name: route.heading })).toBeVisible();
  }
  const duplicates = await page.evaluate(() => {
    const ids = [...document.querySelectorAll("[id]")].map((el) => el.id);
    return [...new Set(ids.filter((id, i) => ids.indexOf(id) !== i))];
  });
  expect(duplicates).toEqual([]);
});

for (const width of [1440, 375]) {
  test(`under reduced motion every capability on About is readable at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/about");
    const items = page.getByRole("list", { name: "What I do" }).getByRole("listitem");
    await expect(items).toHaveCount(cv.capabilities.length);
    for (const item of await items.all()) {
      const box = (await item.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
    }
  });
}

test("projects page shows full details without toggles", async ({ page }) => {
  await page.goto("/projects");
  for (const project of cv.projects) {
    await expect(page.locator(`#${project.slug}`)).toContainText(project.bullets[0]);
  }
  await expect(page.getByRole("button", { name: /show details/i })).toHaveCount(0);
});

test("email links use mailto", async ({ page }) => {
  await page.goto("/");
  // The hero chip (wide screens) and the footer both print the address.
  const mails = page.getByRole("link", { name: cv.profile.email });
  await expect(mails).not.toHaveCount(0);
  for (const mail of await mails.all()) {
    await expect(mail).toHaveAttribute("href", `mailto:${cv.profile.email}`);
  }
});

test("experience timeline shows roles with LinkedIn-style dates", async ({ page }) => {
  await page.goto("/about");
  const company = page.getByRole("article", { name: "Golden Owl Solutions" });
  await expect(company).toContainText("Full-time");
  await expect(company).toContainText("Mar 2025 – Aug 2025 · 6 mos");
  // Ongoing role's duration is computed on the client.
  await expect(company).toContainText(/Sep 2025 – Present · \d+ (yrs?|mos?)/);
});

test.describe("smooth scroll", () => {
  test("Lenis is mounted on the document", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  });

  test("skip link still moves focus to the content", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(page.locator("#content")).toBeFocused();
  });
});

test.describe("stack physics", () => {
  // Matter is a lazy chunk fetched after scroll-in: slow under machine load.
  const MATTER_LOAD = { timeout: 15_000 };
  const box = (page: Page) => page.locator("[data-stack-mode]");

  /** Hydrate, then scroll the box into view (again, if a late scroll moved it away). */
  async function enterPhysics(page: Page): Promise<void> {
    await page.goto("/about");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/);
    await expect(async () => {
      await box(page).scrollIntoViewIfNeeded();
      await expect(box(page)).toHaveAttribute("data-stack-mode", "physics", { timeout: 3_000 });
    }).toPass(MATTER_LOAD);
  }

  async function chipTransforms(page: Page): Promise<string[]> {
    return box(page)
      .locator("[data-chip]")
      .evaluateAll((els) => els.map((el) => (el as HTMLElement).style.transform));
  }

  test("chips drop and move once the block scrolls into view", async ({ page }) => {
    await enterPhysics(page);
    const first = await chipTransforms(page);
    await expect.poll(() => chipTransforms(page)).not.toEqual(first);
  });

  test("reset drops the chips again", async ({ page }) => {
    await enterPhysics(page);
    await page.waitForFunction(() =>
      [...document.querySelectorAll<HTMLElement>("[data-chip]")].every((el) =>
        el.style.transform.includes("translate"),
      ),
    );
    const settled = await chipTransforms(page);
    await page.getByRole("button", { name: "Drop the stack again" }).click();
    await expect.poll(() => chipTransforms(page)).not.toEqual(settled);
  });

  test("a chip can be dragged with the mouse", async ({ page }) => {
    // The pile needs 9 to 17 seconds to come to rest (measured on the production build).
    test.setTimeout(75_000);
    await enterPhysics(page);
    // Let the pile (and the page) come to rest so the chip stays under the cursor.
    const state = () =>
      page.evaluate(
        () =>
          `${window.scrollY}|` +
          [...document.querySelectorAll<HTMLElement>("[data-chip]")]
            .map((el) => el.style.transform)
            .join("|"),
      );
    await expect(async () => {
      const before = await state();
      await page.waitForTimeout(400);
      expect(await state()).toBe(before);
    }).toPass({ timeout: 40_000 });
    const chip = await box(page)
      .locator("[data-chip]")
      .evaluateAll((els) => {
        const hittable = els
          .map((el, index) => {
            const r = el.getBoundingClientRect();
            return { el, index, x: r.left + r.width / 2, y: r.top + r.height / 2 };
          })
          .filter(({ el, x, y }) => document.elementFromPoint(x, y)?.closest("[data-chip]") === el);
        const { index, x, y } = hittable.reduce((a, b) => (b.y < a.y ? b : a));
        return { index, x, y };
      });
    const target = box(page).locator("[data-chip]").nth(chip.index);
    // Pull towards the middle of the box so a wall never blocks the drag.
    const frame = (await box(page).boundingBox())!;
    const dx = chip.x < frame.x + frame.width / 2 ? 120 : -120;

    await page.mouse.move(chip.x, chip.y);
    await page.mouse.down();
    await expect(target).toHaveAttribute("data-grabbed");
    await page.mouse.move(chip.x + dx, chip.y - 60, { steps: 12 });
    await page.waitForTimeout(300);
    const moved = await target.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    await page.mouse.up();

    expect(Math.sign(moved.x - chip.x)).toBe(Math.sign(dx));
    expect(Math.abs(moved.x - chip.x)).toBeGreaterThan(60);
    await expect(target).not.toHaveAttribute("data-grabbed");
  });

  test("reduced motion shows a static list of every skill", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/about");
    await box(page).scrollIntoViewIfNeeded();
    await expect(box(page)).toHaveAttribute("data-stack-mode", "static");
    for (const name of ["React", "NestJS", "PostgreSQL", "Docker"]) {
      await expect(box(page)).toContainText(name);
    }
    // Nothing to drag and no button in the static list: the hint stays away.
    await expect(page.getByText(/Drag the chips around/)).toHaveCount(0);
  });

  test("the drag hint shows with the physics", async ({ page }) => {
    await enterPhysics(page);
    await expect(page.getByText(/Drag the chips around/)).toBeVisible();
  });
});

test.describe("mobile", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  for (const route of ROUTES) {
    test(`${route.path} has no horizontal scroll at 375px`, async ({ page }) => {
      await page.goto(route.path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
});

test.describe("scroll reveal", () => {
  // :visible: the router keeps pages visited before mounted but hidden.
  const roles = (page: Page) => page.locator("article li.reveal:visible");
  const state = (page: Page, index: number) => roles(page).nth(index).getAttribute("data-reveal");

  /** The running entrance transition on a block: duration and starting translate. */
  const entrance = (page: Page, index: number) =>
    roles(page)
      .nth(index)
      .evaluate((el) =>
        el
          .getAnimations()
          .filter((a) => (a as CSSTransition).transitionProperty === "translate")
          .map((a) => {
            const effect = a.effect as KeyframeEffect;
            return {
              duration: Number(effect.getComputedTiming().duration),
              from: String(effect.getKeyframes()[0]?.translate),
            };
          }),
      );

  const scrollTo = (page: Page, y: "top" | "bottom") =>
    page.evaluate((to) => {
      window.scrollTo({ top: to === "top" ? 0 : document.body.scrollHeight, behavior: "instant" });
    }, y);

  /** Opens a page once ScrollReveal has marked its blocks (hydrated). */
  const open = async (page: Page, path: string) => {
    await page.goto(path);
    await expect(page.locator(".reveal[data-reveal]").first()).toBeAttached({ timeout: 15_000 });
  };

  test.beforeEach(async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
  });

  test("content below the fold starts hidden and shows once scrolled to", async ({ page }) => {
    await page.setViewportSize({ width: 430, height: 932 }); // iPhone Pro Max
    await open(page, "/about");
    const last = roles(page).last();
    await expect(last).toHaveAttribute("data-reveal", "below");
    await expect(last).toHaveCSS("opacity", "0");
    await last.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await expect(last).toHaveAttribute("data-reveal", "in");
    await expect(last).toHaveCSS("opacity", "1");
  });

  test("a sudden jump still plays the whole entrance, rising from below", async ({ page }) => {
    await open(page, "/about");
    const index = (await roles(page).count()) - 1;
    await expect.poll(() => state(page, index)).toBe("below");
    await roles(page)
      .nth(index)
      .evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(() => state(page, index)).toBe("in");
    const [transition] = await entrance(page, index);
    expect(transition?.duration).toBeGreaterThanOrEqual(900);
    expect(transition?.from).toMatch(/^0px \d+px$/); // positive: from below
  });

  test("the entrance animates compositor-only properties (no filter)", async ({ page }) => {
    await open(page, "/about");
    const index = (await roles(page).count()) - 1;
    const last = roles(page).nth(index);
    await expect.poll(() => state(page, index)).toBe("below");
    await expect(last).toHaveCSS("filter", "none");
    await last.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(() => state(page, index)).toBe("in");
    const properties = await last.evaluate((el) =>
      el.getAnimations().map((a) => (a as CSSTransition).transitionProperty),
    );
    expect(properties.length).toBeGreaterThan(0);
    for (const property of properties)
      expect(["opacity", "translate", "scale"]).toContain(property);
  });

  test("scrolled past, a block hides above and drops back in from above", async ({ page }) => {
    await open(page, "/about");
    await roles(page)
      .first()
      .evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(() => state(page, 0)).toBe("in");

    await scrollTo(page, "bottom");
    await expect.poll(() => state(page, 0)).toBe("above");

    await roles(page)
      .first()
      .evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(() => state(page, 0)).toBe("in");
    const [transition] = await entrance(page, 0);
    expect(transition?.from).toMatch(/^0px -\d+px$/); // negative: from above
  });

  test("blocks that arrive together are staggered", async ({ page }) => {
    await open(page, "/");
    const cards = page.locator("section .grid > .reveal");
    expect(await cards.count()).toBeGreaterThan(1);
    await expect(cards.first()).toHaveAttribute("data-reveal", "below");
    await cards
      .first()
      .evaluate((el) => el.parentElement?.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(cards.first()).toHaveAttribute("data-reveal", "in");
    const delays = await cards.evaluateAll((els) =>
      els
        .filter((el) => el.getAttribute("data-reveal") === "in")
        .map((el) => (el as HTMLElement).style.transitionDelay),
    );
    expect(delays[0]).toBe("0ms");
    expect(new Set(delays).size).toBeGreaterThan(1);
  });

  test("still runs after a client-side navigation", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveClass(/\blenis\b/); // hydrated
    await nav(page).getByRole("link", { name: "About" }).click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(roles(page).last()).toHaveAttribute("data-reveal", "below");
    // Home, kept hidden by the router, did not lose its state.
    const hiddenMarkedAbove = await page
      .locator("article li.reveal")
      .evaluateAll(
        (els) =>
          els.filter((el) => !el.checkVisibility() && el.getAttribute("data-reveal") === "above")
            .length,
      );
    expect(hiddenMarkedAbove).toBe(0);
  });

  test("is off under prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/about");
    await page.waitForLoadState("networkidle"); // hydrated, effects ran
    await expect(page.locator(".reveal[data-reveal]")).toHaveCount(0);
    await expect(page.locator(".reveal").last()).toHaveCSS("opacity", "1");
  });
});

test.describe("entrance animation", () => {
  const firstWord = (page: Page) =>
    page
      .getByRole("heading", { level: 1 })
      .locator(".animate-blur-in")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName);

  test("plays by default", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    expect(await firstWord(page)).toBe("blur-in");
  });

  test("is disabled under prefers-reduced-motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    expect(await firstWord(page)).toBe("none");
  });
});

test("favicon, icon and apple-icon are the avatar set", async ({ page, request }) => {
  await page.goto("/");
  const head = page.locator("head");
  await expect(head.locator('link[rel="icon"][href^="/favicon.ico"]')).toHaveCount(1);
  await expect(head.locator('link[rel="icon"][type="image/png"]')).toHaveAttribute(
    "sizes",
    "192x192",
  );
  await expect(head.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("sizes", "180x180");

  const ico = await (await request.get("/favicon.ico")).body();
  // ICO header: reserved 0, type 1 (icon), 3 images (16, 32, 48).
  expect([ico.readUInt16LE(0), ico.readUInt16LE(2), ico.readUInt16LE(4)]).toEqual([0, 1, 3]);
  expect([ico[6], ico[22], ico[38]]).toEqual([16, 32, 48]);
});

test("link preview (Open Graph) image is a 1200×630 PNG", async ({ page, request }) => {
  await page.goto("/");
  const og = page.locator('meta[property="og:image"]');
  await expect(og).toHaveCount(1);
  await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute("content", "1200");
  await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute(
    "content",
    `${cv.profile.name} — ${cv.profile.title}`,
  );

  const res = await request.get(new URL((await og.getAttribute("content"))!).pathname);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toBe("image/png");
  const png = await res.body();
  // PNG IHDR: width and height at bytes 16 and 20.
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
});

test("unknown routes render the styled 404 page", async ({ page }) => {
  const res = await page.goto("/does-not-exist");
  expect(res?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});
