import { cv } from "@/content/cv";
import { COPYRIGHT_YEAR, SITE_DESCRIPTION } from "@/content/pages";
import { NAV_ITEMS } from "@/lib/nav";
import { ArrowUpRightIcon } from "./icons";
import { NavLink } from "./nav-link";

const column = "type-label text-muted-foreground mb-3";
const item = "inline-flex min-h-9 items-center gap-1.5 text-sm";

/** Closing block of every page: contact line, page and profile links, the name set large. */
export function SiteFooter() {
  const { profile } = cv;
  const elsewhere = [
    { label: "GitHub", href: profile.github },
    { label: "LinkedIn", href: profile.linkedin },
  ];

  return (
    <footer className="mt-auto">
      <div className="wrap grid gap-12 pt-24 pb-16 md:grid-cols-[1fr_auto]">
        <div>
          <p className="text-muted-foreground max-w-sm leading-relaxed text-pretty">
            {SITE_DESCRIPTION}
          </p>
          <a
            href={`mailto:${profile.email}`}
            className="mt-6 inline-flex min-h-11 items-center text-lg font-medium"
          >
            <span className="spring-underline">{profile.email}</span>
          </a>
        </div>

        <div className="grid grid-cols-2 gap-x-16">
          <nav aria-label="Pages">
            <p className={column}>Pages</p>
            <ul>
              {NAV_ITEMS.map(({ href, label }) => (
                <li key={href}>
                  <NavLink href={href} className={item}>
                    <span className="spring-underline">{label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Elsewhere">
            <p className={column}>Elsewhere</p>
            <ul>
              {elsewhere.map(({ href, label }) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className={item}>
                    <span className="spring-underline">{label}</span>
                    <ArrowUpRightIcon />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>

      {/* The name as a wordmark, sized to the column (cqw) so it never overflows. */}
      <div className="wrap">
        <div className="@container">
          <p
            aria-hidden="true"
            className="font-heading pb-6 text-[14.2cqw] leading-none font-extrabold tracking-[-0.04em] whitespace-nowrap"
          >
            {profile.name}
          </p>
        </div>
      </div>

      <div data-theme="dark">
        <p className="wrap type-label py-4 text-center">
          © {COPYRIGHT_YEAR} {profile.name}
        </p>
      </div>
    </footer>
  );
}
