import type { Metadata } from "next";
import { GITHUB_USER } from "@/lib/github";

// One place for the facts search engines and AI agents read about the site and its owner:
// the root layout's metadata and JSON-LD, robots.txt, sitemap.xml and llms.txt all use these.

export const SITE_URL = "https://www.willbooth.dev";
export const SITE_NAME = "Will Booth";
export const SITE_DESCRIPTION =
  "Will Booth is a Senior Product Manager in Manchester, UK, building AI-led products in iGaming: casino and sportsbook platforms, personalised player journeys and agentic tools.";
export const OG_IMAGE = "/images/hero-light.jpg";

export const PERSON = {
  name: "Will Booth",
  jobTitle: "Senior Product Manager",
  employer: "WA Technology",
  city: "Manchester",
  country: "GB",
  email: "wpb665@gmail.com",
  image: "/images/about_carousel/will2.jpg",
  linkedin: "https://www.linkedin.com/in/wboothuk",
  github: `https://github.com/${GITHUB_USER}`,
};

export const abs = (path: string) => new URL(path, SITE_URL).toString();

/**
 * Metadata that is read by crawlers and link previews but never shown on the page: description,
 * canonical URL, Open Graph and Twitter card. It leaves `title` alone, so browser tabs keep the
 * title the page already has; `title` here is only used for the share card.
 */
export function pageMeta({
  title,
  description,
  path,
  image = OG_IMAGE,
  type = "website",
  publishedTime,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
}): Metadata {
  return {
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: "en_GB",
      type,
      images: [image],
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}
