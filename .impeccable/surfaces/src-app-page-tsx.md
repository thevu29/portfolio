---
version: 1
slug: "src-app-page-tsx"
primary_target: "src/app/page.tsx"
related_targets: ["src/app/projects/page.tsx","src/app/about/page.tsx","src/app/cv/page.tsx"]
---

# Surface brief: whole site (/, /projects, /about, /cv)

- **Scope:** replacement visual world for all four pages, the header, the full-screen menu and the footer. Production build, not an exploration.
- **Mode:** Experience (portfolio), with a Persuade job: the visitor decides whether to make contact. `/cv` body is Read.
- **Audience and job:** recruiters and hiring managers screening Software Engineer candidates; they email the owner or download the CV.
- **Proof:** four real projects, two roles at one employer, seven skill groups, all from `src/content/cv.ts`; "5+ projects" is the owner's own figure.
- **Constraints:** no fabricated content; no template images, copy or wordmark; NDA (illustrative stock photos, typographic cover as fallback); no backend; one theme; Next.js 16 with Cache Components; visible without JS; reduced motion honoured.
- **Build path:** code-led (no image generation in this session). Reference frames in `.impeccable/reference/`.
- **Owner's adaptations (2026-12-23):** the stack box on About keeps each technology's brand colour (the one exception to "one blue accent"); from `lg` up the "Let's talk" chip shows the email address only, because the badge above it already carries the photo, name and title.
- **Open decisions:** none.

## Direction contract

**THESIS:** A poster that carries a person's name, in the colours a developer's portfolio is expected to wear. The owner picked the category standard for colour on purpose; the layout and the type do the work of being remembered.

**OWN-WORLD:** Near-black graphite ground `#090b10` on every page. A slightly lifted graphite field (`#0d0f15` to `#1d222a`) owns the hero and the closing call to action; its thin grid runs edge to edge. The header is a fixed bar with no ground of its own at the top of a page (it hides on the way down and returns on the way up, on the ground colour). Tiles `#161921`, one blue accent `#0088f2`. Heavy uppercase Archivo, wide and black for names and page titles, medium and tight for two-tone section titles. Square corners, thin grid lines with plus marks, picture cards with a caption bar, buttons that end in a blue arrow square. Quality bar named by the owner: lenis.dev, eduardbodak.com, barox.dev/cv.

**STORY:** The visitor sees who this is and what he does, believes it from real projects, stack and numbers, then emails him or downloads the CV.

**FIRST VIEWPORT:** Full-height graphite field. An original pixel-art developer at a laptop stands in the centre, over a ghosted name: its pixels show scattered and assemble on arrival, then it types and looks around (owner's request, 2026-12-24, replacing the cut-out photo). Top left: the one-line role statement in small capitals. Bottom left: the year and the name in two six-letter lines, as the `h1`. Right: a staff badge on a lanyard that drops in from the top and links to /about (owner's request, 2026-12-23, replacing the floating project card), and a "Let's talk" chip that is the primary action (`mailto:`).

**FORM:** canon, chosen by the owner in the direction round (seed:4c516161b1182587; the roll was list position 4, a reference manual in one petrol spot ink). Layout, motion and type stay pinned by "suggest cho tôi design giống như video" and "Giống toàn bộ"; colour was reopened by the owner ("tôi không thích màu cam lắm"). Ground: "Tối toàn trang". Chosen comp: `.impeccable/mocks/decision/canon.png`, whole page `.impeccable/mocks/decision/ground-dark.png`.

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
