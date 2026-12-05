# starboardglobal.com

The Starboard Global website: a one-page Astro site hosted on Cloudflare Pages, in the same setup as stbd.ai.

- `src/pages/index.astro`: all page content (hero, services, process, about, contact)
- `src/styles/global.css`: styles
- `functions/api/contact.js`: the contact form, which emails each inquiry through Resend

## Cloudflare Pages settings

- Build command: `npm run build`
- Output directory: `dist`
- Environment variables (same values as the stbd-site project): `RESEND_API_KEY`, `LEAD_TO` (where inquiries go), `LEAD_FROM` (optional sender, defaults to `Starboard Global Website <website@stbd.ai>`)
- Custom domains: `starboardglobal.com`, `www.starboardglobal.com`, `starboard.global`
