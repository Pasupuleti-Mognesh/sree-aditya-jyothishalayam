# Celestial Consult

A local prototype for a single-consultant astrology practice. It uses Next.js App Router, TypeScript, Tailwind CSS and locally bundled Instrument Serif fonts. The consultant, services, prices, reviews and all booking details in the starter data are fictional examples.

## Run on Windows

1. Install Node.js 22.6 or newer if it is not already installed. The built-in TypeScript test command needs native type stripping; Next.js itself supports Node.js 20.9 or newer.
2. Open PowerShell in this project folder.
3. Install dependencies with npm install.
4. Start the development server with npm run dev.
5. Open [http://localhost:3000](http://localhost:3000).

Use npm test, npm run lint and npm run build to check the project. After a production build, run it locally with npm run start.

## Regression tests

Run `npm test` to execute the dependency-free Node.js test suite. It covers immutable service snapshots, cancellation and rescheduling, slot collisions across service durations, invalid dates and times, customer ownership filters, admin access, report ownership, v1-to-v2 migration, saved catalog edits, v2 precedence and malformed-storage recovery. These tests call the same pure booking and view-selection helpers used by the local prototype.

The test suite does not mount React or automate visual browser interaction. Browser layout, navigation, form behavior, storage refresh behavior and accessibility checks still need a manual browser review. The milestone's browser smoke checks were run in an isolated Chromium profile with fictional demo data.

## Homepage background

The home page uses the local video at public/celestial-hero.mp4. It is [“Video Presentation Of The Outer Space” by Frank Cone on Pexels, clip 3194277](https://www.pexels.com/video/video-presentation-of-the-outer-space-3194277/). The clip is 1920 × 1080 and about 28 seconds long. The [Pexels license](https://www.pexels.com/license/) allows free commercial website use without required attribution. It prohibits selling an unaltered copy, redistributing it as stock, or using it as a trademark. The clip is used here as background media.

The Observe reference clip at https://designerstephen.github.io/public-assets/videos/observe-hero.mp4 responds successfully, but I could not verify a reuse license for it, so it is not included. The Pexels clip runs muted, loops at half speed, and is omitted when reduced motion is requested. The static artwork at public/celestial-fallback.svg remains visible if video playback fails or reduced motion is requested.

## Local prototype routes

- `/` — approved full-screen celestial video hero.
- `/consultant` — the single consultant profile.
- `/astrologers` — compatibility redirect to `/consultant`; there is no astrologer marketplace.
- `/services` — shared local service catalog.
- `/book` — choose a service and an available local date/time, enter demo details, review and confirm.
- `/account` — view, cancel or reschedule bookings in this browser, plus birth details and published reports.
- `/admin` — edit the consultant, service catalog, availability, holidays, bookings, notes, reports and review visibility.
- `/contact` — local-only contact message preview; it does not send or save a message.

## Local data and privacy limits

The prototype keeps a versioned data object in this browser's `localStorage`. Schema v2 is stored under `celestial-consult.local.v2`. When it finds a valid v1 record under `celestial-consult.local.v1`, it copies the existing profile, service catalog, availability, bookings, references, statuses, dates, times, notes, reports, reviews and notifications into v2, adds missing customer ownership and service snapshots, and leaves the v1 copy in place. A legacy booking's original price cannot be recovered because v1 did not store it, so its migration snapshot uses that record's saved service catalog values. Admin edits in that catalog are preserved. If the v2 copy is malformed and a valid v1 copy exists, the v1 data is loaded for that visit and both saved copies remain untouched. The explicit Reset demo data action writes fresh v2 starter data and removes the v1 copy.

New bookings save an immutable service snapshot (ID, name, description, duration, price, INR currency, included items and suitability). Later edits to the service catalog affect new bookings only. Customer, birth profile, booking, consultation note, report, review and notification records include a customer ID where applicable. Admin can inspect all customers and their records. The customer workspace has a demo-account selector for Demo Customer A and Demo Customer B; changing it filters which records appear and persists the selected account in local storage.

The customer selector is a local view filter. Anyone using the browser can inspect or edit all local data; it does not provide authentication or access control. Real authentication and server-side authorization will be required before customer data is used outside this fictional prototype. Service selection and availability are checked again at confirmation, and overlapping bookings use the saved duration snapshot. Changes in another tab are picked up through browser storage events. Browser localStorage does not provide atomic, cross-device booking reservations, so real concurrent booking protection requires server-side enforcement.

This is not secure authentication, a production database, a backup or a private customer portal. The `/admin` route is open, and anyone with access to this browser can view or change its local records. Do not enter real customer information or private consultation notes. Browser storage can be cleared by the user or browser. Use **Reset demo data** in the consultant workspace to restore the fictional starter data. A corrupt or incompatible local record is ignored with a visible reset option.

There is no real payment, email, external API, database, login, or hosted server. Contact submission is preview-only. Birth details are collected in the demo booking and stored locally, but charts and astrological calculations are not generated. Reports are plain text written by the consultant in the local workspace.

The profile photo can be selected in `/admin`; it stays in the browser and is limited to images under 850 KB to reduce local-storage failures. Replace the fictional consultant details with owner-approved information before real use.
# Recent Updates and owner publishing

The Gallery includes the supplied achievement photos. Recent Updates supports public text, image and video posts. The latest published item also appears from the top-right bell button; the preview closes after six seconds or when the close button is pressed. The homepage includes D.S.N. Murthy’s supplied portrait, and the cursor effect is limited to devices with a fine pointer.

The `/admin` page supports local publishing and a hosted, password-protected owner dashboard. Local development on this computer automatically allows `/admin` at localhost. For hosted use, deploy the Node service described in `render.yaml`; the public website can remain on GitHub Pages. The hosted dashboard signs in with a private owner password, uploads media to Cloudinary, and uses a repository-scoped GitHub token to update `data/published-updates.json`. GitHub Pages then rebuilds the public site. The dashboard also lists published posts; deleting one removes it from the GitHub post list and, for managed Cloudinary photo or video posts, permanently deletes its original asset and requests CDN invalidation. A confirmation prompt appears before deletion. No database is used for posts.

To enable media uploads:

1. For local publishing, keep `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` in `.env.local`. For hosted publishing, set these as private environment variables on the Render service instead.
2. Set a strong `ADMIN_PASSWORD` (at least 16 characters) and an `ADMIN_SESSION_SECRET` (at least 32 characters) in Render's private environment settings. The session cookie is HTTP-only, same-site and expires after 12 hours.
3. Create a fine-grained GitHub token restricted to this repository with Contents read/write permission. Set it as `GITHUB_CONTENTS_TOKEN`; do not commit it or paste it into chat. Set `GITHUB_REPOSITORY` to `Pasupuleti-Mognesh/sree-aditya-jyothishalayam`.
4. Create the Render service from `render.yaml` and enter secret values only in Render's environment form. After deployment, open its `/admin` URL and sign in. Share that URL and the password with the admin through a private channel.
5. The hosted API reads the current post manifest from GitHub and writes each new post via the GitHub Contents API. Media uploads are signed server-side and sent directly from the browser to Cloudinary.

Cloudinary is media storage, not a database. Its Free plan currently lists 25 credits per rolling 30 days shared across usage, with a maximum upload size of 10 MB per image and 100 MB per video. Credits are not 25 GB of storage. Check the current [Cloudinary plan details](https://cloudinary.com/pricing) before relying on a limit because plans can change. Supported uploads here are JPG, PNG and WebP images plus MP4 and WebM videos.

The GitHub Pages build excludes `/admin` and every admin API route. The separate hosted dashboard is protected by the owner password; the static public site never receives the GitHub token or Cloudinary API secret. Render's Free web service sleeps after 15 minutes without traffic and can take about a minute to wake; its filesystem is temporary, so posts are stored in GitHub and media in Cloudinary. Cloudinary media URLs and the public post manifest are visible to visitors, as expected for public posts.
# GitHub Pages

The `Publish website to GitHub Pages` workflow builds the public pages and publishes them from `main`. In repository Settings → Pages, select GitHub Actions as the source. The static build excludes the local editor, APIs, account and admin pages.

To preview a Pages build locally in PowerShell, run `$env:PAGES_BASE_PATH='/sree-aditya-jyothishalayam'; npm run build:pages`. The exported files are in `.pages-build/out`. Clear the variable afterward with `Remove-Item Env:PAGES_BASE_PATH`.

The local owner publishing desk publishes text directly. Photo and video posts need the Cloudinary values above. If editing the source manually, add an entry to `data/published-updates.json` and commit/push it to `main`.
