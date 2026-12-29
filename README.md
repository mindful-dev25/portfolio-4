# Victor Thomas, portfolio

A portfolio told as one camera journey. It starts on an empty lot in the late
afternoon, passes through four companies, and ends on the next empty lot at
sunrise. The plan is in [docs/PLAN.md](docs/PLAN.md).

## Run it

```
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run build` | Builds the site into `dist`, with all copy already in the HTML |
| `npm run preview` | Serves the build |
| `npm test` | Checks the scene data |
| `npm run test:e2e` | Browser tests on desktop and phone. Needs a build and Google Chrome |
| `npm run stills` | Recaptures the fallback stills and link preview. Needs the preview running at `127.0.0.1:4173` |

## Change it

- **Words and links:** `src/content.ts`
- **Skills and their results:** `src/skills.ts`. Each skill becomes a block in the city
- **Colors through the day:** `src/scene/daylight.ts` for the 3D, the top of `src/styles.css` for the page. Keep the two sky colors equal.
- **Scenes:** `src/scene/stops/`. Each file returns a list of blocks.
- **Camera:** `shots` in `src/scene/stops/index.ts`

After changing a scene, run `npm run stills` and build again.

## Publish it

Netlify builds and publishes `main` using `netlify.toml`. `vercel.json` does the
same for Vercel. On any other static host, run the build and publish `dist`,
never the project folder itself.

Link previews need the site's full address. Netlify and Vercel supply it. Set
`SITE_URL` (for example `https://example.com`) to use a different one.

The public resume is `public/victor-thomas-resume.pdf`. It has no phone number,
including in hidden link data. Check any replacement the same way.
