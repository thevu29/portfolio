import { Fragment, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { CV_PDF_FILENAME, CV_PDF_PATH, type Profile } from "@/content/cv";
import { HOME_COPY, type Stat } from "@/content/pages";
import { STAGGER } from "@/lib/motion";
import { BlurText } from "./blur-text";
import { Counter } from "./counter";
import { ArrowUpRightIcon, DownloadIcon } from "./icons";
import { NavLink } from "./nav-link";

interface RiseProps {
  children: ReactNode;
  /** Position in the entrance sequence; each step adds STAGGER. */
  step?: number;
  className?: string;
}

/**
 * Above-the-fold entrance: pure CSS, so content is visible without JS and
 * the hero paints immediately (no opacity-0 SSR). Off under reduced motion.
 */
export function Rise({ children, step = 0, className }: RiseProps) {
  return (
    <div
      className={cn("animate-rise motion-reduce:animate-none", className)}
      style={{ animationDelay: `${step * STAGGER * 1000}ms` }}
    >
      {children}
    </div>
  );
}

/**
 * Below-the-fold reveal (.reveal, driven by ScrollReveal): a timed entrance
 * each time the block comes into view, from below on the way down and from
 * above on the way up. Visible without JS; static with reduced motion. Use on
 * item-sized blocks, not whole pages.
 */
export function Reveal({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("reveal", className)}>{children}</div>;
}

/** Small uppercase tag with the accent dot. */
export function Label({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("type-label inline-flex items-center gap-2", className)}>
      <span aria-hidden="true" className="bg-signal size-1.5 shrink-0" />
      {children}
    </p>
  );
}

interface SectionTitleProps {
  /** Heading id, for the section's aria-labelledby. */
  id: string;
  /** First half, in ink. */
  lead: string;
  /** Second half, in the dim tone. */
  dim?: string;
  /** Tag shown in the left gutter on wide screens. */
  label?: string;
  as?: "h2" | "h3";
  className?: string;
}

/**
 * Two-tone section title. Its words reveal one after another when it scrolls
 * into view (.reveal-words in globals.css); --i is each word's place in line.
 */
export function SectionTitle({
  id,
  lead,
  dim,
  label,
  as: Heading = "h2",
  className,
}: SectionTitleProps) {
  const words = [
    ...lead.split(" ").map((text) => ({ text, dim: false })),
    ...(dim ? dim.split(" ").map((text) => ({ text, dim: true })) : []),
  ];
  return (
    <div className={cn("grid gap-x-8 md:grid-cols-[9rem_1fr]", className)}>
      {/* Beside the title, never stacked above it: hidden where there is no gutter. */}
      <div className="hidden pt-2 md:block">{label && <Label>{label}</Label>}</div>
      <Heading id={id} className="reveal reveal-words type-title max-w-3xl text-balance">
        {words.map((word, i) => (
          <Fragment key={i}>
            <span
              className={cn("word", word.dim && "text-subtle")}
              style={{ "--i": i } as CSSProperties}
            >
              {word.text}
            </span>
            {i < words.length - 1 && " "}
          </Fragment>
        ))}
      </Heading>
    </div>
  );
}

interface ArrowButtonProps {
  href: string;
  children: ReactNode;
  /** File name to save as; makes the link a download. */
  download?: string;
  className?: string;
}

/**
 * The site's button: a label that ends in an accent square holding an arrow
 * (a download mark for a download). Internal pages slide (NavLink); web links
 * open in a new tab; mailto and downloads stay in the tab.
 */
