# Colorado Cabin Trip 2027 — Architecture & Design

## Product architecture

This is a lightweight React/Vite participant portal with an Express-ready server entry point. The browser experience is the navigation and orientation layer; Notion remains the source of truth for private participant records and planning pages. Exact Notion URLs live in `src/config.js`, so the destinations can be updated in one place without touching UI components.

Server support is enabled for a future secure Notion integration. No Notion token or unconfirmed database ID is shipped to the browser. Until permissions and schemas are inspected, the portal links to the existing Notion pages and does not claim website form submissions are connected.

## Design movement

**Modern Alpine Editorial** — a warm mountain-lodge portal that pairs quiet editorial typography with the confidence of a well-run trip headquarters.

## Core principles

- **Immediate orientation:** every screen makes the current week, next action, and navigation path obvious.
- **Warm restraint:** deep forest, cream paper, charcoal ink, and muted brass create a premium but approachable cabin tone.
- **Quiet confidence:** spacious layouts, low-noise cards, and subtle motion replace dashboard clutter.
- **Mobile-first practicality:** touch targets, stacked cards, drawer navigation, and no horizontal overflow are treated as core product behavior.

## Color philosophy

Forest green grounds the portal in the surrounding landscape. Warm cream makes the page feel like a well-lit lodge notebook. Charcoal provides ink-like contrast for accessibility, while brass is used sparingly for action, deadlines, and focus states.

## Layout paradigm

A persistent trailhead: on wide screens, a dark vertical rail anchors the trip identity and creates a clear boundary between wayfinding and content. The main canvas is an editorial flow from hero to current week to updates. On small screens, the rail folds into a compact top bar and slide-over drawer.

## Signature elements

- A thin custom mountain-and-pines mark used as the portal's north star.
- Brass rule lines and small uppercase overlines that echo trail signage without becoming decorative noise.
- Cream “field note” cards with image strips and generous text hierarchy.

## Interaction philosophy

Navigation should feel like moving between rooms in one organized cabin: predictable, forgiving, and never hidden behind mystery. External Notion links open in a new tab, while local informational pages use the app's own route state. Muted future items remain visible to make progression legible, but are visually and semantically secondary.

## Animation

Use short 180–240ms ease-out transitions for drawer motion, card lift, link underlines, and page entry. Avoid parallax, looping decoration, or motion that competes with the current task. Respect `prefers-reduced-motion`.

## Typography system

Headings use Fraunces, a high-contrast serif with a warm editorial character. Body text uses DM Sans for clear scanning. Overlines are uppercase with tracked spacing. The type scale is intentionally compact on mobile and opens up on desktop.

## Brand essence

A calm command center for friends planning one memorable Colorado cabin trip. **Grounded. Welcoming. Capable.**

## Brand voice

Headlines are direct and warm. CTAs name the next action rather than using generic filler.

- “Get started with these important steps.”
- “The official itinerary will take shape here as plans are confirmed.”

## Wordmark & logo

The logo is a one-line mountain peak with two small pines tucked into the lower right slope. It is rendered as a simple inline SVG so it stays crisp at any size and can be reused as a favicon or app mark.

## Signature brand color

**Trail Brass — `#C79A47`**, a muted gold that reads like late sun on cabin wood and is reserved for active states, deadlines, and primary actions.
