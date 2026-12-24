import type { Metadata } from "next";
import { cv } from "@/content/cv";
import { COPYRIGHT_YEAR, PROJECTS_COPY } from "@/content/pages";
import { ContactCta, PageTitle, Reveal } from "@/components/primitives";
import { ProjectCard } from "@/components/project-card";

export const metadata: Metadata = {
  title: "Projects",
  description: PROJECTS_COPY.metaDescription,
  alternates: { canonical: "/projects", types: { "text/markdown": "/projects.md" } },
};

export default function ProjectsPage() {
  return (
    <main>
      <PageTitle
        title="Projects"
        year={COPYRIGHT_YEAR}
        description={`${PROJECTS_COPY.description} ${PROJECTS_COPY.photoNote}`}
      />
      <div className="wrap space-y-5 pb-24 md:pb-32">
        {cv.projects.map((project, i) => (
          <Reveal key={project.slug}>
            <ProjectCard project={project} index={i} />
          </Reveal>
        ))}
      </div>
      <ContactCta id="projects-contact" profile={cv.profile} />
    </main>
  );
}
