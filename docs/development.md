# Development and deployment

## Run locally

Use Node.js 24 and npm. The lockfile pins dependencies.

```sh
git clone https://github.com/moralesbang/my-weight-tracker.git
cd my-weight-tracker
npm ci
npm run dev
```

Open [the development server](http://localhost:5173/my-weight-tracker/) or use the URL printed by Vite. Use HTTPS or localhost because the browser generates entry identifiers with `crypto.randomUUID()`.

## Implementation

| Area | Implementation |
| --- | --- |
| App state | `src/main.tsx` restores local state, handles storage failures and switches between onboarding and the dashboard. |
| Controls | `ProfileForm.tsx` and `Dashboard.tsx` use [React Aria Components](https://react-aria.adobe.com/) for labels, selection, validation, buttons, focus and dialogs. |
| History | `History.tsx` draws an SVG line and area using elapsed time on the horizontal axis and kilograms on the vertical axis. A keyboard-accessible slider and the dated log provide text equivalents. A binary search finds the nearest point during pointer input. |
| Data and health | `storage.ts` validates browser data. `health.ts` calculates the adult reference range locally. No backend or API key is required. |
| Styling | Mobile-first CSS in `styles.css` and `dashboard.css` uses sage and forest green for the interface, with a red-orange warning treatment. A wider layout starts at 820 px for onboarding. |
| Assets | The app serves a generated trail illustration compressed to WebP, an original SVG gauge, Lucide icons, and Latin subsets of DM Sans and Newsreader from Fontsource. Vite bundles assets locally. See [third-party notices](../public/notices.txt). |

## Verification

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

The Node tests cover storage and BMI boundaries. The build runs strict TypeScript checking and prepares the static site in `dist/`. Playwright starts the production preview on port 4182 and exercises Chromium with touch-phone and desktop settings. To inspect the build manually, run `npm run preview`. To test the live deployment, run `TEST_DEPLOYMENT=1 npm run test:e2e`. Each test uses an isolated browser context and synthetic data.

## GitHub Pages

The [workflow](../.github/workflows/pages.yml) runs on pushes to `main` and manual dispatches. It installs dependencies, runs the Node tests, builds and uploads only `dist/`. The deployment job uses GitHub’s Pages and identity-token permissions. Check the [Actions runs](https://github.com/moralesbang/my-weight-tracker/actions) for the deployment URL and logs. See [GitHub’s Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

For a fork, choose **GitHub Actions** under **Settings → Pages**. Match the base path in `vite.config.ts`, the test URLs and the request check in `tests/tracker.spec.ts` to the new repository path. Update the documentation links and use a unique storage key for a second installation on the same origin.

To roll back, revert the affected commit on the main branch and let the workflow redeploy. The deployment does not touch browser data. Future changes to the storage format should include a migration and tests for existing records.
