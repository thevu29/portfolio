---
name: Nguyen The Vu — Portfolio
description: A poster that carries a person's name, in the colours a developer's portfolio is expected to wear.
colors:
  graphite-ground: "#090b10"
  field-deep: "#0d0f15"
  field-lift: "#1d222a"
  tile-graphite: "#161921"
  tag-graphite: "#252931"
  tag-graphite-on-field: "#31353e"
  hairline: "#272b34"
  paper-ink: "#f6f7f9"
  field-white: "#ffffff"
  quiet-ink: "#a7abb3"
  dim-title: "#767a83"
  signal-blue: "#0088f2"
typography:
  display:
    fontFamily: "Archivo, sans-serif"
    fontSize: "clamp(2.75rem, 11.5vw, 9rem)"
    fontWeight: 900
    lineHeight: 0.88
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 125"
  title:
    fontFamily: "Archivo, sans-serif"
    fontSize: "clamp(1.75rem, 3.6vw, 3rem)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Archivo, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  figure:
    fontFamily: "Archivo, sans-serif"
    fontSize: "3rem"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.04em"
  body-lead:
    fontFamily: "Geist, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.625
  body:
    fontFamily: "Geist, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Geist, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.02em"
rounded:
  none: "0rem"
spacing:
  wrap-pad: "1.25rem"
  wrap-pad-wide: "2rem"
  wrap-max: "90rem"
  gutter: "9rem"
  bar: "5rem"
  chip-gap: "0.375rem"
  tile-gap: "0.75rem"
  section: "5rem"
  section-wide: "7rem"
components:
  arrow-button:
    backgroundColor: "{colors.tag-graphite}"
    textColor: "{colors.paper-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    height: "2.75rem"
    padding: "0 0.375rem 0 1rem"
  arrow-button-hover:
    backgroundColor: "{colors.paper-ink}"
    textColor: "{colors.graphite-ground}"
  arrow-button-primary:
    backgroundColor: "{colors.paper-ink}"
    textColor: "{colors.graphite-ground}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    height: "2.75rem"
    padding: "0 0.375rem 0 1rem"
  arrow-button-primary-hover:
    backgroundColor: "{colors.graphite-ground}"
    textColor: "{colors.paper-ink}"
  arrow-square:
    backgroundColor: "{colors.signal-blue}"
    textColor: "{colors.field-white}"
    rounded: "{rounded.none}"
    size: "2rem"
  tech-chip:
    backgroundColor: "{colors.tag-graphite}"
    textColor: "{colors.paper-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.375rem 0.625rem"
  stat-tile:
    backgroundColor: "{colors.tile-graphite}"
    textColor: "{colors.paper-ink}"
    rounded: "{rounded.none}"
    padding: "1.25rem"
  info-tile:
    backgroundColor: "{colors.tile-graphite}"
    textColor: "{colors.paper-ink}"
    rounded: "{rounded.none}"
    padding: "1rem"
    height: "8rem"
  picture-card:
    backgroundColor: "{colors.tile-graphite}"
    textColor: "{colors.paper-ink}"
    rounded: "{rounded.none}"
    padding: "0.5rem"
  caption-bar:
    backgroundColor: "{colors.tag-graphite}"
    textColor: "{colors.paper-ink}"
    typography: "{typography.label}"
    padding: "0.625rem 0.75rem"
  project-card:
    backgroundColor: "{colors.tile-graphite}"
    textColor: "{colors.paper-ink}"
    rounded: "{rounded.none}"
    padding: "2rem"
  header-bar:
    textColor: "{colors.paper-ink}"
    height: "5rem"
  contact-chip:
    backgroundColor: "{colors.graphite-ground}"
    textColor: "{colors.paper-ink}"
    rounded: "{rounded.none}"
    padding: "0.5rem 0.75rem 0.5rem 0.5rem"
  staff-badge:
    backgroundColor: "{colors.paper-ink}"
    textColor: "{colors.graphite-ground}"
    rounded: "{rounded.none}"
    width: "11rem"
    padding: "1rem 0.5rem 0.5rem"
---

# Design System: Nguyen The Vu — Portfolio

## Overview

**Creative North Star: "The Name Poster"**

