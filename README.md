This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Admin dashboard

Visit `/admin` to edit the **home page** (hero text and photos), **about** text, **classes**,
**teachers**, the **photo gallery** and **contact details**, and to upload photos.

1. Copy `.env.example` to `.env.local` and set `ADMIN_USERNAME`, `ADMIN_PASSWORD`
   and `ADMIN_SESSION_SECRET` (generate with `openssl rand -base64 32`).
2. Restart the server and sign in at `/admin/login`.

Edits are saved to `data/store/content.json` (git-ignored). Until the first save,
the defaults in `data/site-data.ts` and `data/site-content.ts` are used.
This needs a host with a persistent, writable disk (e.g. `npm run build && npm start`
on a VPS). Serverless hosts like Vercel can't keep files — use a database there.
Photos are picked from `public/images/` or uploaded in the dashboard (JPG/PNG/WebP/GIF,
max 5 MB). Uploads are saved to `data/uploads/` (git-ignored) and served at `/uploads/...`.
Back up `data/store/` and `data/uploads/` on the server — they hold everything the admin edits.
