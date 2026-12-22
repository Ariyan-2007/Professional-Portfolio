import { publicPosts } from "../lib/content-db";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  let posts = [];
  try { posts = await publicPosts() || []; } catch {}
  const root = "https://www.ariyan.app";
  return [{url:root,changeFrequency:"monthly",priority:1},{url:root+"/blog",changeFrequency:"weekly",priority:.8},{url:root+"/playlist",changeFrequency:"weekly",priority:.7},...posts.map(p=>({url:root+"/blog/"+p.slug,lastModified:new Date(p.updated_at),changeFrequency:"monthly",priority:.7}))];
}
