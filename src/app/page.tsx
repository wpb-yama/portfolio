// import Hero from "@/components/Hero";
import FeaturedProjectsList from "@/components/FeaturedProjectsList";
import LabsList from "@/components/LabsList";
import LatestArticles from "@/components/LatestArticles";
import HomeCarousel from "@/components/HomeCarousel";
import Sidebar from "@/components/Sidebar";

export default function Home() {
  return (
    <>
      <Sidebar />
      {/* -mt-20 pulls the paper background up under the layout's top offset */}
      <main className="theme-paper min-h-screen -mt-20 pt-14 md:pl-[303px]">
        {/* Hero banner hidden for now */}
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
      </main>
    </>
  );
}
