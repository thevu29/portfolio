import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SiteNav, type SiteNavProps } from "@/components/site-nav";
import { NAV_ITEMS } from "@/lib/nav";

let pathname = "/";
vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useRouter: () => ({ push: vi.fn() }),
}));

// The page's smooth scroll (Lenis): the menu holds it still while open.
const lenis = { stop: vi.fn(), start: vi.fn() };
vi.mock("lenis/react", () => ({ useLenis: () => lenis }));

// jsdom cannot navigate: keep the link's own handlers, drop the page load.
vi.mock("next/link", () => ({
  default: ({ href, onClick, ...props }: ComponentProps<"a">) => (
    <a
      href={href}
      onClick={(e) => {
        onClick?.(e);
        e.preventDefault();
      }}
      {...props}
    />
  ),
}));

const props: SiteNavProps = {
  name: "Nguyen The Vu",
  email: "vu@example.com",
  location: "Ho Chi Minh City",
  links: [
    { label: "GitHub", href: "https://github.com/example" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/example" },
  ],
  cvPdf: { href: "/CV_NguyenTheVu.pdf", filename: "CV_NguyenTheVu.pdf" },
};

const menuButton = () => screen.getByRole("button", { name: "Open menu" });
const openMenu = async () => {
  await userEvent.click(menuButton());
  return screen.findByRole("dialog", { name: "Menu" });
};

beforeEach(() => {
  pathname = "/";
  lenis.stop.mockClear();
  lenis.start.mockClear();
});

describe("SiteNav header", () => {
  it("carries the name and the menu button only: the pages live in the menu", () => {
    render(<SiteNav {...props} />);
    const header = screen.getByRole("banner");
    expect(within(header).queryByRole("navigation")).not.toBeInTheDocument();
    expect(within(header).getAllByRole("link")).toHaveLength(1);
    expect(within(header).getByRole("button", { name: "Open menu" })).toBeInTheDocument();
  });

  it("links the name to the home page", () => {
    render(<SiteNav {...props} />);
    expect(screen.getByRole("link", { name: "Nguyen The Vu" })).toHaveAttribute("href", "/");
  });
});

describe("SiteNav menu", () => {
  it("starts closed", () => {
    render(<SiteNav {...props} />);
    expect(menuButton()).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("opens with every page, the contact details and the CV download", async () => {
    render(<SiteNav {...props} />);
    const menu = within(await openMenu());

    const pages = within(menu.getByRole("navigation", { name: "Menu" })).getAllByRole("link");
    expect(pages.map((a) => a.getAttribute("href"))).toEqual(NAV_ITEMS.map((item) => item.href));

    expect(menu.getByRole("link", { name: "vu@example.com" })).toHaveAttribute(
      "href",
      "mailto:vu@example.com",
    );
    expect(menu.getByText("Ho Chi Minh City")).toBeInTheDocument();
    for (const { label, href } of props.links) {
      const link = menu.getByRole("link", { name: label });
      expect(link).toHaveAttribute("href", href);
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    expect(menu.getByRole("link", { name: "Download CV" })).toHaveAttribute(
      "download",
      "CV_NguyenTheVu.pdf",
    );
  });

  it("marks the current page inside the menu too", async () => {
    pathname = "/cv";
    render(<SiteNav {...props} />);
    const pages = within((await openMenu()) as HTMLElement).getByRole("navigation", {
      name: "Menu",
    });
    expect(within(pages).getByRole("link", { name: "CV" })).toHaveAttribute("aria-current", "page");
  });

  it("closes on Escape and gives focus back to the menu button", async () => {
    render(<SiteNav {...props} />);
    await openMenu();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(menuButton()).toHaveFocus());
  });

  it("closes from its own close button", async () => {
    render(<SiteNav {...props} />);
    const menu = within(await openMenu());
    await userEvent.click(menu.getByRole("button", { name: "Close menu" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("closes when one of its page links is followed", async () => {
    render(<SiteNav {...props} />);
    const menu = within(await openMenu());
    await userEvent.click(
      within(menu.getByRole("navigation", { name: "Menu" })).getByRole("link", {
        name: "Projects",
      }),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("keeps Lenis from scrolling the page behind it", async () => {
    render(<SiteNav {...props} />);
    expect(await openMenu()).toHaveAttribute("data-lenis-prevent");
  });
});

describe("SiteNav header on scroll", () => {
  const header = () => screen.getByRole("banner");
  const scrollTo = (y: number) =>
    act(() => {
      Object.defineProperty(window, "scrollY", { value: y, configurable: true });
      window.dispatchEvent(new Event("scroll"));
    });

  beforeEach(() => {
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
  });

  it("is shown and bare at the top of the page", () => {
    render(<SiteNav {...props} />);
    expect(header()).not.toHaveAttribute("data-hidden");
    expect(header()).not.toHaveAttribute("data-floating");
  });

  it("has its ground from the start when the page loads already scrolled (reload, anchor link)", () => {
    Object.defineProperty(window, "scrollY", { value: 1500, configurable: true });
    render(<SiteNav {...props} />);
    expect(header()).toHaveAttribute("data-floating");
    expect(header()).not.toHaveAttribute("data-hidden");
  });

  it("hides while the page scrolls down", () => {
    render(<SiteNav {...props} />);
    scrollTo(400);
    expect(header()).toHaveAttribute("data-hidden");
  });

  it("comes back, on its own ground, as soon as the page scrolls up", () => {
    render(<SiteNav {...props} />);
    scrollTo(400);
    scrollTo(380);
    expect(header()).not.toHaveAttribute("data-hidden");
    expect(header()).toHaveAttribute("data-floating");
  });

  it("stays while the page is still within the bar's own height", () => {
    render(<SiteNav {...props} />);
    scrollTo(40);
    expect(header()).not.toHaveAttribute("data-hidden");
  });

  it("is bare again back at the top", () => {
    render(<SiteNav {...props} />);
    scrollTo(400);
    scrollTo(0);
    expect(header()).not.toHaveAttribute("data-hidden");
    expect(header()).not.toHaveAttribute("data-floating");
  });

  it("hides on the way down even while one of its links has focus (after a click on it)", () => {
    render(<SiteNav {...props} />);
    act(() => screen.getByRole("link", { name: "Nguyen The Vu" }).focus());
    scrollTo(400);
    expect(header()).toHaveAttribute("data-hidden");
  });

  it("comes back when focus moves into it", () => {
    render(<SiteNav {...props} />);
    scrollTo(400);
    act(() => screen.getByRole("link", { name: "Nguyen The Vu" }).focus());
    expect(header()).not.toHaveAttribute("data-hidden");
  });

  it("stops listening when it unmounts", () => {
    const { unmount } = render(<SiteNav {...props} />);
    unmount();
    expect(() => window.dispatchEvent(new Event("scroll"))).not.toThrow();
  });
});

describe("SiteNav menu and the page's smooth scroll", () => {
  it("leaves the scroll alone while the menu is closed", () => {
    render(<SiteNav {...props} />);
    expect(lenis.stop).not.toHaveBeenCalled();
  });

  it("holds the page still while the menu is open, and lets it go on close", async () => {
    render(<SiteNav {...props} />);
    await openMenu();
    expect(lenis.stop).toHaveBeenCalledTimes(1);
    expect(lenis.start).not.toHaveBeenCalled();

    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(lenis.start).toHaveBeenCalledTimes(1));
  });

  it("lets the page go if it unmounts with the menu open", async () => {
    const { unmount } = render(<SiteNav {...props} />);
    await openMenu();
    unmount();
    expect(lenis.start).toHaveBeenCalledTimes(1);
  });
});
