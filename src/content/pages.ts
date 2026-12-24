// Page copy that is not CV data, shared by the HTML pages and their Markdown
// twins (/index.md, /projects.md, /about.md, /cv.md) so the two never drift.

import { cv } from "./cv";

const { profile } = cv;

/** Meta description of the site (and the home page). */
export const SITE_DESCRIPTION = `Full-stack ${profile.title} building web applications end to end: interfaces, APIs and services, and systems that scale.`;
export const ABOUT_DESCRIPTION = `About ${profile.name}: background, experience, education and stack.`;
export const CV_DESCRIPTION = `CV of ${profile.name}, ${profile.title}.`;

/** Year in the "©2026" marks. A constant: reading the clock while prerendering breaks Cache Components. */
export const COPYRIGHT_YEAR = 2026;

/** A two-tone title: the first half in ink, the second in the dim tone. */
export type TitleParts = readonly [lead: string, dim: string];

// The Markdown pages use the plain titles; the HTML pages split them in two.
const WORK_TITLE = ["Things I've", "shipped"] as const;
const EXPERIENCE_TITLE = ["Where I've", "worked"] as const;

export const HOME_COPY = {
  headline: "Software engineer building reliable web products.",
  intro:
    "Full-stack with React and Next.js up front, NestJS and Spring Boot services, queues and caches behind them, and a bias for code that stays easy to change.",
  about: {
    label: "About",
    title: ["From interface to infrastructure,", "built to stay easy to change."],
  },
  stack: {
    label: "Stack",
    title: ["One stack for", "the whole product."],
  },
  work: {
    eyebrow: "Selected work",
    title: WORK_TITLE.join(" "),
    titleParts: WORK_TITLE,
    // The projects shown are highlights, not the whole list: sum up, don't enumerate them.
    description:
      "Highlights from recent client and product work: web applications, backend services and systems built to scale.",
  },
  experienceTitle: EXPERIENCE_TITLE.join(" "),
  experienceTitleParts: EXPERIENCE_TITLE,
  contact: {
    title: "Let's build something.",
    text: "Open to software engineering roles and interesting projects. Email is the fastest way to reach me.",
  },
} as const;

export const PROJECTS_COPY = {
  title: "Things I've built",
  description:
    "Highlights from two years of client and product work. Most of it is under NDA, so the details stay at the level of what I built and the stack I used.",
  /** HTML page only: the Markdown twin shows no photos. */
  photoNote: "The photos are illustrative stock images, not the products.",
  metaDescription:
    "Selected client and product work: web applications, backend services and scalable systems.",
} as const;

export const ABOUT_COPY = {
  title: [profile.title, `based in ${profile.location}.`],
} as const satisfies { title: TitleParts };

export type Stat = {
  value: number;
  /** Digits after the point; whole numbers leave it out. */
  decimals?: number;
  /** Printed after the number ("+": at least this many). */
  suffix?: string;
  label: string;
  note: string;
};

/**
 * The numbers on Home and About (tests/unit/content/pages.test.ts). The
 * years come from the CV summary. The project count is the owner's own
 * figure: he has shipped more than the highlights cv.ts lists.
 */
export const STATS: readonly Stat[] = [
  {
    value: 5,
    suffix: "+",
    label: "Projects",
    note: "Client and product work: web applications, backend services and real-time systems.",
  },
  {
    value: 2,
    label: "Years of experience",
    note: "Building and maintaining web applications.",
  },
];
