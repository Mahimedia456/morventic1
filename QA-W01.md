# W01 acceptance test checklist

## Static checks performed in the packaging environment
- [x] Both uploaded ZIPs inspected for layout inspiration; no competitor source files copied.
- [x] Original MR logo exported to SVG, PNG transparent, PDF and favicon.
- [x] React JSX and i18n JavaScript parse with TypeScript JSX parser.
- [x] Node API passes `node --check`.
- [x] All eight site pages have DE, EN and Traditional Chinese copy in the source.
- [x] All nine hardware categories included; manufacturer/condition fields present for product listings.
- [x] Hosting-sensitive credentials omitted from ZIP; `.env.example` contains blank password and secret.

## Requires QA on a machine with npm package access (not executed here)
- [ ] `START-W01.ps1 -Action Setup` succeeds on Windows Node 20/22.
- [ ] Dev website at `localhost:5173/de` and API at `localhost:4000` load.
- [ ] Header navigation and deep links work for all three locales.
- [ ] Language switch preserves the requested page.
- [ ] Device widths 360 / 390 / 768 / 1024 / 1440 pass without overflow.
- [ ] Scroll reveals, category carousel, category filters, forms and navigation work.
- [ ] Contact inquiry reaches admin with correct email and message.
- [ ] Wholesale and sell forms preserve category, condition and quantity.
- [ ] JPG/PNG/WEBP/PDF/CSV/XLS/XLSX uploads respect file size and count rules.
- [ ] File download is blocked without owner token.
- [ ] Admin owner login accepts configured password and rejects invalid credentials.
- [ ] Rate limiting on login and inquiries works as expected.
- [ ] Admin changing inquiry status persists after refresh.
- [ ] Admin product create/edit/publish/unpublish/delete persists.
- [ ] Admin category names and enable status update the public site.
- [ ] Admin custom texts render in all three locales.
- [ ] Password change invalidates previous token.
- [ ] SMTP optional notifications work with actual production mailbox.
- [ ] `npm run build` creates React dist and backend serves public + API.
- [ ] Deployed backend uses persistent data volume and recovery backups.
- [ ] Privacy notice and Impressum replaced with approved final legal text.
- [ ] Site indexed only after legal finalization and domain/SSL release.
