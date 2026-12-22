"use client";

import { useState } from "react";
import Link from "next/link";

function FlightLogIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="4.5" y="3.5" width="23" height="25" rx="3" />
      <path d="M9 3.5v25M12.5 22h10M12.5 25h7" />
      {/* Aircraft silhouette on a pilot's logbook. */}
      <path d="M18 6.5v4l7 4v2l-7-2v3l2 1.5V20l-4-1-4 1v-1.5l2-1.5v-3l-3 1v-2l3-2.5v-4a2 2 0 0 1 4 0Z" />
    </svg>
  );
}

function InFlightMusicIcon() {
  return (
    <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {/* Rounded cabin window / in-flight entertainment display. */}
      <rect x="4" y="3.5" width="24" height="25" rx="7" />
      <path d="M9 16v-1a7 7 0 0 1 14 0v1" />
      <rect x="8.5" y="15" width="4" height="6" rx="1.3" />
      <rect x="19.5" y="15" width="4" height="6" rx="1.3" />
      <path d="M14 24h4M16 10v5l3-1.5" />
      <circle cx="14.8" cy="15.3" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Shortcut({ href, label, children }) {
  const [dismissed, setDismissed] = useState(false);
  return (
    <Link
      href={href}
      className="pass__shortcut"
      aria-label={label}
      onMouseEnter={() => setDismissed(false)}
      onFocus={() => setDismissed(false)}
      onKeyDown={event => {
        if (event.key === "Escape") setDismissed(true);
      }}
    >
      {children}
      <span className="pass__shortcut-tooltip" aria-hidden="true" data-dismissed={dismissed ? "true" : undefined}>{label}</span>
    </Link>
  );
}

export default function BioShortcuts() {
  return (
    <div className="pass__shortcuts" role="group" aria-label="Personal pages">
      <Shortcut href="/blog" label="Blog"><FlightLogIcon /></Shortcut>
      <Shortcut href="/playlist" label="Playlist"><InFlightMusicIcon /></Shortcut>
    </div>
  );
}
