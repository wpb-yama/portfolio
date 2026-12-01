import { geist, geistMono } from "@/lib/fonts";
import { ArticlesByYear } from "@/components/ArticleList";
import { BlueprintOverlay } from "@/components/Blueprint";

export default function ArticlesPage() {
  return (
    <>
      {/* -mt-20 pulls the paper background up under the layout's top offset */}
      <main className={`theme-paper geist-page ${geist.variable} ${geistMono.variable} min-h-screen -mt-20 pt-6`}>
        <div className="max-w-[1100px] mx-auto px-6 py-12 md:pt-20 pb-20">
          <h1 className="gp-h2">Writing</h1>
          <p className="gp-sub">Thoughts on product, technology, and building things.</p>
          <ArticlesByYear />
        </div>
        <BlueprintOverlay drawing="Writing" />
      </main>
    </>
  );
}
