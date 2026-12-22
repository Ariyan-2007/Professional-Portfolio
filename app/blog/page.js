import ContentPage, { ContentHeading } from "../../components/ContentPage";
import BlogList from "../../components/BlogList";
import { publicPosts } from "../../lib/content-db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Blog", description: "Personal notes, thoughts and perspectives from Ariyan Jahangir.", alternates:{canonical:"/blog"}, openGraph:{title:"Blog | Ariyan Jahangir",url:"/blog",description:"Personal notes, thoughts and perspectives."} };
export default async function Blog() {
  let posts;
  try { posts = await publicPosts(); } catch { posts = null; }
  return <ContentPage><ContentHeading eyebrow="PERSONAL LOGBOOK" title="Thoughts & perspectives">My writing on engineering, technology, life and everything in between.</ContentHeading>{posts ? <BlogList posts={posts}/> : <p className="content-empty">The blog will be available soon.</p>}</ContentPage>;
}