export function ArrowButton({ href, children, download, className }: ArrowButtonProps) {
  const classes = cn(
    "group/arrow type-label bg-muted text-foreground border-signal hover:bg-foreground hover:text-background inline-flex h-11 items-center justify-between gap-6 border-l-2 pr-1.5 pl-4 transition-colors duration-300",
    className,
  );
  const content = (
    <>
      {children}
      <span className="bg-signal flex size-8 shrink-0 items-center justify-center overflow-hidden text-white">
        {download ? (
          <DownloadIcon aria-hidden="true" />
        ) : (
          <ArrowUpRightIcon
            aria-hidden="true"
            className="transition-transform duration-300 group-hover/arrow:translate-x-0.5 group-hover/arrow:-translate-y-0.5 motion-reduce:transition-none"
          />
        )}
      </span>
    </>
  );

  if (href.startsWith("/") && !download) {
    return (
      <NavLink href={href} className={classes}>
        {content}
      </NavLink>
    );
  }
  const external = /^https?:/.test(href);
  return (
    <a
      href={href}
      download={download}
      className={classes}
      {...(external && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {content}
    </a>
  );
}

/**
 * The field: hero, closing call to action. Carries the thin grid
 * (.field-grid in globals.css): its lines run edge to edge, its plus marks
 * sit where they cross on the page column.
 */
export function Field({
  children,
  className,
  frame = false,
}: {
  children: ReactNode;
  className?: string;
  /** Outer lines and plus marks only: for a field whose text spans the grid. */
  frame?: boolean;
}) {
  return (
    <div data-field className={cn("field relative isolate overflow-hidden", className)}>
      <div
        aria-hidden="true"
        className={cn(
          "field-grid pointer-events-none absolute inset-0 -z-10",
          frame && "field-grid-frame",
        )}
      >
        {Array.from({ length: 25 }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      {children}
    </div>
  );
}

interface PageTitleProps {
  title: string;
  /** Shown as "©2026". */
  year: number;
  description?: ReactNode;
}

/** Header of an inner page: the giant title, the year, an optional line under it. */
export function PageTitle({ title, year, description }: PageTitleProps) {
  return (
    <header className="wrap pt-36 pb-12 md:pt-44">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <h1 className="type-display text-[clamp(2.75rem,11.5vw,9rem)]">
          <BlurText text={title} />
        </h1>
        <Rise step={3}>
          <p className="type-label text-muted-foreground pb-2">©{year}</p>
        </Rise>
      </div>
      {description && (
        <Rise step={4}>
          <p className="text-muted-foreground mt-8 max-w-2xl text-lg leading-relaxed text-pretty">
            {description}
          </p>
        </Rise>
      )}
    </header>
  );
}

/** The numbers block (Home, About): big figure, what it counts, one line of context. */
export function StatList({ stats, className }: { stats: readonly Stat[]; className?: string }) {
  return (
    <dl className={cn("grid gap-3", className)}>
      {stats.map((stat) => (
        <div key={stat.label} className="reveal bg-card grid grid-cols-[6.5rem_1fr] gap-4 p-5">
          <dt>
            <Label>{stat.label}</Label>
            <span className="text-muted-foreground mt-2 block text-sm leading-snug">
              {stat.note}
            </span>
          </dt>
          {/* The figure reads first on screen; the term still comes first in the markup. */}
          <dd className="font-heading order-first text-5xl leading-none font-semibold tracking-[-0.04em]">
            <Counter value={stat.value} decimals={stat.decimals} />
            {stat.suffix}
          </dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Closing call to action on the field: the ways to reach me. `id` names its
 * heading and must differ per page: the router keeps the previous page in the
 * document, hidden, so a shared id would be there twice.
 */
export function ContactCta({ id, profile }: { id: string; profile: Profile }) {
  return (
    <Field frame>
      <section aria-labelledby={id} className="wrap py-24 md:py-32">
        <h2 id={id} className="reveal type-display max-w-4xl text-[clamp(2.5rem,8vw,6rem)]">
          {HOME_COPY.contact.title}
        </h2>
        <p className="reveal mt-8 max-w-md text-lg leading-relaxed text-pretty">
          {HOME_COPY.contact.text}
        </p>
        {/* One primary action (email), the CV beside it, the profiles as plain links. */}
        <div className="reveal mt-10 flex flex-wrap items-center gap-3">
          <ArrowButton
            href={`mailto:${profile.email}`}
            className="bg-foreground text-background hover:bg-background hover:text-foreground"
          >
            Email me
          </ArrowButton>
          <ArrowButton href={CV_PDF_PATH} download={CV_PDF_FILENAME}>
            Download CV
          </ArrowButton>
          {[
            ["GitHub", profile.github],
            ["LinkedIn", profile.linkedin],
          ].map(([label, href]) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="type-label inline-flex h-11 items-center gap-1.5 px-3"
            >
              <span className="spring-underline">{label}</span>
              <ArrowUpRightIcon aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
    </Field>
  );
}

/** Small square tags listing a stack. */
export function TechChips({ items, label }: { items: string[]; label?: string }) {
  return (
    <ul aria-label={label ?? "Tech stack"} className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <li key={item} className="type-label bg-muted px-2.5 py-1.5">
          {item}
        </li>
      ))}
    </ul>
  );
}
