import { formatPeriod, type Project } from "@/content/cv";
import { cn } from "@/lib/utils";
import { NavLink } from "./nav-link";
import { Label, TechChips } from "./primitives";
import { ProjectCover } from "./project-cover";

export const projectAnchor = (slug: string): string => `/projects#${slug}`;

interface ProjectLinkCardProps {
  project: Project;
  /** Position in the project list: picks the cover's ground. */
  index?: number;
  /** Aspect ratio of the cover. */
  coverClassName?: string;
  className?: string;
}

/**
 * Picture card with a caption bar: the whole card links to the project on
 * /projects. The caption shows the name and the first word of the role.
 */
export function ProjectLinkCard({
  project,
  index,
  coverClassName,
  className,
}: ProjectLinkCardProps) {
  // Name the link by its title, not the whole card's text.
  const summaryId = `${project.slug}-summary`;
  return (
    <NavLink
      href={projectAnchor(project.slug)}
      aria-label={project.name}
      aria-describedby={summaryId}
      className={cn(
        "group bg-card block p-2 shadow-[0_18px_40px_-24px_rgb(0_0_0/0.45)] transition-shadow duration-500 hover:shadow-[0_28px_50px_-24px_rgb(0_0_0/0.55)] focus-visible:outline-offset-4",
        className,
      )}
    >
      <ProjectCover project={project} index={index} className={coverClassName} />
      <div className="bg-muted text-foreground mt-2 flex items-start justify-between gap-3 px-3 py-2.5">
        <h3 className="type-label flex min-w-0 items-start gap-2">
          <span aria-hidden="true" className="bg-signal mt-[0.3em] size-1.5 shrink-0" />
          {project.name}
        </h3>
        <span className="type-label text-muted-foreground shrink-0">
          /{project.role.split(" ")[0]}
        </span>
      </div>
      <p id={summaryId} className="text-muted-foreground px-1 pt-3 pb-1 text-sm leading-relaxed">
        {project.description}
      </p>
    </NavLink>
  );
}

interface ProjectCardProps {
  project: Project;
  /** Position in the project list: the card's number and its cover's ground. */
  index?: number;
}

/**
 * Projects-page card: name, numbered role line and cover on the left, the full details on
 * the right. Anchor jumps and the sticky column stop below the header bar
 * (5rem; it returns on any upward scroll). Only the left column is sticky: a whole card taller than the
 * screen would hide its own last lines.
 */
export function ProjectCard({ project, index = 0 }: ProjectCardProps) {
  const headingId = `${project.slug}-heading`;
  return (
    <article
      id={project.slug}
      aria-labelledby={headingId}
      className="group bg-card grid scroll-mt-24 gap-x-12 gap-y-8 p-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:p-8"
    >
      <div className="md:sticky md:top-24 md:self-start">
        <h2
          id={headingId}
          className="type-title group-hover:text-signal text-balance transition-colors duration-300"
        >
          {project.name}
        </h2>
        <Label className="text-muted-foreground mt-4">
          {String(index + 1).padStart(3, "0")} · {project.role} · {formatPeriod(project.period)}
        </Label>
        <ProjectCover project={project} index={index} className="mt-6 aspect-[4/3]" />
      </div>
      <div>
        <p className="font-heading text-xl leading-snug font-medium tracking-tight text-pretty">
          {project.description}
        </p>
        <ul className="text-muted-foreground mt-6 max-w-[65ch] space-y-3 leading-relaxed">
          {project.bullets.map((bullet) => (
            <li key={bullet} className="border-t pt-3">
              {bullet}
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <TechChips items={project.stack} label={`${project.name} tech stack`} />
        </div>
      </div>
    </article>
  );
}
