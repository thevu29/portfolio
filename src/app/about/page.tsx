import { PlusIcon } from "lucide-react";
import type { Metadata } from "next";
import { cv } from "@/content/cv";
import { ABOUT_COPY, ABOUT_DESCRIPTION, COPYRIGHT_YEAR, HOME_COPY, STATS } from "@/content/pages";
import { EducationList, ExperienceList } from "@/components/experience-list";
import { ContactCta, PageTitle, Reveal, SectionTitle, StatList } from "@/components/primitives";
import { StackPhysics } from "@/components/stack-physics";
import { stackSkills } from "@/lib/tech";

export const metadata: Metadata = {
  title: "About",
  description: ABOUT_DESCRIPTION,
  alternates: { canonical: "/about", types: { "text/markdown": "/about.md" } },
};

/** "What I do" as a strip that slides by; a second, hidden copy closes the loop. */
function Capabilities({ items }: { items: string[] }) {
  const row = (hidden: boolean) => (
    <ul
      aria-label={hidden ? undefined : "What I do"}
      aria-hidden={hidden || undefined}
      className={`flex shrink-0 items-center gap-8 pr-8 ${hidden ? "motion-reduce:hidden" : "motion-reduce:min-w-0 motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:gap-y-3"}`}
    >
      {items.map((item, i) => (
        <li
          key={item}
          className="type-title flex min-w-0 items-center gap-8 whitespace-nowrap motion-reduce:whitespace-normal"
        >
          <span className={i % 2 ? "text-subtle" : undefined}>{item}</span>
          <PlusIcon aria-hidden="true" className="text-signal size-6 shrink-0" strokeWidth={1.5} />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="overflow-hidden border-y py-6">
      {/* Reduced motion: no slide, so the one list wraps inside the screen. */}
      <div className="marquee-track flex w-max motion-reduce:w-auto motion-reduce:px-(--wrap-pad)">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

export default function AboutPage() {
  const { profile, summary, experience, education, capabilities } = cv;

  return (
    <main>
      <PageTitle title="About" year={COPYRIGHT_YEAR} />
      <Capabilities items={capabilities} />

      <section aria-labelledby="about-title" className="wrap py-20 md:py-28">
        <SectionTitle
          id="about-title"
          label="About"
          lead={ABOUT_COPY.title[0]}
          dim={ABOUT_COPY.title[1]}
        />
        <div className="mt-10 grid gap-x-8 gap-y-10 md:grid-cols-[9rem_1fr]">
          <div className="md:col-start-2">
            <Reveal>
              <p className="max-w-[65ch] text-lg leading-relaxed text-pretty">{summary}</p>
            </Reveal>
            <StatList stats={STATS} className="mt-10 md:grid-cols-2" />
          </div>
        </div>
      </section>

      <section aria-labelledby="experience-title">
        <div className="wrap">
          <SectionTitle
            id="experience-title"
            label="Experience"
            lead={HOME_COPY.experienceTitleParts[0]}
            dim={HOME_COPY.experienceTitleParts[1]}
          />
          <div className="mt-14 grid gap-x-8 md:grid-cols-[9rem_1fr]">
            <div className="max-w-3xl md:col-start-2">
              <ExperienceList experience={experience} />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="education-title" className="wrap py-20 md:py-28">
        <SectionTitle id="education-title" label="Education" lead="Where I" dim="studied" />
        <div className="mt-12 grid gap-x-8 md:grid-cols-[9rem_1fr]">
          <div className="max-w-3xl md:col-start-2">
            <EducationList education={education} />
          </div>
        </div>
      </section>

      <section aria-labelledby="stack-title" className="wrap pb-24 md:pb-32">
        <SectionTitle id="stack-title" label="Stack" lead="The stack," dim="hands on." />
        <div className="mt-12">
          {/* No Reveal: its scale would skew the drag maths; the chips drop in anyway. */}
          <StackPhysics items={stackSkills(cv)} />
        </div>
      </section>

      <ContactCta id="about-contact" profile={profile} />
    </main>
  );
}
