import { describe, expect, it } from "vitest";
import { cv } from "@/content/cv";
import {
  ABOUT_COPY,
  COPYRIGHT_YEAR,
  HOME_COPY,
  PROJECTS_COPY,
  SITE_DESCRIPTION,
  STATS,
} from "@/content/pages";

const stat = (label: RegExp) => {
  const found = STATS.find((s) => label.test(s.label));
  if (!found) throw new Error(`no stat labelled ${label}`);
  return found;
};

describe("COPYRIGHT_YEAR (the ©year marks)", () => {
  // The constant cannot read the clock (prerendering), so this test is its reminder each January.
  it("is this year", () => {
    expect(COPYRIGHT_YEAR).toBe(new Date().getFullYear());
  });
});

describe("STATS (the numbers on Home and About)", () => {
  it('says "5+" projects: more than the highlights the CV lists', () => {
    const projects = stat(/project/i);
    expect(projects.value).toBe(5);
    expect(projects.suffix).toBe("+");
    expect(projects.value).toBeGreaterThan(cv.projects.length);
  });

  it("takes the years of experience from the CV summary", () => {
    expect(cv.summary).toContain(`${stat(/year/i).value} years`);
  });

  it("leaves school grades and test scores out", () => {
    expect(STATS.map((s) => s.label).join(" ")).not.toMatch(/gpa|toeic/i);
  });

  it("gives every number a label and a note", () => {
    for (const s of STATS) {
      expect(s.label.trim()).not.toBe("");
      expect(s.note.trim()).not.toBe("");
    }
  });

  it("only the project count is open-ended", () => {
    expect(STATS.filter((s) => s.suffix).map((s) => s.label)).toEqual(["Projects"]);
  });

  it("names no single project or product in a note (the list is longer than the highlights)", () => {
    for (const s of STATS) expect(s.note).not.toMatch(/e-commerce|warehouse|insurance|dating/i);
  });

  it("only uses whole numbers unless decimals are set", () => {
    for (const s of STATS) {
      if (s.decimals === undefined) expect(Number.isInteger(s.value)).toBe(true);
    }
  });
});

describe("two-tone section titles", () => {
  const titles = [
    HOME_COPY.about.title,
    HOME_COPY.stack.title,
    HOME_COPY.work.titleParts,
    HOME_COPY.experienceTitleParts,
    ABOUT_COPY.title,
  ];

  it("have a lead and a dim half, neither empty", () => {
    for (const [lead, dim] of titles) {
      expect(lead.trim()).not.toBe("");
      expect(dim.trim()).not.toBe("");
    }
  });

  it("keep the plain titles the Markdown pages use in step with their halves", () => {
    expect(HOME_COPY.work.title).toBe(HOME_COPY.work.titleParts.join(" "));
    expect(HOME_COPY.experienceTitle).toBe(HOME_COPY.experienceTitleParts.join(" "));
  });
});

describe("copy that sums the work up", () => {
  const lines = [
    SITE_DESCRIPTION,
    HOME_COPY.work.description,
    PROJECTS_COPY.description,
    PROJECTS_COPY.metaDescription,
  ];

  it("does not list the highlighted projects as if they were all of it", () => {
    for (const line of lines) expect(line).not.toMatch(/e-commerce|warehouse|WMS|multi-site/i);
  });

  it("names no framework in the site description, and says full-stack", () => {
    expect(SITE_DESCRIPTION).not.toMatch(/React|Next\.js|NestJS|Spring/);
    expect(SITE_DESCRIPTION).toMatch(/full-stack/i);
  });
});
