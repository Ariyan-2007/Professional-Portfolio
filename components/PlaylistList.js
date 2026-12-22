"use client";
import { useState } from "react";
import { playlistLink } from "../lib/playlist";

function PlaylistCard({ item }) {
  const [open, setOpen] = useState(false);
  const link = playlistLink(item.url);
  if (!link) return null;
  return <article className="content-card playlist-card">
    <div className="content-meta"><span>{link.provider}</span>{item.mood && <span>{item.mood}</span>}</div>
    <h2>{item.title}</h2>{item.description && <p>{item.description}</p>}
    <div className="content-actions"><a className="content-button" href={link.url} target="_blank" rel="noopener noreferrer">Open in {link.provider} ↗</a><button className="content-button secondary" type="button" onClick={()=>setOpen(!open)} aria-expanded={open}>{open ? "Hide player" : "Load player"}</button></div>
    {open && <iframe className="playlist-player" src={link.embed} title={item.title+" music player"} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />}
  </article>;
}
export default function PlaylistList({ items }) {
  if (!items.length) return <p className="content-empty">No playlists published yet. Check back soon.</p>;
  return <div className="content-list playlist-grid">{items.map(item=><PlaylistCard key={item.id} item={item}/>)}</div>;
}
