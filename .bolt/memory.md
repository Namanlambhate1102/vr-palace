# Project memory

## Product intent & audience

- Single-page marketing website for **Vitthal Rukmani Garden** — a wedding/event venue with garden, mandap, stay accommodations, and reception spaces.
- Audience: prospective clients (couples, families, event planners); primary goal is enquiries via an enquiry form.

## Brand personality & voice

- Editorial, elegant, hospitality-focused; warm and trustworthy rather than flashy.
- Client later asked for a more creative, artistic, aesthetic direction — art-directed editorial style layered on the same brand identity.
- Copy is brand-style and venue-oriented; no invented property facts.

## Visual design & UX direction

- Brand palette from the client's reference PDF: **burgundy, taupe, ivory, charcoal**.
- Art-directed editorial treatment: asymmetrical compositions, oversized typography, layered/offset image frames, botanical linework, decorative motifs, section numbering, editorial labels, textured grain.
- Subtle motion/micro-animations; scroll-aware active navigation; responsive desktop + mobile nav.
- Single-page flow: hero → venue → stay → gallery → event showcase → enquiry form with success confirmation state.
- Stack: Vite + React, JSX, Tailwind, lucide-react icons, `@/` path alias.

## Decisions, constraints & rationale

- Built as a single-page destination site from a blank starter.
- Used brand's own copy; avoided inventing property details.
- Creative direction push (2025): layered art direction and botanical decorations added while keeping the burgundy/taupe/ivory identity intact — distinguishes the site from generic venue templates.
- Stock imagery is a placeholder — real property photos should replace it before launch.
- Build, type checks, and lint pass; decorative styling and navigation verified after redesign.

## Open questions & assumptions

- Which PDF colors map to which roles (primary vs. accent) beyond inferred usage.
- Whether client will supply real property photography and final copy.
- Enquiry form delivery mechanism unconfirmed — currently a client-side success state only.
- How far the artistic direction can go (e.g., heavier illustration) without clashing with client brand rules.