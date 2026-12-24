import { PlusIcon } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { cv } from "@/content/cv";
import { COPYRIGHT_YEAR, HOME_COPY, STATS } from "@/content/pages";
import { BlurText } from "@/components/blur-text";
import { ExperienceList } from "@/components/experience-list";
import { HeroBadge } from "@/components/hero-badge";
import { PixelDev } from "@/components/pixel-dev";
import { ArrowUpRightIcon } from "@/components/icons";
import {
  ArrowButton,
  ContactCta,
  Field,
  Label,
  Reveal,
  Rise,
  SectionTitle,
  StatList,
} from "@/components/primitives";
import { ProjectLinkCard } from "@/components/project-card";
import { TechIcon } from "@/components/tech-icon";
import { resolveTech } from "@/lib/tech";

export const metadata: Metadata = {
  alternates: { canonical: "/", types: { "text/markdown": "/index.md" } },
};

// The strip under the hero: a glance at the stack, every name from cv.skills.
const DAILY_STACK = [
  "React",
  "Next.js",
  "NestJS",
  "Spring Boot",
  "PostgreSQL",
  "Redis",
  "RabbitMQ",
  "Docker",
];

// Where each picture card sits in the 12-column grid, and its cover's shape.
const WORK_LAYOUT = [
  { cell: "md:col-span-5", cover: "aspect-[4/5]" },
  { cell: "md:col-span-4 md:col-start-8 md:mt-28", cover: "aspect-square" },
  { cell: "md:col-span-4 md:col-start-2 md:mt-8", cover: "aspect-square" },
  { cell: "md:col-span-6 md:col-start-7 md:mt-16", cover: "aspect-[16/11]" },
];

const corner = "text-subtle absolute size-3";

