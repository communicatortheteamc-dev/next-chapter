# Next Chapter — wearnextchapter.com

The **Next Chapter** womenswear storefront (website: wearnextchapter.com), admin workspace and CRM built with Next.js, React, TypeScript, NextAuth and Prisma/PostgreSQL. Chapter 01 has four looks: **Emerald Grace Structured Strapless Corset Top** (orderable) plus a sunflower midi dress, a printed top & skirt and a maroon embroidered top (listed as “Coming soon” until their price, sizes, fabric, care, inclusions and size chart are entered in the owner workspace). Original brand photography (see `public/images/*/README.md`) and the supplied logo are included.

The home page hero cycles through the four looks. Each product can have a hero film (`video`, e.g. `/videos/sunflower.mp4` in `public/videos/`); without one, the hero shows the product's first photograph. Catalogue changes are applied to existing stores by the versioned, idempotent `upgradeCatalog` migration in `src/lib/catalog.ts` (version 2 adds the three looks and replaces the retired corset photographs, without changing stock, prices or orders).

## Current release

- One corset, in XS–XXL, with opening inventory of 3 per size.
- ₹4,999 for one top including ₹99 standard shipping: catalogue item ₹4,900 + order shipping ₹99. Shipping is charged once per order; no free-shipping promotion is currently enabled.
- Green Banarasi brocade, minimal stretch, boning, side lace tie-up and centre-back zipper closure, as described by the merchant. Length 20 inches / 50.8 cm.
- Hand wash only or dry clean. Dispatch within 5 days. Delivery timing depends on carrier and postcode; estimate and tracking are shared after dispatch.
- Body measurements supplied in the size chart: S bust/waist 34/28 inches; M 36/30; L 38/32; XL 40/34; XXL 42/36. XS has stock but cannot be ordered until its measurements are confirmed. No extrapolated XS measurement is presented as fact.
- No COD or change-of-mind returns. Contact support for damaged, defective or incorrect items. Exchange eligibility is not promised without confirmation.
- Customer support: nextchapterwear2026@gmail.com; WhatsApp +91 95421 38373.
- No invented reviews, categories, stock imagery, payment badges or sale claims.

The merchant has not provided a product-specific GST rate; no GST amount is asserted (rate starts at zero). Confirm and configure applicable tax before live trading. The brand should review the purchase/privacy/returns text and delivery information before launch. These details are editable under the owner workspace.

## Local development

Requires Node.js 22+ and npm. Copy `.env.example` to an ignored local environment file, supply a unique secret, then run:

```sh
npm ci
npm run db:generate
npm run dev
```

Without DATABASE_URL, development uses `.data/demo.json`; demo storage must not be used on Vercel. The local demo owner uses admin@example.com and the private DEMO_ADMIN_PASSWORD environment variable. Never commit secrets, real customer records or generated review screenshots.

## PostgreSQL and owner setup

Use a managed PostgreSQL database. For migration/seed, provide DATABASE_URL, OWNER_EMAIL, OWNER_PASSWORD (12+ characters) in a private `.env` or terminal environment. Prefer the provider's direct connection for migration, pooled connection for serverless runtime.

```sh
npm run db:generate
npm run db:migrate
npm run db:seed
```

Seed creates an owner only when the supplied email does not already exist. It does not reset passwords, users, orders or inventory. The versioned catalogue transition in `src/lib/catalog.ts` archives prior catalogue products and adds the corset with separate IDs. Historical orders, customer data and old variant stock are retained. It is idempotent and applies to database reads/mutations; it never resets existing corset inventory after an order. Old catalogue items remain archived in staff records.

## Deploy to Vercel

Import `communicatortheteamc-dev/next-chapter`, branch main, framework Next.js, root `./`, install `npm ci`, build `npm run build`, default output. Initialize the PostgreSQL database separately with the commands above.

Set Production environment variables:

