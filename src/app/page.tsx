// import SakuraHero from "@/components/SakuraHero";
import ProfileHero from "@/components/ProfileHero";
// import Hero from "@/components/Hero";
import FeaturedProjectsList from "@/components/FeaturedProjectsList";
import LabsList from "@/components/LabsList";
import LatestArticles from "@/components/LatestArticles";
import LetsTalk from "@/components/LetsTalk";
import ExperienceList from "@/components/ExperienceList";
import Testimonials from "@/components/Testimonials";
import GithubActivity from "@/components/GithubActivity";
import { geist, geistMono } from "@/lib/fonts";
import { BlueprintOverlay } from "@/components/Blueprint";
import { pageMeta, SITE_DESCRIPTION } from "@/lib/site";

// Read by crawlers and link previews only; the tab keeps the site title
export const metadata = pageMeta({ title: "Will Booth — Senior Product Manager", description: SITE_DESCRIPTION, path: "/" });

export default function Home() {
  return (
    <>
      {/* -mt-20 pulls the paper background up under the layout's top offset */}
      <main className={`theme-paper geist-page ${geist.variable} ${geistMono.variable} min-h-screen -mt-20 pt-24`}>
        {/* Ink-wash cherry blossom hero (the old video Hero is kept in components/Hero.tsx) */}
        {/* <SakuraHero /> */}
        <ProfileHero />
        {/* <Hero /> */}
        <FeaturedProjectsList />
        <LabsList />
        <LatestArticles />
        <ExperienceList />
        <Testimonials />
        <GithubActivity />
        <LetsTalk />
        <BlueprintOverlay />
      </main>
    </>
  );
}
