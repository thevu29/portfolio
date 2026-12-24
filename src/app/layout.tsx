import type { Metadata } from "next";
import { Archivo, Geist } from "next/font/google";
import { cv, CV_PDF_FILENAME, CV_PDF_PATH } from "@/content/cv";
import { SITE_DESCRIPTION as description } from "@/content/pages";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { ScrollReveal } from "@/components/reveal";
import { SmoothScroll } from "@/components/smooth-scroll";
import { metadataBaseUrl, siteUrl } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
// Display face. The width axis gives the wide black caps of names and page titles.
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });

const { profile } = cv;

export const metadata: Metadata = {
  metadataBase: new URL(metadataBaseUrl),
  title: { default: `${profile.name} — ${profile.title}`, template: `%s — ${profile.name}` },
  description,
  authors: [{ name: profile.name, url: siteUrl }],
  openGraph: {
    type: "website",
    title: `${profile.name} — ${profile.title}`,
    description,
    siteName: profile.name,
  },
  twitter: { card: "summary_large_image" },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: profile.title,
  email: `mailto:${profile.email}`,
  url: siteUrl,
  sameAs: [profile.linkedin, profile.github],
  address: { "@type": "PostalAddress", addressLocality: profile.location },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${geistSans.variable} ${archivo.variable} antialiased`}
    >
      <body className="flex min-h-dvh flex-col font-sans">
        <a
          href="#content"
          className="bg-foreground text-background sr-only z-[60] px-3 py-2 text-sm focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <SmoothScroll>
          <SiteNav
            name={profile.name}
            email={profile.email}
            location={profile.location}
            links={[
              { label: "GitHub", href: profile.github },
              { label: "LinkedIn", href: profile.linkedin },
            ]}
            cvPdf={{ href: CV_PDF_PATH, filename: CV_PDF_FILENAME }}
          />
          <ScrollReveal />
          <div id="content" tabIndex={-1} className="flex flex-1 flex-col outline-none">
            {children}
          </div>
        </SmoothScroll>
        <SiteFooter />
        <script
          type="application/ld+json"
          // Escape "<" so no value can close the script tag.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}
