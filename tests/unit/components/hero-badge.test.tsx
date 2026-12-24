import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HeroBadge } from "@/components/hero-badge";

// The badge is a NavLink (page slide); it reads the current route.
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: vi.fn() }),
}));

const props = { name: "Nguyen The Vu", title: "Software Engineer", avatar: "/avatar.png" };

describe("HeroBadge (staff badge on a lanyard, home hero)", () => {
  it("is one link to the About page, named for where it goes", () => {
    render(<HeroBadge {...props} />);
    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "/about");
    expect(link).toHaveAccessibleName("About Nguyen The Vu");
  });

  it("prints the name and the title on the card", () => {
    render(<HeroBadge {...props} />);
    expect(screen.getByRole("link")).toHaveTextContent("Nguyen The Vu");
    expect(screen.getByRole("link")).toHaveTextContent("Software Engineer");
  });

  it("shows the photo as decoration: the link already names the person", () => {
    const { container } = render(<HeroBadge {...props} />);
    expect(container.querySelector("img")).toHaveAttribute("alt", "");
  });

  it("still makes a badge without a photo", () => {
    const { container } = render(<HeroBadge {...props} avatar={undefined} />);
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByRole("link")).toHaveTextContent("Software Engineer");
  });

  it("hides the strap and the clip from assistive tech", () => {
    const { container } = render(<HeroBadge {...props} />);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});
