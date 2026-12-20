# PixelMart

A multi-vendor marketplace for digital products, with a Next.js storefront and an Express API.

## Project structure

- `client/` — Next.js, React, TypeScript storefront and dashboards.
- `server/` — Express, TypeScript, MongoDB API and payment integrations.

## Run locally

Start the API:

```bash
cd server
npm ci
cp .env.example .env
# Configure local database, auth and optional payment/AI values.
npm run dev
```

Start the web client in a second terminal:

```bash
cd client
npm ci
cp .env.example .env.local
# Configure the local API URL and required client environment values.
npm run dev
```

The client is available at http://localhost:3000 and the API at http://localhost:5000.

For local development data, configure `SEED_ADMIN_PASSWORD`, `SEED_SELLER_PASSWORD` and
`SEED_BUYER_PASSWORD` in `server/.env`, then run `npm run seed` from `server/`. Seeding
clears marketplace collections; use a development database only. The admin email defaults to
`admin@example.test` and can be changed with `SEED_ADMIN_EMAIL`.

## Validation

- Client: `npm run lint`, `npm test`, `./node_modules/.bin/tsc --noEmit`, `npm run build`
- Server: `npm run typecheck`, `npm test`, `npm run build`

Never commit local `.env` or `.env.local` files. Use the example files as templates and keep real credentials private.