The site is a poster that carries a person's name. Colour is the category standard on purpose: a near-black graphite ground on every page and one blue accent, the palette a developer's portfolio is expected to wear. The layout and the type do the work of being remembered: a pixel-art developer at a laptop, drawn in code, standing on a drawn field; the name set in wide black capitals; a thin grid with plus marks where its lines cross the page column.

Everything is square and flat. Depth comes from four close graphite steps (ground, field, tile, tag) and not from rounded cards, glass or glow. The accent is a mark, never a surface for words: a dot, an arrow square, a lanyard, a focus ring, a hover tint on a title.

Motion is an entrance grammar, not decoration. Above the fold, CSS-only rises and letter blur-ins play without JavaScript, and the hero's figure is put together pixel by pixel once per page load, then types and looks around. Below the fold, blocks arrive on a timed transition each time they return to the screen, and section titles arrive word by word. Without JavaScript or with reduced motion, everything is simply visible.

**Key Characteristics:**

- Dark on every page; one theme, no switch.
- One accent (`signal-blue`), used as a mark and never behind text.
- Heavy uppercase Archivo for names and titles; Geist for everything read.
- Square corners everywhere (radius token is 0).
- A full-bleed field with a thin grid and plus marks owns the hero and the closing call to action.
- The hero's figure is pixel art drawn in code, with a palette of its own; the owner's photo is on the badge.
- Numbers and tags in small uppercase labels with a square accent dot.

## Colors

A blue-leaning graphite ramp (OKLCH hue 264, chroma 0.012 to 0.018) with a single saturated blue. The canonical source is OKLCH in `src/app/globals.css`; the hex values in the frontmatter are its sRGB equivalents.

### Primary

- **Signal Blue** (`oklch(0.62 0.19 250)`): the only accent. The 6px square dot in labels, the arrow square that ends a button, the 2px left edge of a button, the lanyard (its second band at 75% brightness), the current role's timeline dot, the plus marks of the marquee, the focus ring, text selection (30% mix), and the hover or current tint of large titles (menu items, project names, skill group names) and of the menu's close mark.

### Neutral

- **Graphite Ground** (`oklch(0.15 0.012 264)`): the page, on every route. Also the header bar at 90% opacity once the page has left the top, the full-screen menu, the hero's contact chip and the copyright bar.
- **Field Deep to Field Lift** (`oklch(0.17 0.012 264)` to `oklch(0.25 0.018 264)`): the field, a left-to-right gradient one step above the ground. Hero and closing call to action only. Field Lift and Field Deep are also two of the four typographic poster grounds.
- **Tile Graphite** (`oklch(0.215 0.015 264)`): cards and stat, info and education tiles, the physics box.
- **Tag Graphite** (`oklch(0.28 0.016 264)`): one step above a tile, so tags, caption bars, buttons and logo monograms show on a card. On the field it is lifted to `oklch(0.33 0.016 264)` so buttons stay solid at the field's lighter end.
- **Hairline** (`oklch(0.29 0.016 264)`): 1px rules between rows, around the marquee, the timeline line, the physics box. The field draws its own lines in white at 18%.
- **Paper Ink** (`oklch(0.975 0.003 264)`): text on the ground; inverted, the ground of the primary button and the staff badge. On the field, text and plus marks are pure white.
- **Quiet Ink** (`oklch(0.74 0.012 264)`): secondary text, label captions, bullet copy.
- **Dim Title** (`oklch(0.58 0.014 264)`): the second half of a two-tone title, alternate marquee words, corner plus marks, the timeline dots of past roles. Large text only.

### Figure palette

The pixel-art figure carries twenty flat colours of its own (`PALETTE` in `src/lib/pixel-dev.ts`): skin (`#eab894`, `#f6d3b6`, `#c98d6c`), hoodie (`#2f3b55`, `#47567a`, `#1a2233`), hair, glasses, laptop and desk greys, a mug, a mouth. They appear nowhere else on the site. Its rim light, the laptop's mark and the code symbols in the air use Signal Blue (`#0088f2`) and one lighter blue (`#7cc4ff`).

### Named Rules

**The Mark, Not Surface Rule.** Signal Blue never sits behind words: white on it is 3.6:1. It carries an icon (the arrow, the download mark) or nothing. Words may turn blue on the ground only at title size, as a hover or current state.

**The Four Steps Rule.** Surfaces climb in order: ground, field, tile, tag. A tag sits on a tile, a tile on the ground. Nothing skips a step and nothing uses a fifth grey.

