import type { Metadata } from "next";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { cv, CV_PDF_FILENAME, CV_PDF_PATH, formatPeriod } from "@/content/cv";
import { COPYRIGHT_YEAR, CV_DESCRIPTION } from "@/content/pages";
import {
  ArrowButton,
  ContactCta,
  PageTitle,
  Reveal,
  Rise,
  SectionTitle,
  TechChips,
} from "@/components/primitives";

export const metadata: Metadata = {
  title: "CV",
  description: CV_DESCRIPTION,
  alternates: { canonical: "/cv", types: { "text/markdown": "/cv.md" } },
};

const link =
  "underline decoration-muted-foreground underline-offset-4 transition-colors hover:decoration-foreground";

/** One numbered section of the CV: number in the gutter, body at reading width beside it. */
function CvSection({
  index,
  title,
  children,
}: {
  index: string;
  title: string;
  children: ReactNode;
}) {
  const id = `cv-${title.toLowerCase()}`;
  return (
    <section aria-labelledby={id} className="border-t py-14">
      <SectionTitle id={id} label={index} lead={title} />
      <div className="mt-8 grid gap-x-8 md:grid-cols-[9rem_1fr]">
        <div className="max-w-[70ch] md:col-start-2">{children}</div>
      </div>
    </section>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="text-muted-foreground mt-3 space-y-2 leading-relaxed">
      {items.map((item) => (
        <li
          key={item}
          className="before:text-muted-foreground relative pl-4 before:absolute before:left-0 before:content-['–']"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

function EntryHeader({
  title,
  period,
  children,
}: {
  title: string;
  period: string;
  children?: React.ReactNode;
}) {
  return (
    <header>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h3 className="text-lg font-medium tracking-tight">{title}</h3>
        <p className="type-label text-muted-foreground">{period}</p>
      </div>
      {children && <div className="text-muted-foreground mt-1 text-sm">{children}</div>}
    </header>
  );
}

/** The value with a break opportunity after each "/", so a narrow tile never splits a name. */
const breakable = (value: string): ReactNode =>
  value.split("/").flatMap((part, i) => (i ? ["/", <wbr key={i} />, part] : [part]));

/** A profile URL as readers say it: "github.com/name", no scheme, "www." or trailing slash. */
const address = (url: string): string => {
  const { hostname, pathname } = new URL(url);
  return `${hostname.replace(/^www\./, "")}${pathname.replace(/\/$/, "")}`;
};

export default function CvPage() {
  const { profile, summary, experience, projects, skills, education } = cv;

  const tiles = [
    { label: "Email", value: profile.email, href: `mailto:${profile.email}`, wide: true },
    { label: "Based in", value: profile.location, wide: true },
    { label: "LinkedIn", value: address(profile.linkedin), href: profile.linkedin },
    { label: "GitHub", value: address(profile.github), href: profile.github },
  ];

  return (
    <main>
      <PageTitle
        title="CV"
        year={COPYRIGHT_YEAR}
        description={`${profile.name}, ${profile.title}.`}
      />

      <div className="wrap pb-16">
        <Rise step={5}>
          {/* The page's one action comes first, in the primary treatment. */}
          <ArrowButton
            href={CV_PDF_PATH}
            download={CV_PDF_FILENAME}
            className="bg-foreground text-background hover:bg-background hover:text-foreground"
          >
            Download PDF
          </ArrowButton>
          {/* Phones: the long values take a row each, the two profiles share the last. */}
          <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            {tiles.map(({ label, value, href, wide }) => (
              <div
                key={label}
                className={cn(
                  "bg-card flex min-h-32 flex-col justify-between p-4",
                  wide && "col-span-2 md:col-span-1",
                )}
              >
                <dt className="type-label text-muted-foreground">{label}</dt>
                <dd className="font-medium break-words">
                  {href ? (
                    <a
                      href={href}
                      className={link}
                      {...(href.startsWith("http") && {
                        target: "_blank",
                        rel: "noopener noreferrer",
                      })}
                    >
                      {breakable(value)}
                    </a>
                  ) : (
                    value
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </Rise>
      </div>

      <div className="wrap pb-12">
        <CvSection index="001" title="Summary">
          <Reveal>
            <p className="text-lg leading-relaxed text-pretty">{summary}</p>
          </Reveal>
        </CvSection>

        <CvSection index="002" title="Experience">
          {experience.map((exp) => (
            <div key={exp.company} className="space-y-10">
              {exp.roles.map((role) => (
                <Reveal key={role.title}>
                  <article>
                    <EntryHeader title={role.title} period={formatPeriod(role.period)}>
                      {exp.url ? (
                        <a
                          href={exp.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={link}
                        >
                          {exp.company}
                        </a>
                      ) : (
                        exp.company
                      )}
                    </EntryHeader>
                    <Bullets items={role.bullets} />
                  </article>
                </Reveal>
              ))}
            </div>
          ))}
        </CvSection>

        <CvSection index="003" title="Projects">
          <div className="space-y-12">
            {projects.map((project) => (
              <Reveal key={project.slug}>
                <article>
                  <EntryHeader title={project.name} period={formatPeriod(project.period)}>
                    {project.role}
                  </EntryHeader>
                  <p className="mt-3 leading-relaxed">{project.description}</p>
                  <Bullets items={project.bullets} />
                  <div className="mt-4">
                    <TechChips items={project.stack} label={`${project.name} tech stack`} />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </CvSection>

        <CvSection index="004" title="Skills">
          <dl className="space-y-5">
            {skills.map((group) => (
              <Reveal key={group.label} className="grid gap-2 sm:grid-cols-[180px_1fr] sm:gap-4">
                <dt className="text-muted-foreground pt-1 text-sm">{group.label}</dt>
                <dd>
                  <TechChips items={group.items} label={group.label} />
                </dd>
              </Reveal>
            ))}
          </dl>
        </CvSection>

        <CvSection index="005" title="Education">
          {education.map((edu) => (
            <Reveal key={edu.school}>
              <article>
                <EntryHeader title={edu.school} period={formatPeriod(edu.period)}>
                  {edu.degree} · GPA {edu.gpa} · {edu.location}
                </EntryHeader>
              </article>
            </Reveal>
          ))}
        </CvSection>
      </div>

      <ContactCta id="cv-contact" profile={profile} />
    </main>
  );
}
