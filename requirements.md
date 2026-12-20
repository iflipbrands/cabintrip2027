# Colorado Cabin Trip 2027 — Requirements

## Experience

- Build a production-ready, responsive participant portal for the Colorado Cabin Trip 2027 in Breckenridge.
- Use a sophisticated mountain-lodge aesthetic: deep forest green, warm cream, charcoal, restrained gold, serif headings, sans-serif body text, realistic text-free cabin/mountain imagery, and a custom mountain-line mark.
- Desktop uses a left navigation rail; mobile uses a compact header and drawer with touch-friendly links.
- No horizontal scrolling; support approximately 375px, 390px, 430px, tablet, and desktop widths.

## Homepage

- Hero title: `Cabin Trip HQ`.
- Main tagline: `One Trip. One Easy Place to Stay in the Loop.`
- Current section: Week One with Registration, Coordinator Sign-Ups, and Cooking Sign-Ups cards.
- Coordinator deadline: December 27, 2026.
- Include announcements entry point and See All Weeks entry point.

## Navigation and content

- Community: Group Directory, Announcements.
- Week One: Register for the Cabin, Coordinator Sign-Ups, Cooking Sign-Ups.
- Week Two: Upcoming tasks, Coming Soon.
- Trip Information: Trip Itinerary, Coming Soon.
- See All Weeks preserves Week One and exposes upcoming weeks.
- Itinerary placeholder must not invent dates, activities, lodging, or schedules.

## Notion

Keep the exact supplied Notion URLs in one central configuration file. Notion is the source of truth. Do not create duplicate databases or invent database/data-source IDs. Do not expose private registration fields in the public UI or API.

The five coordinator roles and six cooking meal slots remain documented in the Notion workflow; this portal should link to those pages until permissions and schemas are confirmed.

## Security and delivery

- Never ship a Notion API token to browser code or a public repository.
- Provide `.env.example` variable names only.
- Provide a README with upload/deploy instructions and an explicit checklist of verified and unverified integrations.
- Do not claim website form submissions are connected until actual permissions, schemas, and test records are confirmed.
