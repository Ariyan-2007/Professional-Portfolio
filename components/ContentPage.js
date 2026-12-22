import Nav from "./Nav";

export default function ContentPage({ children }) {
  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <Nav secondary />
    <main id="main-content" className="container writing-page" tabIndex={-1}>{children}</main>
    <footer className="content-footer container"><a href="/">Ariyan Jahangir</a><a href="/blog">Blog</a><a href="/playlist">Playlist</a></footer>
  </>;
}

export function ContentHeading({ eyebrow, title, children }) {
  return <header className="content-heading"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{children}</p></header>;
}