export default function HomePage() {
  const { profile, experience, projects, skills } = cv;
  const [familyName, ...givenNames] = profile.name.split(" ");
  const givenName = givenNames.join(" ");
  const stack = DAILY_STACK.filter((name) =>
    skills.some((group) => group.items.includes(name)),
  ).map(resolveTech);

  return (
    <main>
      <Field>
        <div className="wrap @container relative flex min-h-svh flex-col pt-20">
          {/* The given name again, ghosted behind the figure and as wide as the column. */}
          <p
            aria-hidden="true"
            className="type-display animate-fade-in pointer-events-none absolute inset-x-5 top-24 -z-10 text-[20cqw] whitespace-nowrap text-white/[0.13] motion-reduce:animate-none sm:inset-x-8"
          >
            {givenName}
          </p>

          {/* The figure fills what the header and the name leave, standing on the name block. */}
          <PixelDev className="min-h-56 flex-1" />

          {/* No position here: the headline inside is placed against the column on wide screens. */}
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6 pb-10">
            <div>
              <Rise step={2}>
                <p className="font-heading font-bold tracking-tight">©{COPYRIGHT_YEAR}</p>
              </Rise>
              <h1 className="type-display mt-2 text-[clamp(3rem,8.4vw,6.75rem)]">
                <span className="block">
                  <BlurText text={familyName} delay={0.1} />
                </span>{" "}
                <span className="block">
                  <BlurText text={givenName} delay={0.2} />
                </span>
              </h1>
              {/* Phones: under the name (it would cross the face). Wider: top left of the field. */}
              <Rise
                step={4}
                className="mt-4 md:absolute md:top-[calc(5rem+20svh)] md:left-8 md:mt-0"
              >
                <p className="type-label max-w-[15rem] text-[0.8125rem] leading-snug">
                  {HOME_COPY.headline}
                </p>
              </Rise>
            </div>

            <Rise step={10}>
              <a
                href={`mailto:${profile.email}`}
                data-theme="dark"
                className="group/chip flex items-center gap-4 p-2 pr-3 lg:pl-4"
              >
                {profile.avatar && (
                  <Image
                    src={profile.avatar}
                    alt=""
                    width={64}
                    height={64}
                    quality={90}
                    className="size-16 object-cover lg:hidden"
                  />
                )}
                <span className="min-w-0">
                  <span className="type-label text-muted-foreground block">Let&apos;s talk</span>
                  {/* Wide screens hang the staff badge above: the chip says where to write, not who again. */}
                  <span className="mt-2 block leading-tight font-medium lg:hidden">
                    {profile.name}
                  </span>
                  <span className="text-muted-foreground block text-sm lg:hidden">
                    {profile.title}
                  </span>
                  <span className="mt-2 hidden leading-tight font-medium lg:block">
                    {profile.email}
                  </span>
                </span>
                <span className="ml-3 flex size-9 shrink-0 items-center justify-center bg-white text-black">
                  <ArrowUpRightIcon className="transition-transform duration-300 group-hover/chip:translate-x-0.5 group-hover/chip:-translate-y-0.5 motion-reduce:transition-none" />
                </span>
              </a>
            </Rise>
          </div>

          {/* Staff badge on its lanyard, hanging from the top of the field (wide screens). */}
          <HeroBadge
            name={profile.name}
            title={profile.title}
            avatar={profile.avatar}
            className="absolute top-0 right-[var(--wrap-pad)] hidden lg:block"
          />
        </div>
      </Field>

      <section
        aria-label="Daily stack"
        className="wrap flex flex-wrap items-center gap-x-10 gap-y-4 py-10"
      >
        {/* Phones: the label on its own row, the stack as an even two-column grid. */}
        <Label className="text-muted-foreground w-full sm:w-auto">Daily stack</Label>
        <ul className="grid w-full grid-cols-2 gap-x-8 gap-y-3 sm:flex sm:w-auto sm:flex-1 sm:flex-wrap sm:items-center">
          {stack.map((tech) => (
            <li key={tech.title} className="flex items-center gap-2 text-sm font-medium">
              <TechIcon tech={tech} size={22} />
              {tech.title}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="home-about-title" className="wrap py-20 md:py-28">
        <SectionTitle
          id="home-about-title"
          label={HOME_COPY.about.label}
          lead={HOME_COPY.about.title[0]}
          dim={HOME_COPY.about.title[1]}
        />
        {/* On the title's column (the gutter beside it holds the section tag). */}
        <div className="mt-14 grid gap-x-8 md:grid-cols-[9rem_1fr]">
          <div className="grid gap-10 md:col-start-2 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16">
            {profile.avatar && (
              <Reveal className="relative self-start">
                <PlusIcon aria-hidden="true" className={`${corner} -top-3 -left-3`} />
                <PlusIcon aria-hidden="true" className={`${corner} -top-3 -right-3`} />
                <PlusIcon aria-hidden="true" className={`${corner} -bottom-3 -left-3`} />
                <PlusIcon aria-hidden="true" className={`${corner} -right-3 -bottom-3`} />
                <Image
                  src={profile.avatar}
                  alt={profile.name}
                  width={480}
                  height={600}
                  sizes="(min-width: 768px) 480px, 100vw"
                  className="aspect-[4/5] w-full object-cover"
                />
              </Reveal>
            )}
            {/* As tall as the photo: the intro at its top, the numbers at its foot. */}
            <div className="flex flex-col justify-between">
              <Reveal>
                <p className="text-lg leading-relaxed text-pretty">{HOME_COPY.intro}</p>
              </Reveal>
              <StatList stats={STATS} className="mt-8" />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="home-stack-title" className="wrap pb-20 md:pb-28">
        <SectionTitle
          id="home-stack-title"
          label={HOME_COPY.stack.label}
          lead={HOME_COPY.stack.title[0]}
          dim={HOME_COPY.stack.title[1]}
        />
        <ol className="mt-14 border-t">
          {skills.map((group, i) => (
            <li
              key={group.label}
              className="reveal group/row grid items-baseline gap-x-8 gap-y-3 border-b py-7 md:grid-cols-[9rem_17rem_1fr]"
            >
              <Label className="text-muted-foreground hidden md:flex">
                {String(i + 1).padStart(3, "0")}
              </Label>
              <h3 className="font-heading group-hover/row:text-signal text-xl leading-tight font-semibold tracking-tight uppercase transition-colors duration-300">
                {group.label}
              </h3>
              <ul aria-label={group.label} className="flex flex-wrap gap-1.5">
                {group.items.map((item) => (
                  <li key={item} className="type-label bg-muted px-2.5 py-1.5">
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="work-heading" className="wrap pb-20 md:pb-28">
        <SectionTitle
          id="work-heading"
          label={HOME_COPY.work.eyebrow}
          lead={HOME_COPY.work.titleParts[0]}
          dim={HOME_COPY.work.titleParts[1]}
        />
        <div className="mt-6 grid gap-x-8 md:grid-cols-[9rem_1fr]">
          <Reveal className="md:col-start-2">
            <p className="text-muted-foreground max-w-xl leading-relaxed text-pretty">
              {HOME_COPY.work.description}
            </p>
          </Reveal>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-12">
          {projects.map((project, i) => {
            const layout = WORK_LAYOUT[i % WORK_LAYOUT.length];
            return (
              <Reveal key={project.slug} className={layout.cell}>
                <div className={i % 2 ? "parallax parallax-reverse" : "parallax"}>
                  <ProjectLinkCard project={project} index={i} coverClassName={layout.cover} />
                </div>
              </Reveal>
            );
          })}
        </div>
        <div className="mt-16">
          <ArrowButton href="/projects">All projects</ArrowButton>
        </div>
      </section>

      <section aria-labelledby="experience-heading" className="pb-20 md:pb-28">
        <div className="wrap">
          <SectionTitle
            id="experience-heading"
            label="Experience"
            lead={HOME_COPY.experienceTitleParts[0]}
            dim={HOME_COPY.experienceTitleParts[1]}
          />
          <div className="mt-14 grid gap-x-8 md:grid-cols-[9rem_1fr]">
            <div className="md:col-start-2">
              <ExperienceList experience={experience} idPrefix="home-exp" open />
              <div className="mt-12">
                <ArrowButton href="/about">More about me</ArrowButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ContactCta id="home-contact" profile={profile} />
    </main>
  );
}
