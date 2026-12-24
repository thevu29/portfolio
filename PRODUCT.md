# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Recruiters and hiring managers who are screening Software Engineer candidates. Their job on the site: decide whether to contact the owner, then send an email or download the CV.

## Product Purpose

The personal portfolio of Nguyen The Vu, Software Engineer in Ho Chi Minh City. It shows his work, experience and stack on four pages (Home, Projects, About, CV) and offers a PDF CV that matches his Canva CV. Success is a visitor who emails him or downloads the CV.

## Positioning

A full-stack engineer who builds web applications end to end: React and Next.js up front, NestJS and Spring Boot services, queues and caches behind them. The work shown is real client and product work, described at the level its NDAs allow.

## Operating Context

Deployed on Vercel on a `.dev` domain. Each page has a Markdown twin, and the site serves `llms.txt` and `llms-full.txt`. The PDF CV is generated at build time.

## Capabilities and Constraints

- `src/content/cv.ts` is the single source of truth for every page and the PDF. CV text mirrors the Canva CV verbatim.
- Client work is under NDA: no screenshots of the products. Project covers are illustrative stock photos (owner's decision, 2026-12-22), with a typographic cover as the fallback.
- No backend: contact is a `mailto:` link. There are no forms.
- The phone number appears only in the PDF.
- One visual theme, dark on every page, with no light/dark switch (owner's decisions, 2026-12-22 and 2026-12-23).
- The hero's figure is an original pixel-art developer drawn in code, not a photo and not a likeness (owner, 2026-12-24): his real face is on the staff badge beside it. He rejected pixelating the real photo (it reads as a censored face).

## Brand Commitments

- Name: Nguyen The Vu ("Vu" in friendly copy). Title: Software Engineer.
- Binding visual reference (owner, 2026-12-22): the layout, type and motion of the owner's reference video of a portfolio template. That means a large figure on a field (a cut-out portrait in the reference; here the pixel-art developer), heavy uppercase grotesque type, thin grid lines with plus marks, and word-by-word heading reveals. Colour is the exception (next item).
- Colour (owner, 2026-12-23, chosen in a direction round over a petrol "reference manual" and a cobalt "blueprint"): the category standard for developer portfolios, on purpose. Near-black graphite ground on the whole page, one blue accent. The owner rejected the reference's orange (2026-12-22): it reads as a designer's colour.
- Craft bar (owner, 2026-12-23): the site should sit beside lenis.dev, eduardbodak.com and barox.dev/cv. Their level of finish is the bar; nothing of theirs is copied.
- Borrow the template's language only: none of its images, copy, wordmark or registered-trademark mark.

## Evidence on Hand

- `src/content/cv.ts`: one employer with two roles, four projects, seven skill groups, one school, a summary.
- `public/avatar.png` (1024 px square photo), `public/logos/golden-owl.png`, `public/logos/sgu.png`.
- `public/projects/*.jpg`: four stock photos (Unsplash License), one per project; sources are credited in `src/content/cv.ts`.
- Absent, never to be fabricated: testimonials, pricing, blog posts, awards, client logos, FAQ, and any metric that neither the CV nor the owner states. GPA and TOEIC stay in the CV and off the numbers block (owner, 2026-12-23).

## Product Principles

1. Truth first: every claim on the site comes from `cv.ts` or from the owner. The four projects in `cv.ts` are highlights; the owner has shipped more, so the site says "5+ projects" (owner, 2026-12-23) and sums the work up by kind, not by listing the highlights.
2. A recruiter finds the role, the evidence and the contact within seconds.
3. Content is readable without JavaScript and static under reduced motion.
4. One source, many outputs: HTML pages, Markdown twins and the PDF never drift apart.

## Accessibility & Inclusion

Everything is reachable by keyboard. Reduced motion is honoured. Text contrast meets WCAG AA: 4.5:1 for body text, 3:1 for large text.