- DATABASE_URL: PostgreSQL runtime connection string.
- NEXTAUTH_SECRET: unique random secret (`openssl rand -base64 32`).
- NEXTAUTH_URL and NEXT_PUBLIC_SITE_URL: the final HTTPS origin.
- ALLOW_DEMO: false.

The brand name is now fixed to wearnextchapter so a stale NEXT_PUBLIC_BRAND_NAME hosting variable cannot restore the old menswear identity. After changing environment variables, redeploy. No static export is supported.

## Payments and uploads

Razorpay server order creation, Checkout, signed webhook verification, amount matching and event deduplication are implemented. To enable live or test payment UI, set all three server variables: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET. Configure `/api/payments/webhook` for payment.captured. Provider branding is displayed only when all three variables are configured. Checkout remains unavailable when no payment method is configured. Credentials and end-to-end provider settlement must be verified before real orders.

Staff photo uploads use configured S3-compatible storage via S3_* variables; the supplied `/images/corset/` photographs work without S3. Native email and WhatsApp links use the brand's contacts. Contact forms save CRM enquiries; automated outbound email/SMS/WhatsApp delivery and carrier tracking sync are not configured.

## Owner workspace

Sign in at `/account`, then open `/admin`. Customer registration does not grant staff access. Owners manage roles through Staff & permissions.

- Products: item price, descriptions, variants and opening stock. Existing stock changes go through Inventory.
- Settings: shipping charge, threshold (0 disables threshold promotions), COD, launch status, material/care, dispatch, support contacts, size chart (stored in cm). The displayed single-top total can include the shipping charge.
- Content: policy text and FAQs.
- Orders/Customers/Enquiries/Support: order fulfilment, customer records, saved requests and follow-up.

Role checks run on server routes. Money is integer paise. Commerce state is versioned PostgreSQL JSONB, mutated in serializable transactions with retries. Quotes enforce server prices, stock, measured size eligibility and coupons. Payment capture is trusted only after a signed webhook. Refunds and shipping notifications are manual/provider tasks; abandoned unpaid reservations require staff cancellation. Shared persistent rate limiting and more granular relational tables are future scale work.

## Verification

```sh
npm run typecheck
npm test
npm run build
```

`tests/corset-browser-check.mjs` checks the running local site at 360/390/768/1024/1440, loaded images, size guide, XS eligibility, bag totals, bag persistence, guest checkout fields, policies and contact links. It places no orders. Run with the matching Playwright Chromium installed, optionally specifying PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH and QA_BASE_URL.

The legacy commercial fixtures and tests remain independent of merchandising so inventory, coupons and payment verification regressions are still covered. Earlier multi-product browser scripts are retained as historical checks; the corset script is the current storefront suite. Screenshots under artifacts/ are ignored by Git.

### Cashfree payments

Cashfree is preferred for new checkouts when configured; existing Razorpay orders keep their original provider. Set `CASHFREE_CLIENT_ID`, `CASHFREE_CLIENT_SECRET`, and `CASHFREE_ENV` (`sandbox` for testing, `production` for live payments) in Vercel. Set `NEXT_PUBLIC_SITE_URL` and `NEXTAUTH_URL` to the canonical HTTPS domain, then redeploy. Never use `NEXT_PUBLIC_` for payment keys.

Complete Cashfree merchant activation and whitelist the website domain. Register `https://wearnextchapter.com/api/payments/cashfree/webhook` in Cashfree for payment success events. The handler checks the raw-body HMAC signature and independently fetches the order from Cashfree before marking it paid. Browser redirects alone cannot mark an order paid. Amount/currency and order identity are checked; repeated confirmations do not deduct stock again. Hosted checkout redirects back to the private order confirmation page; status refresh and retry are available there.

Test with sandbox keys first: successful, cancelled/failed, and duplicate payment notifications; verify stock decreases only once and only verified payment permits fulfilment. Then switch to approved production credentials and production mode. No live payment has been tested merely by building the app. Refunds remain a manual provider-dashboard operation. Unpaid stock reservations remain until staff cancel the order; no automatic expiry is implemented.
