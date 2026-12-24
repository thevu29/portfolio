"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useLenis } from "lenis/react";
import { PlusIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { STAGGER } from "@/lib/motion";
import { isActive, NAV_ITEMS } from "@/lib/nav";
import { ArrowUpRightIcon, DownloadIcon } from "./icons";
import { NavLink, useSlideArrival } from "./nav-link";

// cv.ts is server-only (it reads env), so the layout passes these in.
export interface SiteNavProps {
  name: string;
  email: string;
  location: string;
  /** External profiles (GitHub, LinkedIn). */
  links: { label: string; href: string }[];
  cvPdf: { href: string; filename: string };
}

const menuLink = "inline-flex min-h-11 items-center gap-1.5 text-lg";

/** The bar's height (h-20): the page must have scrolled past it before it may hide. */
const BAR_HEIGHT = 80;

/**
 * Where the bar stands: `hidden` while the page scrolls down, back as soon as
 * it scrolls up; `floating` once the page has left the top. `show` brings a
 * hidden bar back at once (focus moving into it).
 */
function useBarOnScroll(): { hidden: boolean; floating: boolean; show: () => void } {
  const [bar, setBar] = useState({ hidden: false, floating: false });
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const down = y > last;
      const moved = y !== last;
      last = y;
      setBar((prev) => {
        const hidden = moved ? down && y > BAR_HEIGHT : prev.hidden;
        const floating = y > 0;
        return hidden === prev.hidden && floating === prev.floating ? prev : { hidden, floating };
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll(); // a reload or an anchor link can land mid-page before any scroll event
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const show = () => setBar((prev) => (prev.hidden ? { ...prev, hidden: false } : prev));
  return { ...bar, show };
}

/**
 * The header bar (the name and the menu button; the pages live in the menu)
 * and the full-screen menu behind that button. The bar is
 * fixed: bare at the top of a page, so it takes that page's own ground (the
 * hero's field on Home, the plain ground elsewhere); it slides away while the
 * page scrolls down and comes back, on the ground colour, on the way up.
 * Focus moving into it brings it back too. An event, not a state: a link that
 * keeps focus after a click must not pin the bar on the next page.
 */
export function SiteNav({ name, email, location, links, cvPdf }: SiteNavProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { hidden, floating, show } = useBarOnScroll();
  const lenis = useLenis();
  // While the menu opens, its clip-path lets the pointer through to the page for
  // half a second, and Lenis would scroll it: hold Lenis still for as long as it is open.
  useEffect(() => {
    if (!open || !lenis) return;
    lenis.stop();
    return () => lenis.start();
  }, [open, lenis]);
  useSlideArrival(); // lets a running page slide capture the new route

  return (
    // .site-header: the bar stays put while pages slide (globals.css).
    <header
      data-hidden={hidden ? "" : undefined}
      data-floating={floating ? "" : undefined}
      onFocus={show}
      className="site-header data-floating:bg-background/90 fixed inset-x-0 top-0 z-40 transition-[translate,background-color] duration-300 data-hidden:-translate-y-full motion-reduce:transition-none"
    >
      <div className="wrap">
        <div className="flex h-20 items-center gap-6">
          <NavLink href="/" className="font-heading text-lg font-extrabold tracking-tight">
            {name}
          </NavLink>

          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger
              aria-label="Open menu"
              className="group/menu ml-auto flex size-11 flex-col items-end justify-center gap-1.5"
            >
              <span className="h-0.5 w-9 bg-white transition-[width] duration-300 group-hover/menu:w-6 motion-reduce:transition-none" />
              <span className="h-0.5 w-9 bg-white" />
            </Dialog.Trigger>
            <Dialog.Portal>
              {/* data-lenis-prevent: Lenis scrolls with scrollTo, which the modal's scroll lock does not stop. */}
              <Dialog.Popup
                data-theme="dark"
                data-lenis-prevent
                className="fixed inset-0 z-50 overflow-y-auto transition-[clip-path] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] [clip-path:inset(0)] data-[ending-style]:[clip-path:inset(0_0_100%_0)] data-[starting-style]:[clip-path:inset(0_0_100%_0)] motion-reduce:transition-none"
              >
                <div className="wrap flex min-h-full flex-col pb-10">
                  <div className="flex h-20 shrink-0 items-center justify-between border-b">
                    <Dialog.Title className="font-heading text-lg font-extrabold tracking-tight">
                      <span className="sr-only">Menu</span>
                      <span aria-hidden="true">{name}</span>
                    </Dialog.Title>
                    <Dialog.Close
                      aria-label="Close menu"
                      className="hover:text-signal flex size-11 items-center justify-end transition-colors"
                    >
                      {/* -mr-2: the glyph's own margin, so its tip meets the column edge like the menu lines. */}
                      <XIcon aria-hidden="true" className="-mr-2 size-8" strokeWidth={1.5} />
                    </Dialog.Close>
                  </div>

                  <div className="grid flex-1 gap-12 pt-10 md:grid-cols-[1fr_18rem] md:pt-16">
                    <nav aria-label="Menu">
                      <ul>
                        {NAV_ITEMS.map(({ href, label }, i) => (
                          <li
                            key={href}
                            className="animate-rise motion-reduce:animate-none"
                            style={{ animationDelay: `${(i * STAGGER + 0.2) * 1000}ms` }}
                          >
                            {/* A plain Link: a page slide would snapshot the open menu. */}
                            <Link
                              href={href}
                              aria-current={isActive(pathname, href) ? "page" : undefined}
                              onClick={() => setOpen(false)}
                              className="group/item type-display hover:text-signal aria-[current=page]:text-signal flex items-center justify-between gap-6 border-b py-4 text-[clamp(2.5rem,9vw,5.5rem)] transition-colors"
                            >
                              {label}
                              <PlusIcon
                                aria-hidden="true"
                                className="size-6 shrink-0 transition-transform duration-300 group-hover/item:rotate-90 motion-reduce:transition-none"
                                strokeWidth={1.5}
                              />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </nav>

                    <div className="space-y-8 md:pt-4">
                      <div>
                        <p className="type-label text-muted-foreground">Email</p>
                        <a href={`mailto:${email}`} className={menuLink}>
                          <span className="spring-underline">{email}</span>
                        </a>
                      </div>
                      <div>
                        <p className="type-label text-muted-foreground">Based in</p>
                        <p className="flex min-h-11 items-center text-lg">{location}</p>
                      </div>
                      <div>
                        <p className="type-label text-muted-foreground">Elsewhere</p>
                        <ul>
                          {links.map(({ label, href }) => (
                            <li key={href}>
                              <a
                                href={href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={menuLink}
                              >
                                <span className="spring-underline">{label}</span>
                                <ArrowUpRightIcon />
                              </a>
                            </li>
                          ))}
                          <li>
                            <a href={cvPdf.href} download={cvPdf.filename} className={menuLink}>
                              <span className="spring-underline">Download CV</span>
                              <DownloadIcon />
                            </a>
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
