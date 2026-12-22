"use client";

import { useEffect, useRef, useState } from "react";
import VisitCounter from "./VisitCounter";

const LINKS = [
  { href: "#experience", label: "Experience" },
  { href: "#skills", label: "Skills" },
  { href: "#education", label: "Education" },
  { href: "#projects", label: "Projects" },
  { href: "#publications", label: "Publications" },
  { href: "#contact", label: "Contact" },
];

export default function Nav({ secondary = false }) {
  const links = secondary ? [{ href: "/", label: "Portfolio" }, { href: "/blog", label: "Blog" }, { href: "/playlist", label: "Playlist" }, { href: "/#contact", label: "Contact" }] : [...LINKS.slice(0,-1), { href: "/blog", label: "Blog" }, { href: "/playlist", label: "Playlist" }, LINKS[LINKS.length - 1]];
  const contactHref = secondary ? "/#contact" : "#contact";
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 1281px)");
    const closeOnDesktop = (e) => { if (e.matches) setMenuOpen(false); };
    document.addEventListener("keydown", onKeyDown);
    if (desktop.addEventListener) desktop.addEventListener("change", closeOnDesktop);
    else desktop.addListener(closeOnDesktop);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (desktop.removeEventListener) desktop.removeEventListener("change", closeOnDesktop);
      else desktop.removeListener(closeOnDesktop);
    };
  }, [menuOpen]);

  return (
    <header className="nav">
      <nav aria-label="Main navigation">
      <div className="container nav__row">
        <a href={secondary ? "/" : "#top"} className="nav__mark">
          <span className="nav__mark-code" aria-hidden="true">AJ</span>
          <span className="nav__mark-name">Ariyan Jahangir</span>
        </a>

        <ul className="nav__links">
          {links.filter((l) => l.href !== contactHref).map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
        </ul>

        <div className="nav__utility">
          <VisitCounter />
          <a href={contactHref} className="nav__cta">Get in touch</a>
        </div>

        <button
          ref={menuButton}
          type="button"
          className="nav__burger"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="nav-panel"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      <div
        id="nav-panel"
        hidden={!menuOpen}
        className={`nav__panel${menuOpen ? " nav__panel--open" : ""}`}
      >
        <div className="nav__panel-links">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={
                link.href === contactHref
                  ? "nav__panel-link nav__panel-link--cta"
                  : "nav__panel-link"
              }
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </a>
          ))}
        </div>
        <div className="nav__panel-footer">
          <VisitCounter compact />
        </div>
      </div>
      </nav>
    </header>
  );
}