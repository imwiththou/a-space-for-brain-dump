# A space for brain dump

A personal blog built with Astro, MDX, React islands, and Tailwind CSS.

For installation, publishing, migration details, deployment, and maintenance, see [ASTRO-MIGRATION.md](ASTRO-MIGRATION.md).

The original Next.js README is preserved as [historical notes](LEGACY-NEXT-NOTES.md); its setup and performance claims describe the previous implementation.

## Are.na on the About page

The About page shows up to twelve recent public blocks created by the `imwiththou` account. Vercel runs `api/arena.js` and caches the public response for five minutes. It works without a token; to use the account's higher Supporter API limits:

1. In [Are.na's personal access token settings](https://www.are.na/settings/personal-access-tokens), create a **read-only** token.
2. In the Vercel project, open Settings → Environment Variables and add `ARENA_ACCESS_TOKEN` with that value for the desired environments. Keep the token private and do not add it to the repository or share it in chat.
3. Redeploy the site so the function receives the new environment variable.

The function filters authenticated results to public blocks before returning them. It checks at most three pages, so it may show fewer than twelve if many recent blocks are private. It shows blocks created by the account, rather than every existing block connected from someone else's account. `npm run dev` uses the unauthenticated API directly because Astro's local server does not run Vercel Functions; use `vercel dev` to exercise the function locally. On a static host without Vercel Functions, the live preview endpoint requires an equivalent server implementation.