**The Large-Only Rule.** Dim Title is for display and title sizes. Running text that needs to recede uses Quiet Ink.

## Typography

**Display Font:** Archivo (variable, width axis loaded), sans-serif fallback.
**Body Font:** Geist, sans-serif fallback.
**Label Font:** Geist. No mono face is loaded (`--font-mono` points at the sans).

**Character:** A wide, black, uppercase grotesque for anything that is a name, against a neutral text face for anything that is read. The contrast is weight and width, not a second personality.

### Hierarchy

- **Display** (Archivo 900, width 125%, uppercase, line-height 0.88, tracking -0.03em; size set per element): the `h1`. Hero name `clamp(3rem, 8.4vw, 6.75rem)`; inner page titles `clamp(2.75rem, 11.5vw, 9rem)`; closing call to action `clamp(2.5rem, 8vw, 6rem)`; menu items `clamp(2.5rem, 9vw, 5.5rem)`; the ghosted given name at 20% of the column width, white at 13%; the number and word of a typographic poster.
- **Title** (Archivo 600, uppercase, `clamp(1.75rem, 3.6vw, 3rem)`, line-height 1, tracking -0.04em, max width 48rem, balanced): two-tone section titles, project names, marquee words.
- **Headline** (Archivo 600, uppercase, 1.25rem, tracking -0.025em): skill group names, company names. School names use the same style at 1.125rem.
- **Wordmark** (Archivo 800, tracking -0.025em): the name in the header bar and the menu at 1.125rem, on the badge at 0.875rem uppercase, and across the footer at 14.2% of the column width (tracking -0.04em).
- **Figure** (Archivo 600, 3rem, line-height 1, tracking -0.04em, tabular numerals): the number in a stat tile.
- **Body lead** (Geist 400, 1.125rem, line-height 1.625): intros and summaries, capped at 65ch. A project's description on the Projects page is the one lead set in Archivo (500, 1.25rem).
- **Body** (Geist 400, 1rem, line-height 1.625; 0.875rem for metadata lines): bullets and descriptions, capped at 65 to 70ch, usually in Quiet Ink. Role titles and CV entry headings are Geist 500 at 1.125rem.
- **Label** (Geist 500, 0.75rem, uppercase, line-height 1.2, tracking 0.02em): tags, captions, button text, the `©2026` mark of inner pages, three-digit indexes. The hero's role line is a label at 0.8125rem; the badge's title is one at 0.625rem.

### Named Rules

**The Two-Tone Rule.** A section title is one sentence in two tones: the lead in Paper Ink, the rest in Dim Title. The split follows the sense of the sentence, never the line break.

**The Names Are Archivo Rule.** Archivo sets names of things (people, pages, sections, projects, companies, groups) and figures. Anything a recruiter reads as a sentence is Geist. The CV page is the exception: it is read from top to bottom, so its entry headings stay in Geist.

## Layout

Every page is a `<main>` of full-width bands. Content sits in one column (`wrap`): 90rem at most (`--wrap-max`), with 1.25rem side padding, 2rem from 40rem up (`--wrap-pad`). The field ignores the column and runs edge to edge.

- **Field grid:** 5 x 5 cells. The three middle columns are the page column in thirds; the outer two are the margins. Rows are the bar's height (5rem), three equal bands, and a 2rem foot. Lines run across the whole field; plus marks (9px, white at 75%) sit only where lines cross on the page column. A field whose text spans the grid (the closing call to action) keeps the outer lines and every plus mark and drops the inner lines; below 48rem only its four corner marks stay.
- **Gutter:** from 48rem up, section titles and their bodies share a `9rem | 1fr` grid with a 2rem gap; the gutter holds a three-digit index (`001`) and bodies start in the second column. Below 48rem the gutter disappears.
- **Split columns:** Home's photo and intro, and a project card's two halves, sit on a 5:7 grid. Home's picture cards sit on a 12-column grid with 2rem gaps, deliberately staggered (spans 5, 4, 4, 6 with offsets and top margins of 2rem to 7rem) and alternating aspect ratios (4:5, 1:1, 16:11).
- **Rhythm:** sections are 5rem apart, 7rem from 48rem up; the closing field is 6rem, then 8rem. A title sits 3.5rem above its body. Tiles are 0.75rem apart, chips 0.375rem, list rows 1.75rem tall in padding. CV sections are 3.5rem in padding with a hairline above each.
- **Hero:** at least the full viewport height (`100svh`), content anchored to the bottom. The pixel-art figure stands at the bottom centre of the space the header and the name leave (at least 14rem tall), as large as whole device pixels allow, over the ghosted given name. From 48rem up the role line moves to the top left of the field.
- **Inner pages:** open with the giant title 9rem below the top (11rem from 48rem up), the year label on its baseline to the right. The CV page then leads with its Download PDF button, above four info tiles.
- **Timeline:** on Home each role's bullets sit beside it in full (`17rem | 1fr` from 64rem up); on About they collapse behind a text toggle.
- **Breakpoints:** 40rem (wider padding), 48rem (gutter, columns), 64rem (staff badge appears, the contact chip switches to the email address).
- **Touch targets:** interactive rows are at least 2.75rem tall; footer links and text toggles 2.25rem.

