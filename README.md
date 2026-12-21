# HRDigital-Estates: Real Estate Website

A real estate listings site built with **Next.js 16**, **Sanity CMS** and **Tailwind CSS v4**.

## Features

- **Home page:** featured property hero with beds, baths, sqft, price, agent and "Request a tour", a search bar, and "Latest in your area".
- **Property listings:**
  - Search by city, ZIP or street.
  - Filter by type (house, condo, apartment, townhouse, commercial, land), buy or rent, price range, bedrooms and bathrooms.
  - Sort by newest, price or size.
  - Header links: Condos, Houses, Commercial, For rent.
- **Property detail pages:** photo gallery, key facts, description, features, OpenStreetMap location, agent card, similar listings and SEO metadata.
- **Inquiry forms:** "Request a tour" (date and time) and "Ask a question" on each property, plus a general contact form. They have validation and a spam honeypot, and submissions are saved to Sanity as **Inquiry** documents with a status (new, contacted, closed).
- **Split options:** a mortgage estimate (down payment, rate, term, tax and insurance) for homes for sale.
- **Currency switcher:** USD, INR, EUR and GBP, using fixed rates set in `src/lib/currency.ts`.
- **Saved listings:** the bookmark icon saves a listing in the visitor's browser.
- **Admin CMS:** Sanity Studio at **/studio** for managing properties, agents and inquiries, with a "New inquiries" inbox.

## Quick start (sample data, no setup)

```bash
npm install
npm run dev
```

Open http://localhost:3000. The site runs on 14 built-in sample listings until you connect Sanity. Form submissions are saved to `.data/inquiries.jsonl`.

## Connect Sanity (admin CMS)

1. **Create a project.** Either run:
   ```bash
   npx sanity@latest login
   npx sanity@latest projects create
   ```
   or go to sanity.io/manage and create a project with a `production` dataset. Copy the **Project ID**.
2. **Set the environment.** Run `cp .env.example .env.local`, then set `NEXT_PUBLIC_SANITY_PROJECT_ID`.
3. **Allow the Studio to run on localhost.** In sanity.io/manage, open your project and go to **API → CORS origins → Add**. Enter `http://localhost:3000` and tick **Allow credentials**. Later, add your live domain the same way.
4. **Import the sample listings**, including their photos:
   ```bash
   npx sanity dataset import seed/data.ndjson production --replace
   ```
   After editing `src/lib/sample-data.ts`, regenerate the file with `npm run seed:generate`.
5. **Let forms save inquiries.** Go to **API → Tokens → Add API token** with **Editor** permissions, and put the token in `SANITY_API_WRITE_TOKEN`.
6. **Restart.** Run `npm run dev` and open **http://localhost:3000/studio**. Log in with your Sanity account.

The "Log in" button in the header goes to `/studio`. To give someone admin access, invite them under sanity.io/manage → Members.

Listing pages refresh from Sanity every 60 seconds.

## Leads: how your client sees enquiries

**1. Live Leads dashboard (Studio → Leads, the first screen at /studio)**
- New enquiries appear **instantly, without refreshing**. A pop-up appears, and there's an optional desktop notification (click "Enable desktop alerts").
- Stats: new (needs a reply), upcoming tours, last 7 days, closed.
- Search, plus filters by status (new, contacted, closed) and type (tour, question, contact).
- Each enquiry has one-click **email**, **call** and **WhatsApp** links, plus **"Reply & mark contacted"**.
- Change a status from the dropdown, or use **Open & add notes** for internal notes.

**2. Instant email alerts (Resend)**
1. Sign up at **resend.com** (the free plan includes 3,000 emails a month) and create an **API key**.
2. Add your domain under **Domains** and follow the DNS steps. This lets you send from, for example, `leads@yourclient.com`.
3. Set `RESEND_API_KEY`, `INQUIRY_NOTIFY_EMAIL`, `RESEND_FROM` and `NEXT_PUBLIC_SITE_URL` in `.env`, then restart.

Each enquiry then sends two emails:
- **To the team and the property's agent:** a branded alert with contact details, a WhatsApp link, the tour time, and **Reply** and **Open in dashboard** buttons.
- **To the customer:** a branded "We've received your request" confirmation. Turn this off with `INQUIRY_AUTOREPLY=false`.

**3. Give your client access**
1. Go to **sanity.io/manage → your project → Members → Invite**.
2. Enter the client's email and choose the **Editor** role.
3. The client logs in at **yoursite.com/studio** and lands on the Leads dashboard. The Sanity mobile browser view works too.

## Project structure

```
sanity.config.ts                 Studio config (mounted at /studio)
src/sanity/schemaTypes/          property, agent, inquiry schemas
src/sanity/structure.ts          Studio sidebar (Properties, Agents, New inquiries)
src/lib/data.ts                  GROQ queries, with fallback to sample data
src/lib/sample-data.ts           built-in listings (also used to build the seed file)
src/app/(site)/                  home, properties, property detail, about, contact
src/app/actions/inquiry.ts       form handling → Sanity + email alerts
src/lib/notify.ts                branded alert & confirmation emails (Resend)
src/sanity/tools/leads-tool.tsx  live Leads dashboard in the Studio
src/components/                  search bar, cards, gallery, forms, split options
seed/data.ndjson                 import file for Sanity
```

## Deploying to Vercel

1. Push to GitHub and import the repository in Vercel.
2. Add the `.env.example` variables in Vercel.
3. Add your Vercel domain to the Sanity CORS origins, with credentials.

## Photos

The sample photos come from Unsplash and load from `images.unsplash.com`. Photos you upload in the Studio are served from Sanity's CDN.
