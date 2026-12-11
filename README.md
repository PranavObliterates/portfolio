# Pranav Shinde — Cybersecurity Portfolio

A zero-dependency, multi-page static portfolio hosted on Cloudflare Workers Static Assets. No SPA router, database or React build required.

## Routes and maintenance

| URL | Edit this file |
| --- | --- |
| / | index.html |
| /about | about.html |
| /experience | experience.html |
| /projects | projects.html |
| /skills | skills.html |
| /credentials | credentials.html |
| /contact | contact.html |
| /404 | 404.html |

- Update experience, projects, skills or credentials in the corresponding HTML file. Update homepage statistics in index.html when needed.
- All pages use assets/site.css and assets/site.js. The homepage also loads assets/legacy-links.js to preserve old hash bookmarks.
- For common navigation or footer changes, edit the marked shared blocks in index.html, then run `node scripts/sync-layout.mjs` from the repository root and commit the resulting pages. No package installation needed.
- Add new pages using the same layout; include new routes in navigation, sitemap.xml and the sync script's generated navigation. New flat HTML pages are automatically discoverable by Cloudflare's static routing.
- Contact form uses a public Web3Forms access key in contact.html (not a private API secret). Replace it there if needed. Visitors see provider-neutral messages, and direct email is available as a fallback. Never put private service credentials in frontend assets.

## Deployment

Existing repository-root static asset layout is preserved so the current deployment can continue to serve index.html and the new pages. Cloudflare Workers Static Assets must publish the repository root (or copy these files into its configured asset directory), with html_handling set to auto-trailing-slash (default) or drop-trailing-slash. Disable SPA fallback; use not_found_handling = 404-page for the custom error page. Hosting settings are external to this repository; verify them in the Cloudflare dashboard. If publishing root, exclude scripts/ and repository metadata from uploaded assets using .assetsignore.

After each deployment, test /, /about, /experience, /projects, /skills, /credentials, /contact, an unknown route, refresh/deep links, mobile navigation, and a single contact submission plus inbox receipt.

For local preview use a static server with clean URL support (e.g. Wrangler dev with a suitable static assets configuration); opening individual files directly will not resolve absolute routes.

## V4 visual system

Editorial research portfolio, inspired by the Canva design brief: https://canva.link/x8usa2jwwsdmgzo . Warm paper and dark forest themes, serif headings, numbered work entries and an original conceptual ChronoSync workflow. Native HTML/CSS/JS, no new dependencies. Change design tokens in assets/site.css. Keep assets/theme.js before CSS and preserve the themeToggle button in the shared header; it follows the operating system until explicitly switched and persists preference in localStorage. The #chronosync, #kql and #pysecure links are optional in-page anchors within /projects, not hash-based page routing. Contact form and provider configuration are unchanged.
