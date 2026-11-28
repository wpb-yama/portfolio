// import SakuraHero from "@/components/SakuraHero";
import ProfileHero from "@/components/ProfileHero";
// import Hero from "@/components/Hero";
import FeaturedProjectsList from "@/components/FeaturedProjectsList";
import LabsList from "@/components/LabsList";
import LatestArticles from "@/components/LatestArticles";
import LetsTalk from "@/components/LetsTalk";
import HomeCarousel from "@/components/HomeCarousel";

export default function Home() {
  return (
    <>
      {/* -mt-20 pulls the paper background up under the layout's top offset */}
      <main className="theme-paper min-h-screen -mt-20 pt-24">
        {/* Ink-wash cherry blossom hero (the old video Hero is kept in components/Hero.tsx) */}
        {/* <SakuraHero /> */}
        <ProfileHero />
        {/* <Hero /> */}
        {/* Desktop: stacked sections */}
        <div className="hidden md:block">
          <FeaturedProjectsList />
          <LabsList />
          <LatestArticles />
        </div>
        {/* Mobile: lists, then the articles carousel */}
        <div className="md:hidden">
          <FeaturedProjectsList />
          <LabsList />
          <HomeCarousel />
        </div>
        <LetsTalk />
      </main>
    </>
  );
}
