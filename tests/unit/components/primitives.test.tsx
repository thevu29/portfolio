import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  ArrowButton,
  ContactCta,
  Field,
  Label,
  PageTitle,
  SectionTitle,
} from "@/components/primitives";
import { cv } from "@/content/cv";

// ArrowButton uses NavLink for internal pages; it reads the current route.
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn() }),
}));

describe("SectionTitle (two-tone heading)", () => {
  it("is one heading whose name is the whole sentence", () => {
    render(<SectionTitle id="work" lead="Things I've" dim="shipped" />);
    const heading = screen.getByRole("heading", { level: 2, name: "Things I've shipped" });
    expect(heading).toHaveAttribute("id", "work");
  });

  it("keeps every word, in order, one span per word", () => {
    render(<SectionTitle id="t" lead="From interface to" dim="infrastructure, built" />);
    const words = [...screen.getByRole("heading").querySelectorAll(".word")];
    expect(words.map((w) => w.textContent)).toEqual([
      "From",
      "interface",
      "to",
      "infrastructure,",
      "built",
    ]);
  });

  it("sets only the dim half in the dim tone", () => {
    render(<SectionTitle id="t" lead="Where I've" dim="worked" />);
    const [where, ive, worked] = screen.getByRole("heading").querySelectorAll(".word");
    expect(where).not.toHaveClass("text-subtle");
    expect(ive).not.toHaveClass("text-subtle");
    expect(worked).toHaveClass("text-subtle");
  });

  it("numbers the words so they can reveal one after another", () => {
    render(<SectionTitle id="t" lead="One two" dim="three" />);
    const order = [...screen.getByRole("heading").querySelectorAll<HTMLElement>(".word")].map((w) =>
      w.style.getPropertyValue("--i"),
    );
    expect(order).toEqual(["0", "1", "2"]);
  });

  it("works without a dim half", () => {
    render(<SectionTitle id="t" lead="Stack" />);
    expect(screen.getByRole("heading", { name: "Stack" })).toBeInTheDocument();
  });

  it("shows its label beside the heading, not inside it", () => {
    render(<SectionTitle id="t" label="Selected work" lead="Things I've" dim="shipped" />);
    expect(screen.getByText("Selected work")).toBeInTheDocument();
    expect(screen.getByRole("heading")).toHaveAccessibleName("Things I've shipped");
  });

  it("can be a lower heading level", () => {
    render(<SectionTitle id="t" as="h3" lead="Education" />);
    expect(screen.getByRole("heading", { level: 3, name: "Education" })).toBeInTheDocument();
  });
});

describe("ArrowButton", () => {
  it("links an internal page", () => {
    render(<ArrowButton href="/projects">All projects</ArrowButton>);
    const link = screen.getByRole("link", { name: "All projects" });
    expect(link).toHaveAttribute("href", "/projects");
    expect(link).not.toHaveAttribute("target");
  });

  it("opens an external site in a new tab without leaking the opener", () => {
    render(<ArrowButton href="https://github.com/example">GitHub</ArrowButton>);
    const link = screen.getByRole("link", { name: "GitHub" });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("keeps a mailto link in the same tab", () => {
    render(<ArrowButton href="mailto:me@example.com">Email</ArrowButton>);
    const link = screen.getByRole("link", { name: "Email" });
    expect(link).toHaveAttribute("href", "mailto:me@example.com");
    expect(link).not.toHaveAttribute("target");
  });

  it("downloads a file under the given name", () => {
    render(
      <ArrowButton href="/CV.pdf" download="CV.pdf">
        Download PDF
      </ArrowButton>,
    );
    const link = screen.getByRole("link", { name: "Download PDF" });
    expect(link).toHaveAttribute("download", "CV.pdf");
    expect(link).toHaveAttribute("href", "/CV.pdf");
  });

  it("hides its arrow from assistive tech", () => {
    render(<ArrowButton href="/cv">CV</ArrowButton>);
    expect(screen.getByRole("link", { name: "CV" }).querySelector("svg")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });
});

describe("PageTitle (inner page header)", () => {
  it("renders the page's only h1 and the year", () => {
    render(<PageTitle title="Projects" year={2026} />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Projects" })).toBeInTheDocument();
    expect(screen.getByText(/2026/)).toBeInTheDocument();
  });

  it("shows a description when given one", () => {
    render(<PageTitle title="CV" year={2026} description="Nguyen The Vu, Software Engineer" />);
    expect(screen.getByText("Nguyen The Vu, Software Engineer")).toBeInTheDocument();
  });
});

describe("Label and Field", () => {
  it("Label shows its text with a decorative dot", () => {
    render(<Label>Daily stack</Label>);
    const label = screen.getByText("Daily stack");
    expect(label.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });

  it("Field keeps its grid lines out of the accessibility tree", () => {
    render(
      <Field>
        <p>Let&apos;s build something.</p>
      </Field>,
    );
    const text = screen.getByText("Let's build something.");
    const field = text.closest("[data-field]");
    expect(field).not.toBeNull();
    expect(field?.querySelector('[aria-hidden="true"]')).not.toBeNull();
  });
});

describe("Field (frame only)", () => {
  it("draws the full grid by default and only its frame when asked", () => {
    const { container, rerender } = render(<Field>text</Field>);
    expect(container.querySelector(".field-grid")).not.toHaveClass("field-grid-frame");
    rerender(<Field frame>text</Field>);
    expect(container.querySelector(".field-grid")).toHaveClass("field-grid-frame");
  });
});

describe("ContactCta (closing call to action)", () => {
  const links = () => screen.getAllByRole("link");

  it("leads with the email, then the CV, then the profiles", () => {
    render(<ContactCta id="home-contact" profile={cv.profile} />);
    expect(links().map((link) => link.textContent)).toEqual([
      "Email me",
      "Download CV",
      "GitHub",
      "LinkedIn",
    ]);
  });

  it("names its region by a heading whose id the page chooses (the router keeps old pages in the document)", () => {
    render(<ContactCta id="about-contact" profile={cv.profile} />);
    const heading = screen.getByRole("heading", { level: 2 });
    expect(heading).toHaveAttribute("id", "about-contact");
    expect(screen.getByRole("region", { name: heading.textContent ?? "" })).toBeInTheDocument();
  });

  it("emails in the same tab and downloads the PDF", () => {
    render(<ContactCta id="home-contact" profile={cv.profile} />);
    const [email, download] = links();
    expect(email).toHaveAttribute("href", `mailto:${cv.profile.email}`);
    expect(email).not.toHaveAttribute("target");
    expect(download).toHaveAttribute("download");
    expect(download.getAttribute("href")).toMatch(/\.pdf$/);
  });

  it("opens the profiles in a new tab without leaking the opener", () => {
    render(<ContactCta id="home-contact" profile={cv.profile} />);
    for (const [link, href] of [
      [links()[2], cv.profile.github],
      [links()[3], cv.profile.linkedin],
    ] as const) {
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });
});

describe("PageTitle (template copy)", () => {
  it("shows the year without the template's scroll hint", () => {
    render(<PageTitle title="About" year={2026} />);
    expect(screen.getByText("©2026")).toBeInTheDocument();
    expect(screen.queryByText(/scroll to explore/i)).not.toBeInTheDocument();
  });
});
