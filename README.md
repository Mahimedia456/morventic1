# MORVENTIC REMARKETING | Website W01

**React + Vite public website | Node.js + Express API | owner admin dashboard | 3 languages**

Brand: Morventic Remarketing, Germany (sole proprietorship). Black `#151515`, green `#187849`, white `#FFFFFF`.

## What is included

- Website: Home, About Us, Products, B2B Wholesale, Sell to Us, Contact, Legal Notice and Privacy Policy.
- Fully authored public interface in **Deutsch** (`/de`), **English** (`/en`) and **Traditional Chinese** (`/zh`). Language switcher retains the current page.
- Modern original B2B styling informed by uploaded SM Metals references: dramatic hardware hero, scroll reveal, horizontal product cards/slider, interactive category grid, business-focused calls to action, dark/green contrast, responsive layout.
- 9 product categories from the client brief; no fake stock or product prices.
- Contact, B2B procurement, and business hardware-selling inquiry forms. Optional business inventory list / product photo uploads (up to 5 files, 8 MB each).
- Node API, stored inquiries, SMTP notification option, secure owner sign-in, owner dashboard with inbox/status, private attachment download, inquiry deletion, product listing CRUD, category editing, site/email/WhatsApp/social settings, translated page-copy editing, password change.
- Owner-only management at `/admin`. No shopping cart, checkout, payment integrations, repair, or refurbishment services.
- Original generated hero artwork, SVG logo and vector artwork; favicon; basic SEO metadata, XML sitemap, robots.txt.
- Portable production deployment using one Node server that serves the built React website and API, plus optional Docker and a documented EU-hosted VPS setup.

**Important:** W01 is an initial **source-code implementation**. It is **not yet deployed** and should not be represented as production-QA approved. Package installation/build/browser/end-to-end test requires npm network access and a target machine, neither of which was available in the packaging environment. Backend and JSX syntax checks have been performed. Deployment, SMTP delivery, actual legal text, stock data and device testing remain for the release gate.

## Folder map

```
frontend/             React website, public assets and translations
backend/              Express API and private JSON data store
branding/             SVG, transparent PNG, PDF, favicon logo exports
preview/              Static visual homepage preview (not the live React/API website)
scripts/              Branding asset build script
START-W01.ps1          Windows setup/dev/build/check
Dockerfile             Multi-stage deployment
```

## Windows setup (suggested path D:\MorventicRemarketing)

1. Extract the ZIP **directly into** `D:\MorventicRemarketing` so the project contains `D:\MorventicRemarketing\frontend` and `...\backend`.
2. Install **Node.js 20+** from https://nodejs.org/ (Node 22 LTS preferred).
3. Run in PowerShell:

```powershell
cd D:\MorventicRemarketing
powershell -NoProfile -ExecutionPolicy Bypass -File .\START-W01.ps1 -Action Setup
powershell -NoProfile -ExecutionPolicy Bypass -File .\START-W01.ps1 -Action Dev
```

Setup prompts for a real owner email and a **unique password of at least 16 characters**, creates the private `backend/.env` with a random token secret, and installs Node dependencies. Never email/screenshot/share `.env`. On the first API start, it creates the owner account using a salted `scrypt` hash. For improved security, after first successful owner login remove the `ADMIN_PASSWORD` value from `.env` (keep `TOKEN_SECRET` unchanged).

**Local URLs:**

- German site: http://localhost:5173/de
- English site: http://localhost:5173/en
- Traditional Chinese site: http://localhost:5173/zh
- Owner login: http://localhost:5173/admin
- API health check: http://localhost:4000/api/health

