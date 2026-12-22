# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary users are recruiters, hiring managers, and collaborators who want to evaluate Ariyan Jahangir's engineering background, work history, technical strengths, and availability for roles or partnerships.

Secondary audiences include peers and technical readers who may review the portfolio for evidence of travel-technology systems, backend/API integration work, and applied machine-learning research.

## Product Purpose

This portfolio exists to present Ariyan Jahangir as a software engineer, communicate key professional evidence, and make it easy for interested parties to review capabilities and initiate contact.

Success means that visitors can quickly understand the person's background, assess fit for technical opportunities, and reach the right contact path with minimal friction.

## Positioning

This is a single-author professional portfolio with a strong engineering and travel-technology emphasis. Its differentiating mechanism is a fast, prerendered, SEO-ready web presence that couples a branded aviation-inspired identity with content managed through JSON data files rather than hand-editing components.

## Operating Context

The site is a Next.js portfolio with a prerendered homepage, a server-side visit counter and responsive image optimization. Public content is maintained by editing JSON under `/data`; local preview is handled by `npm run dev`, and production uses `npm run build` followed by `npm start` or a compatible Next.js host.

The canonical domain is `https://www.ariyan.app`; LinkedIn/GitHub URLs should be verified against real profiles.

## Capabilities and Constraints

- Single-page portfolio experience with sections for experience, skills, education, publications, and contact
- Prerendered homepage and server-side support for images and the optional visit counter
- Content-driven updates through JSON files instead of component edits
- Self-hosted fonts and no client-side data fetching for the main content experience
- Resume download is wired to `public/Ariyan_Jahangir_Resume.pdf`
- Public-facing contact information is intentionally limited to what the repository has already approved for publication
- The current implementation includes an aviation-inspired "boarding pass / departure board" identity, but any later redesign must preserve the factual product truth and personal-portfolio purpose
- Open decision: whether to preserve that established visual identity or replace it in a later workstream

## Brand Commitments

- Existing product name: Ariyan Jahangir
- Existing professional voice: practical, technical, concise, and credible
- The portfolio's established identity is a personal website with an aviation-themed presentation language that aligns to the travel-technology work and the site's departure-board motif
- The public site should not publish third-party personal contact details without consent

## Evidence on Hand

- `README.md` documents the site as a single-page Next.js portfolio, fully static, SEO-ready, and content-managed through `/data`
- `data/profile.json` contains the name, title, summary, location, email, phone, resume path, and social links
- `app/layout.js` defines the site metadata, SEO description, canonical URL placeholder, and rich-data conventions
- `public/Ariyan_Jahangir_Resume.pdf` is the currently wired resume asset
- Repository evidence shows an incumbent visual system already present in the interface, but this record intentionally captures product truth rather than inventing a visual world

## Product Principles

- Make the person's engineering identity easy to evaluate at a glance
- Keep content updates low-friction and data-driven
- Optimize for speed, straightforward Next.js hosting, and clean SEO fundamentals
- Preserve trust, privacy, and accessibility expectations in the public experience

## Accessibility & Inclusion

The current implementation already signals a commitment to accessible basics: visible focus states, respect for `prefers-reduced-motion`, and semantic heading structure.

The public portfolio should continue to treat personal-contact privacy carefully and avoid exposing third-party personal data without consent.
