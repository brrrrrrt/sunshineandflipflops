import ScrollReveal from '@/components/site/ScrollReveal';
import { SiteNav, SiteFooter } from '@/components/home/SiteChrome';
import Tracking from '@/components/Tracking';
import BlogIndex from '@/components/site/BlogIndex';
import { getPublishedPosts } from '@/lib/data';

export const revalidate = 300;

export const metadata = {
  title: 'The Journal | Sunshine & Flip Flops',
  description:
    'Travel notes, resort reviews, and planning tips from Mary Augustine of Sunshine & Flip Flops.',
};

export default async function BlogPage() {
  const posts = await getPublishedPosts();
  const featured = posts.find((p) => p.featured) ?? posts[0] ?? null;
  const rest = featured ? posts.filter((p) => p.id !== featured.id) : posts;

  return (
    <>
      <div className="sff">
        <SiteNav home={false} />
      </div>
      <ScrollReveal />
      <main className="journal">
        <BlogIndex featured={featured} posts={rest} />
      </main>
      <div className="sff">
        <SiteFooter home={false} />
      </div>
      <Tracking />
    </>
  );
}
