"use client";
import { useState } from "react";
import Link from "next/link";
const date = value => new Date(value).toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric", timeZone:"UTC" });
export default function BlogList({ posts }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const categories = [...new Set(posts.map(p=>p.category).filter(Boolean))].sort();
  const filtered = posts.filter(p => (!category || p.category === category) && [p.title,p.summary,p.category,p.tags].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  if (!posts.length) return <p className="content-empty">No articles published yet. Check back soon.</p>;
  return <>
    <div className="content-filters">
      <label>Search posts<input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by title or tag" /></label>
      <label>Category<select value={category} onChange={e=>setCategory(e.target.value)}><option value="">All categories</option>{categories.map(c=><option key={c}>{c}</option>)}</select></label>
    </div>
    <div className="content-list">{filtered.map(post=><article className="content-card" key={post.id}>
      <div className="content-meta">{post.category && <span>{post.category}</span>}<time dateTime={post.published_at}>{date(post.published_at)}</time></div>
      <h2><Link href={"/blog/"+post.slug}>{post.title}</Link></h2><p>{post.summary}</p>
      {post.tags && <div className="content-tags">{post.tags.split(",").map(t=>t.trim()).filter(Boolean).map((t,i)=><span key={i}>{t}</span>)}</div>}
      <Link className="content-link" href={"/blog/"+post.slug}>Read article →</Link>
    </article>)}</div>
    {!filtered.length && <p className="content-empty">No posts match your search.</p>}
  </>;
}
