import { render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cv } from "@/content/cv";
import { EducationList, ExperienceList } from "@/components/experience-list";

describe("ExperienceList (LinkedIn-style timeline)", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("groups roles under their company with location", () => {
    render(<ExperienceList experience={cv.experience} />);
    const company = screen.getByRole("article", { name: "Golden Owl Solutions" });
    expect(company).toHaveTextContent("Ho Chi Minh City");
    const roles = within(company).getAllByRole("listitem");
    expect(roles.map((li) => within(li).getByRole("heading", { level: 4 }).textContent)).toEqual([
      "Software Engineer",
      "Software Engineer Intern",
    ]);
  });

  it("shows employment type, LinkedIn dates and durations", () => {
    vi.useFakeTimers({ now: new Date(2026, 9, 26) }); // Oct 2026
    render(<ExperienceList experience={cv.experience} />);
    const [current, intern] = screen.getAllByRole("listitem");
    expect(current).toHaveTextContent("Full-time");
    expect(current).toHaveTextContent("Sep 2025 – Present · 1 yr 2 mos");
    expect(intern).toHaveTextContent("Internship");
    expect(intern).toHaveTextContent("Mar 2025 – Aug 2025 · 6 mos");
    // Company total: Mar 2025 → Oct 2026
    expect(screen.getByRole("article")).toHaveTextContent("Ho Chi Minh City · 1 yr 8 mos");
  });

  it("puts every role's bullets behind a details toggle", () => {
    render(<ExperienceList experience={cv.experience} />);
    expect(screen.getAllByRole("button", { name: /show details/i })).toHaveLength(2);
  });
});

describe("ExperienceList heading ids (two pages can be in the document at once)", () => {
  it('prefixes the company heading\'s id, "exp" unless told otherwise', () => {
    render(<ExperienceList experience={cv.experience} />);
    expect(screen.getByRole("heading", { level: 3 })).toHaveAttribute(
      "id",
      "exp-golden-owl-solutions",
    );
  });

  it("gives two lists on different pages different ids", () => {
    render(
      <>
        <ExperienceList experience={cv.experience} />
        <ExperienceList experience={cv.experience} idPrefix="home-exp" />
      </>,
    );
    const ids = screen.getAllByRole("heading", { level: 3 }).map((h) => h.id);
    expect(new Set(ids).size).toBe(2);
    expect(screen.getAllByRole("article", { name: "Golden Owl Solutions" })).toHaveLength(2);
  });
});

describe("ExperienceList, open (Home: the work beside each role)", () => {
  const roles = cv.experience.flatMap((exp) => exp.roles);

  it("shows every bullet of every role without a click", () => {
    render(<ExperienceList experience={cv.experience} open />);
    for (const role of roles) {
      for (const bullet of role.bullets) expect(screen.getByText(bullet)).toBeVisible();
    }
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("keeps each role's bullets in that role's own item", () => {
    render(<ExperienceList experience={cv.experience} open />);
    for (const role of roles) {
      const item = screen.getByRole("heading", { level: 4, name: role.title }).closest("li");
      expect(within(item!).getAllByRole("listitem")).toHaveLength(role.bullets.length);
    }
  });

  it("still gives each role its type and LinkedIn-style dates", () => {
    render(<ExperienceList experience={cv.experience} open />);
    const intern = screen.getByRole("heading", { level: 4, name: "Software Engineer Intern" });
    expect(intern.closest("li")).toHaveTextContent("Internship");
    expect(intern.closest("li")).toHaveTextContent("Mar 2025 – Aug 2025");
  });

  it("renders a role without bullets as its heading alone", () => {
    const [company] = cv.experience;
    const bare = { ...company, roles: [{ ...company.roles[0], bullets: [] }] };
    render(<ExperienceList experience={[bare]} open />);
    const item = screen.getByRole("heading", { level: 4 }).closest("li");
    expect(within(item!).queryByRole("list")).not.toBeInTheDocument();
  });
});

describe("EducationList", () => {
  const [school] = cv.education;

  it("shows the school logo when one is set", () => {
    const { container } = render(<EducationList education={[school]} />);
    const img = container.querySelector("img");
    expect(school.logo).toBe("/logos/sgu.png");
    expect(img?.getAttribute("src")).toContain(encodeURIComponent("/logos/sgu.png"));
    expect(img).toHaveAttribute("alt", "");
    expect(screen.queryByText("SG")).not.toBeInTheDocument();
  });

  it("falls back to a monogram without a logo", () => {
    const { container } = render(<EducationList education={[{ ...school, logo: undefined }]} />);
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByText("SG")).toBeInTheDocument();
  });

  it("lists degree, GPA, period and location", () => {
    render(<EducationList education={[school]} />);
    const item = screen.getByRole("heading", { name: school.school }).closest("article");
    expect(item).toHaveTextContent(`${school.degree} · GPA ${school.gpa}`);
    expect(item).toHaveTextContent("2021 - 2025 · Ho Chi Minh City");
  });
});