## Elevation & Depth

Flat by default: depth is tonal (the four graphite steps). Shadows exist only on objects that are pictured as physical things lying on or hanging over the page.

### Shadow Vocabulary

- **Card rest** (`0 18px 40px -24px rgb(0 0 0 / 0.45)`): a picture card on the ground.
- **Card lifted** (`0 28px 50px -24px rgb(0 0 0 / 0.55)`): the same card on hover, over 500ms.
- **Badge** (`0 24px 50px -20px rgb(0 0 0 / 0.7)`): the staff badge hanging over the field.
- **Physics chip:** a small contact shadow at rest, a large one with a 2px white ring (70%) while held.

The first three are soft, downward and tightly inset (negative spread), so they read as contact shadows. The header bar gains no shadow and no blur when it floats; it gains the ground at 90% opacity.

### Named Rules

**The Objects Only Rule.** A shadow belongs to a thing you could pick up (a picture card, a badge, a dragged chip). Tiles, tags, buttons and bars are printed on the page and cast nothing.

**The Pixel Rule.** The hero's figure is drawn in code on a 64 x 64 grid (`src/lib/pixel-dev.ts`), painted on a canvas scaled by whole device pixels so every cell stays a crisp square. Its palette is its own: skin, hoodie and laptop tones appear nowhere else, and its rim light and the laptop's mark use Signal Blue. It is an original drawing, not a picture of the owner: his photo is on the badge.

## Shapes

Square. The radius token is 0 and every derived radius resolves to 0, so buttons, tiles, chips, cards, photos, dots and the arrow square all have hard corners. The accent dot is a 6px square, not a circle; a timeline dot is a 10px square. Two things arrive with a shape of their own: company and school logos are cropped to circles, and the white tile behind a technology's logo has a 28% radius.

Lines are 1px. The only heavier strokes are the 2px accent edge on a button, the 2px focus outline (2px offset; 4px on cards and the badge), the two 2px bars of the menu trigger and the 3px clip of the badge.

Recurring forms: the plus mark (field crossings, the four corners of the framed portrait, marquee separators, menu rows), the small square (label dot, timeline dot, the pixels of the figure), and the arrow pointing up and right (every outbound action; a download carries a download mark instead).

## Components

### Buttons

One button, `ArrowButton`: a label that ends in an arrow square.

- **Shape:** 2.75rem tall, square, 2px Signal Blue left edge, 1rem left padding, 0.375rem right padding, 1.5rem between label and square.
- **Default:** Tag Graphite ground, Paper Ink label, a 2rem Signal Blue square holding a white arrow. A download holds a download mark in the square.
- **Primary:** Paper Ink ground, Graphite Ground label. One per band: "Email me" in the closing call to action, "Download PDF" at the head of the CV page.
- **Hover:** ground and label swap over 300ms; the arrow moves 2px up and right (the download mark stays still).
- **Focus:** 2px Signal Blue outline, 2px offset; white on the field.
- **Text links:** a link that is only text has no underline at rest. On hover or keyboard focus a 1px line in the text's colour, 0.25em under the label, springs out from the left (0.7s, overshooting to about 116% before it settles) and slips away to the right on leaving (0.25s). `.spring-underline` goes on a span around the label, so an arrow beside it stays bare. Used in the footer, the menu's side column, the closing call to action's profile links and company names.
- **Links inside a value** (CV info tiles, a company on the CV): underlined at rest in Quiet Ink, 4px offset; the line turns Paper Ink on hover.
- **Text toggle** ("Show details", About timeline): 0.875rem Quiet Ink with a chevron that turns over; the list opens in height and opacity over 300ms.

