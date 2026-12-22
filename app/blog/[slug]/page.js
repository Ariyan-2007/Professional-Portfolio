import { cache } from "react";
import { notFound } from "next/navigation";
import ContentPage from "../../../components/ContentPage";
import Markdown from "../../../components/Markdown";
import { publicPost } from "../../../lib/content-db";
export const dynamic = "force-dynamic";
const getPost = cache(publicPost);
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Article not found", robots:{index:false,follow:false} };
  return { title:post.title, description:post.summary, alternates:{canonical:"/blog/"+post.slug}, openGraph:{type:"article",title:post.title, description:post.summary,url:"/blog/"+post.slug,publishedTime:post.published_at,modifiedTime:post.updated_at},twitter:{title:post.title,description:post.summary} };
}
export default async function Article({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();
  const minutes = Math.max(1, Math.ceil(post.body.trim().split(/\s+/).length/220));
  return <ContentPage><a className="content-link" href="/blog">← All articles</a><article className="article-page">
    <header className="content-heading"><div className="content-meta">{post.category && <span>{post.category}</span>}<time dateTime={post.published_at}>{new Date(post.published_at).toLocaleDateString("en-GB",{year:"numeric",month:"long",day:"numeric",timeZone:"UTC"})}</time><span>{minutes} min read</span></div><h1>{post.title}</h1><p>{post.summary}</p></header>
    <Markdown text={post.body}/>
    {post.tags && <div className="content-tags">{post.tags.split(",").map(t=>t.trim()).filter(Boolean).map((t,i)=><span key={i}>{t}</span>)}</div>}
  </article></ContentPage>;
}