### Build for the real hosting server

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\START-W01.ps1 -Action Build
cd backend
npm.cmd start
```

If `frontend/dist/index.html` exists, backend port 4000 serves both the built website and `/api/*` under a single origin. Never deploy the source `.env`, `backend/data/`, uploads or backups as public assets. The **data store must be persistent**; don't use an ephemeral serverless filesystem.

### Docker (optional)

After running Setup and reviewing `.env`:

```sh
docker compose up --build -d
```

The container binds to `127.0.0.1:4000`; terminate TLS in your HTTPS reverse proxy (Caddy/Nginx) with a valid certificate. Persist the named Docker volume `morventic_data` and back it up. Place hosting in an appropriate EU region when processing EU clients' personal data. Set `BASE_URL=https://morventic.de` and production SMTP details in `backend/.env`.

## Owner admin functionality

- **Inquiries:** view contact, wholesale, sell requests; status new/contacted/quoted/closed; authenticated document downloads; delete with associated uploads.
- **Product listings:** manufacturer, model, category, condition, quantity and DE/EN/Traditional Chinese descriptions. Only items marked **Published** are shown on the public Products page. No demo inventory is seeded.
- **Categories:** edit DE/EN/Chinese names, technical subtitle, visibility.
- **Website settings:** business email, optional WhatsApp, optional social links, short homepage text and editable intro/about/wholesale/sell/contact copy for each language.
- **Account:** change owner password; login sessions are automatically invalidated on change.

## Email workflow

All valid forms are recorded in `backend/data/store.json` and shown in the owner's inbox, even if SMTP is not set up. For optional email notification, set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `NOTIFY_EMAIL` and `FROM_EMAIL` in `.env`. **Sending email requires working SMTP credentials.** No auto-reply or external CRM integration is implemented yet.

## Data and security notes

- Inquiries are rate limited; uploads are limited by extension, MIME type, size and count; image/PDF magic bytes are checked; attachments require owner authentication.
- Data uses local **JSON** with atomic file replacement and persistent file storage: appropriate for low-volume W01, **not a multi-instance/high-concurrency architecture**. For future large-volume operations move to PostgreSQL/MySQL with durable object storage, auditing, and role-based access.
- Avoid storing sensitive credentials in website files, Git, screenshots or public support tickets.
- A minimal honeypot and privacy acknowledgement are implemented, but **GDPR compliance is not certified by code alone**. Hosting, retention, contracts, legal copy, anti-spam and deletion process must be reviewed before launch.
- Legal Notice and Privacy Policy are **explicit placeholders**. German sole proprietorship legal owner name, physical address, contact telephone, applicable registration/VAT data, hosting provider, data processing basis, retention schedule and processors are not supplied. Have the owner / competent legal advisor complete before public deployment.
- Company social pages and WhatsApp number are deliberately not fabricated. Enter actual details via admin when available.
- Domain ownership / DNS / `info@morventic.de` mailbox / SMTP / SSL are **not** provisioned or verified.

## Design assets

- The brand's `MR` monogram uses `M` in `#151515` and `R` in `#187849`; `MORVENTIC` wordmark and `REMARKETING` descriptor.
- `branding/` contains transparent-background horizontal / stacked / mark SVG/PNG/PDF, an on-dark logo, plus a favicon in SVG/PNG/ICO. All source art is editable.
- `branding/templates/` includes editable business card front/back and social cover/square artwork in SVG and PNG (business cards also PDF). These use company contact details only because the owner name/telephone were not provided.
- The hardware hero was generated for this project. Technical category vector illustrations are original CSS / SVG icon compositions, not scraped reference-site assets. **No photos, company graphics, code or proprietary brand elements from reference ZIPs are included.**
- A separate design candidate approval is recommended before registering trademarks or printing business cards.
- CSS uses system fonts and no external Google Fonts requests for privacy and performance. The owner may license/self-host a bespoke font later.

## Remaining production release gates

1. Owner approval of MR monogram, hero and all three language translations (especially business terms).
2. Complete and verify legal notice/privacy notice with real business, hosting and retention details.
3. Run `npm install`, `npm run build`, browser QA and form-to-admin testing on the deployment machine; test JPG/PDF/XLSX uploads and owner-only downloads.
4. Configure real EU hosting, HTTPS, DNS, persistent backups, sender mailbox and SMTP; verify email notifications.
5. Enter actual product inventory and confirm manufacturer, condition and availability for each published listing.
6. Test SEO indexing, accessibility, mobile responsiveness, 404 routes, rate limit behavior and recovery from interrupted uploads.

## Cost target

The **EUR 300** is the target for the initial website project, **not a validated quote** for domain/hosting/development. The least subscription-heavy deployment is a single small EU VPS or managed Node host plus a domain, with one codebase, one API and no paid CMS or shop plugins. Prices vary by provider. A production operator still needs to budget for hosting, domain/email, backups and maintenance.