### Chips and Tags

- **Tech chip:** label type on Tag Graphite, padding 0.375rem 0.625rem, no border, no hover. Wraps with 0.375rem gaps.
- **Label:** label type preceded by a 6px Signal Blue square, 0.5rem apart. Used for metadata (stat names, the numbered role line of a project, the stack strip's caption, indexes).
- **Daily stack strip** (Home, under the hero): a label, then technology names in Geist 500 at 0.875rem, each after its brand logo on a 22px white tile; two columns on phones.
- **Physics chips** (About, "Stack"): the one place brand colour appears. Each chip takes its technology's own colour with a white logo tile; it is draggable, with a white ring while held.

### Cards and Tiles

- **Stat tile:** Tile Graphite, 1.25rem padding, two columns (`6.5rem | 1fr`): the figure on the left, its label and one line of context on the right. The number counts up once in view (800ms, ease-out cubic); the markup always holds the final value.
- **Picture card:** Tile Graphite frame with 0.5rem padding around a cover, then a caption bar (Tag Graphite, label with accent dot on the left, `/Role` in Quiet Ink on the right), then one line of description. The whole card is one link. Hover lifts the shadow and scales the photo to 1.03 over 700ms.
- **Project card** (Projects page): Tile Graphite, 2rem padding (1.25rem on phones), two columns 5:7. The left column (title, numbered role line, 4:3 cover) is sticky 6rem from the top; the right holds the description in Archivo 500 at 1.25rem, bullets separated by hairlines, and tech chips. The title turns Signal Blue while the card is hovered.
- **Cover:** an illustrative stock photo, decorative. Without one, a typographic poster: a flat ground (four taken in turn), the project's number huge at 15% opacity, the first word of the name across the bottom in display type, a short stack line in label type.
- **Info tile** (CV): Tile Graphite, 1rem padding, at least 8rem tall, label at the top, value at the bottom. Four across from 48rem up; on phones the long values take a row each.
- **Education tile** (About): Tile Graphite, 1.25rem padding, logo beside the school's name and two metadata lines.

### Navigation

- **Header bar:** fixed, 5rem tall, in the page column: the name on the left (Archivo 800, 1.125rem, links Home), the menu button on the right, and nothing between them. The page links live in the menu and the footer. Bare at the top of a page, so it takes that page's own ground (the field on Home). It slides away while the page scrolls down and returns on the way up on the ground at 90% opacity (300ms). Keyboard focus inside it always brings it back. The menu button is a two-bar trigger, 2.75rem square, bars 2.25rem wide and 2px thick in white; the top bar shortens to 1.5rem on hover.
- **Menu:** a full-screen dialog on the ground that wipes down from the top (clip-path, 500ms). Its own bar repeats the name and holds a close mark that turns Signal Blue on hover, over a hairline. Page links are display type with a hairline under each and a plus that turns 90 degrees on hover; they rise in one after another (60ms apart, after 200ms); hover and the current page are Signal Blue. A right column (18rem from 48rem up) lists email, location, profiles and the CV download at 1.125rem under Quiet Ink labels.
- **Footer:** a line of description and the email, two link columns under labels (pages, profiles; 0.875rem), then the name as a wordmark sized to the column (Archivo 800, 14.2% of the column width), then a centred copyright label on the ground.

### Signature Components

- **Field:** the gradient surface with its grid. White text, white focus ring. The grid draws itself in from the top-left corner (1.2s, after 0.4s).
- **Pixel developer** (Home hero): an original pixel-art developer at a laptop, 64 x 64 cells, drawn by `renderSprite(pose)` with no image file. On the first visit of a page load it is put together like a jigsaw: each pixel goes down in its own place, in a fixed shuffled order, slowly at first and then in a rush (the last by 1.65s, moving at 1.8s). Then a 12s idle loop: three bursts of typing with alternating hands and a nodding head, a look up, a glance left and right at the code symbols in the air with raised brows, a grin; a blink every 3.7s, a blinking cursor, steam over the mug. A return to Home from another page starts on the whole figure. Reduced motion gets the finished picture, still; without JavaScript a static SVG of it stands in.
- **Staff badge** (Home hero, from 64rem up): a Paper Ink card 11rem wide hanging on a two-band Signal Blue lanyard from the top of the field, holding a 4:5 photo, the name in Archivo 800, the title as a label and a small arrow. It drops in on its strap, swings twice and hangs (1.5s, after 0.6s); hover tilts it 2 degrees and nudges the arrow. Links to About.
- **Contact chip** (Home hero): a Graphite Ground block with a "Let's talk" label and a 2.25rem white square holding a black arrow. On phones it carries a 4rem photo, the name and the title; from 64rem up, beside the staff badge, it shows the email address in their place. The hero's primary action (`mailto:`).
- **Section title:** two-tone title whose words arrive one after another (45ms apart), with blur on mouse devices only.
- **Experience timeline:** a round company logo and header, then roles on a hairline with 10px square dots ringed in the ground; the current role's dot is Signal Blue, the others Dim Title. On Home the bullets sit beside each role, separated by hairlines; on About they collapse behind the text toggle.
- **Marquee** (About): title-size words separated by Signal Blue plus marks between two hairlines, one loop in 36s; a wrapped static list under reduced motion.

### Motion

- **Entrances above the fold:** rise (8px, 0.5s) in steps of 60ms; letters blur in (10px blur, 0.8s); the ghosted name fades in (0.9s). Easing `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Figure:** a 1.8s intro once per page load, then a 12s loop; the canvas repaints only when the pose changes.
- **Scroll reveal:** hidden instantly offscreen, shown on a timed transition (opacity 700ms; translate and scale 1000ms, `cubic-bezier(0.16, 1, 0.3, 1)`), from 88px below at 0.92 scale on the way down and 64px above at 0.95 on the way up, batches staggered by 90ms for at most four steps. Never scrubbed by the scroll.
- **Parallax:** picture cards drift 24px either way against the scroll. This one is scrubbed, because it is a continuous offset and not an entrance.
- **Page slides:** pages read in nav order; a later page comes in from the right, an earlier one from the left (160px, 500ms, `cubic-bezier(0.32, 0.72, 0, 1)`), the old page fading out in 160ms. The header never moves. The footer's page links and the buttons slide; the menu's links swap at once.
- **Hover:** colour swaps and 2px arrow nudges in 300ms; the spring underline in 0.7s.

## Do's and Don'ts

### Do:

- **Do** keep every page on Graphite Ground (`oklch(0.15 0.012 264)`) and reserve the field for the hero and the closing call to action.
- **Do** use Signal Blue as a mark: the 6px dot, the 2rem arrow square, the 2px button edge, the focus ring, a title's hover tint.
- **Do** keep corners square: the radius token stays at 0.
- **Do** set names and titles in uppercase Archivo (900 at width 125% for display, 600 for titles) and everything read in Geist.
- **Do** end a button in the arrow square, and keep one Paper Ink primary button per band.
- **Do** give a text link the spring underline (`.spring-underline` on a span around its label).
- **Do** keep the header bar to the name and the menu button; page links belong to the menu and the footer.
- **Do** put text and tiles in the 90rem column and let the field and its grid run edge to edge.
- **Do** keep content visible without JavaScript and static under `prefers-reduced-motion`; put `.reveal` on item-sized blocks and never nest it.
- **Do** keep white text at 4.5:1 or better anywhere on the field.

### Don't:

- **Don't** set words on Signal Blue: white on it is 3.6:1.
- **Don't** use Dim Title (`oklch(0.58 0.014 264)`) for running text; it is for display and title sizes.
- **Don't** add a second accent or a light band; the site has one theme and no switch.
- **Don't** round corners, add glass or blur panels, or put a shadow on a tile, tag, button or bar.
- **Don't** use `hover:underline` on a text link; the line springs.
- **Don't** scale the pixel figure with CSS to a size that is not a whole number of device pixels per cell: the squares turn uneven.
- **Don't** replay the figure's intro on a return to Home; it plays once per page load.
- **Don't** use the figure's colours anywhere else, or put the owner's photo in the figure's place.
- **Don't** scrub entrances with the scroll, or transition `filter` on touch devices.
- **Don't** show product screenshots: the work is under NDA, so covers are illustrative stock photos or the typographic poster.
- **Don't** borrow the reference template's images, copy or wordmark, or anything from lenis.dev, eduardbodak.com or barox.dev/cv beyond their level of finish.
