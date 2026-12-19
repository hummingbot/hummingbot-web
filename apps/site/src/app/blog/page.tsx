import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { PageIntro, pageContainer } from "@/components/layout/page-intro";
import { FeaturedCard } from "@/components/blog/post-card";
import { CategoryFilter } from "@/components/blog/category-filter";
import { allCategories, getAllPostMeta, getFeaturedPost, toMeta } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Releases, tutorials, strategy deep-dives, governance, and community stories from Hummingbot.",
};

export default function BlogIndexPage() {
  const featured = toMeta(getFeaturedPost());
  const posts = getAllPostMeta();
  const categories = allCategories();

  return (
    <>
      <SiteHeader />
      <main className={`${pageContainer} flex-1 pb-16`}>
        <PageIntro
          title={
            <>
              The Hummingbot <span className="brand-highlight text-primary">Blog</span>
            </>
          }
          lede="Product releases, strategy deep-dives, market-making tutorials, governance updates, and stories from the community."
        />

        <section className="mb-12" aria-label="Featured post">
          <FeaturedCard post={featured} />
        </section>

        <section aria-label="All posts">
          <h2 className="sr-only">All posts</h2>
          <CategoryFilter posts={posts} categories={categories} />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
