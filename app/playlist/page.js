import ContentPage, { ContentHeading } from "../../components/ContentPage";
import PlaylistList from "../../components/PlaylistList";
import { publicPlaylists } from "../../lib/content-db";
export const dynamic = "force-dynamic";
export const metadata = {title:"Playlist",description:"Ariyan Jahangir's personal music collection.",alternates:{canonical:"/playlist"},openGraph:{title:"Playlist | Ariyan Jahangir",url:"/playlist",description:"My personal music collection."}};
export default async function Playlist() {
  let items;
  try { items = await publicPlaylists(); } catch { items = null; }
  return <ContentPage><ContentHeading eyebrow="OFF DUTY" title="My soundtrack">A collection of music for coding, unwinding and everything in between.</ContentHeading>{items ? <PlaylistList items={items}/> : <p className="content-empty">The playlist collection will be available soon.</p>}</ContentPage>;
}
