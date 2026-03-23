# Purrfect Scents

Next.js + Tailwind storefront for a handmade home-fragrance brand, now backed by Supabase for catalog and order persistence.

## What is saved where

- `products`: Supabase `products` table
- `orders` + `order_items`: Supabase tables
- cart, favorites, customer draft: browser local storage for faster repeat orders
- admin session: secure HTTP-only cookie

## Environment variables

Copy `.env.example` to `.env.local` and fill in the values:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY`
- `SUPABASE_PRODUCT_IMAGES_BUCKET` (optional, defaults to `product-images`)
- `ADMIN_PASSPHRASE`
- `ADMIN_SESSION_SECRET`

Legacy keys also work:

- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

## Supabase setup

1. Create a new Supabase project.
2. In `Connect` or `Project Settings -> API`, copy:
   - Project URL
   - Publishable key
   - Secret key
3. Open the SQL Editor and run the migration from:
   - `supabase/migrations/20260323120000_init_store.sql`
4. Optional but recommended for future schema changes:
   - install the Supabase CLI
   - run `supabase init`
   - run `supabase login`
   - run `supabase link --project-ref <your-project-ref>`
   - keep all schema changes in `supabase/migrations`
   - apply them with `supabase db push`

## Why the schema is future-ready

The SQL migration already includes:

- `profiles` linked to `auth.users`
- nullable `orders.user_id`
- row level security policies for public products and future customer-owned data
- normalized `orders` + `order_items`
- session-ready browser/server helpers plus middleware for future Supabase Auth pages

That means guest checkout works now, and adding real user accounts later does not require redesigning the core tables.

## Deploy with GitHub and Vercel

1. Push this repo to GitHub.
2. In Vercel, click `Add New -> Project`.
3. Import the GitHub repository.
4. Keep the detected framework as `Next.js`.
5. Add the same environment variables from `.env.local` into the Vercel project settings.
6. Deploy.

After that:

- every push to your production branch triggers a new production deployment
- pull requests or branch pushes can get preview deployments automatically

This project is no longer static-export compatible because it uses API routes for admin writes and order creation, so deploy it on Vercel or another Node-capable host.

## Catalogue images

- storefront cards use `image_url` from Supabase when present
- if a seeded product has no uploaded image yet, the UI falls back to the matching photo extracted from `docs/Catalogue.pdf`
- admin-uploaded product images now go to Supabase Storage, not to `public/`
- the app stores a lightweight storage reference in `products.image_url`
- the bucket is created automatically on first upload with public read enabled
- replacing or deleting a product also cleans up the old Storage object when it belongs to this app

## Optional GitHub workflow for database migrations

For the safest setup, keep app deployment and database migration deployment separate:

- code deploys automatically through Vercel on push
- schema changes are reviewed and then applied with `supabase db push`

If you later want fully automated schema releases, use the Supabase CLI with GitHub Actions and store these repo secrets:

- `SUPABASE_ACCESS_TOKEN`
- `SUPABASE_PROJECT_ID`
- `SUPABASE_DB_PASSWORD`

## Admin access

- route: `/admin`
- the route is intentionally not linked in the public storefront UI
- set both `ADMIN_PASSPHRASE` and `ADMIN_SESSION_SECRET` in every production environment

## How admin image uploads work

- selecting an image in the atelier only prepares a local preview in the browser
- when you save the product, the server uploads that file into Supabase Storage
- the product row keeps a `storage://bucket/path` reference, which the storefront resolves into a public URL
- images therefore persist across redeploys and are not tied to the Git repo or Vercel filesystem

## Run locally

1. Install dependencies with `npm install`.
2. Create `.env.local`.
3. Start the dev server with `npm run dev`.
4. Build with `npm run build`.
5. Lint with `npm run lint`.

## Key files

- [app/api/orders/route.ts](/d:/Projects/PurrfectScents/app/api/orders/route.ts)
- [app/api/admin/session/route.ts](/d:/Projects/PurrfectScents/app/api/admin/session/route.ts)
- [app/api/admin/products/route.ts](/d:/Projects/PurrfectScents/app/api/admin/products/route.ts)
- [app/api/admin/catalog/route.ts](/d:/Projects/PurrfectScents/app/api/admin/catalog/route.ts)
- [components/admin-studio.tsx](/d:/Projects/PurrfectScents/components/admin-studio.tsx)
- [components/checkout-page.tsx](/d:/Projects/PurrfectScents/components/checkout-page.tsx)
- [core/store.tsx](/d:/Projects/PurrfectScents/core/store.tsx)
- [proxy.ts](/d:/Projects/PurrfectScents/proxy.ts)
- [core/order-helpers.ts](/d:/Projects/PurrfectScents/core/order-helpers.ts)
- [core/product-helpers.ts](/d:/Projects/PurrfectScents/core/product-helpers.ts)
- [utils/supabase/client.ts](/d:/Projects/PurrfectScents/utils/supabase/client.ts)
- [utils/supabase/server.ts](/d:/Projects/PurrfectScents/utils/supabase/server.ts)
- [utils/supabase/middleware.ts](/d:/Projects/PurrfectScents/utils/supabase/middleware.ts)
- [supabase/migrations/20260323120000_init_store.sql](/d:/Projects/PurrfectScents/supabase/migrations/20260323120000_init_store.sql)
