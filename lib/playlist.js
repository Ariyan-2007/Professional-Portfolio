// Allow only known music providers and generate embeds from validated IDs.
export function playlistLink(value) {
  let url;
  try { url = new URL(value); } catch { return null; }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  const parts = url.pathname.split("/").filter(Boolean);
  if (url.hostname === "open.spotify.com") {
    const [type, id] = parts;
    if (!["playlist", "album", "track"].includes(type) || !/^[A-Za-z0-9]{22}$/.test(id || "") || parts.length !== 2) return null;
    return { provider: "Spotify", url: `https://open.spotify.com/${type}/${id}`, embed: `https://open.spotify.com/embed/${type}/${id}` };
  }
  if (["www.youtube.com", "youtube.com", "music.youtube.com", "youtu.be"].includes(url.hostname)) {
    const list = url.searchParams.get("list");
    const video = url.hostname === "youtu.be" ? parts[0] : url.searchParams.get("v");
    if (list && /^[A-Za-z0-9_-]{10,100}$/.test(list)) return { provider: url.hostname === "music.youtube.com" ? "YouTube Music" : "YouTube", url: `https://${url.hostname === "music.youtube.com" ? "music.youtube.com" : "www.youtube.com"}/playlist?list=${list}`, embed: `https://www.youtube-nocookie.com/embed/videoseries?list=${list}` };
    if (video && /^[A-Za-z0-9_-]{11}$/.test(video)) return { provider: "YouTube", url: `https://www.youtube.com/watch?v=${video}`, embed: `https://www.youtube-nocookie.com/embed/${video}` };
  }
  if (url.hostname === "music.apple.com" && /^\/[a-z]{2}\/(playlist|album|song)\/[a-zA-Z0-9%._~!$&'()+,;=:@-]+\/[a-zA-Z0-9._-]+\/?$/.test(url.pathname)) {
    const track = url.searchParams.get("i");
    const suffix = url.pathname + (track && /^\d+$/.test(track) ? `?i=${track}` : "");
    return { provider: "Apple Music", url: `https://music.apple.com${suffix}`, embed: `https://embed.music.apple.com${suffix}` };
  }
  return null;
}
