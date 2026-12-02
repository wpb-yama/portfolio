import { geist, geistMono } from "@/lib/fonts";
import { ArticlesByYear } from "@/components/ArticleList";
import { BlueprintOverlay } from "@/components/Blueprint";
import FrameLines, { FrameRule } from "@/components/FrameLines";

export default function ArticlesPage() {
  return (
    <>
      {/* -mt-20 pulls the paper background up under the layout's top offset */}
      <main className={`theme-paper geist-page ${geist.variable} ${geistMono.variable} min-h-screen -mt-20 pt-6`}>
        {/* dashed guide lines framing the section, as on the homepage */}
        <section className="gp-framed mt-12 md:mt-20 mb-20 py-7">
          <FrameLines bottom />
          <div className="max-w-[864px] mx-auto px-6">
            <h1 className="gp-h2">Writing</h1>
            <p className="gp-sub">Thoughts on product, technology, and building things.</p>
            <FrameRule tight />
            <ArticlesByYear />
          </div>
        </section>
        <BlueprintOverlay drawing="Writing" />
      </main>
    </>
  );
}
