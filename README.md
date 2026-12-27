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

The Gallery includes the supplied achievement photos. Recent Updates supports public text, image and video posts. The latest published item also appears in the small top-right sparkle button; the preview closes after six seconds or when the close button is pressed. The homepage includes D.S.N. Murthy’s supplied portrait, and the cursor effect is limited to devices with a fine pointer.

The `/admin` page is a **local owner publishing desk**, not a public login. Run the site on the project computer and open the local URL printed by `npm run dev` with `/admin` added (for example, `http://localhost:3102/admin`). Text posts can publish without Cloudinary. For media posts, Cloudinary stores the actual image or video; the post title, text and Cloudinary URL are saved in `data/published-updates.json`.

To enable media uploads:

1. Create or sign in to the Cloudinary account and copy its cloud name, API key and API secret from the account dashboard.
2. In PowerShell at the project folder, run `Copy-Item .env.example .env.local` if `.env.local` does not already exist.
3. Fill `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` in `.env.local`. Keep the API secret only in that local file; it is ignored by Git and must never use a `NEXT_PUBLIC_` name.
4. Restart `npm run dev`, open `/admin`, and check that the page reports the Cloudinary cloud as connected.
5. Publish a post. The local server signs the upload; the browser uploads the file directly to Cloudinary. The owner page then commits only `data/published-updates.json` and pushes `main`; the existing GitHub Pages workflow rebuilds the public site.

Cloudinary is media storage, not a database. Its Free plan currently lists 25 credits per rolling 30 days shared across usage, with a maximum upload size of 10 MB per image and 100 MB per video. Credits are not 25 GB of storage. Check the current [Cloudinary plan details](https://cloudinary.com/pricing) before relying on a limit because plans can change. Supported uploads here are JPG, PNG and WebP images plus MP4 and WebM videos.

The admin form and its signing/publishing API are excluded from the GitHub Pages build and only accept localhost requests while Next.js is in development. This is suitable for the owner publishing from the project computer, but it is not authenticated and is not a remotely accessible admin panel. Public visitors cannot publish. If the owner later needs to post from another device, move the publishing endpoint to a secured hosted service with real authentication and authorization. Cloudinary media URLs and the public post manifest are visible to visitors, as expected for public posts.
# GitHub Pages

The `Publish website to GitHub Pages` workflow builds the public pages and publishes them from `main`. In repository Settings → Pages, select GitHub Actions as the source. The static build excludes the local editor, APIs, account and admin pages.

To preview a Pages build locally in PowerShell, run `$env:PAGES_BASE_PATH='/sree-aditya-jyothishalayam'; npm run build:pages`. The exported files are in `.pages-build/out`. Clear the variable afterward with `Remove-Item Env:PAGES_BASE_PATH`.

The local owner publishing desk publishes text directly. Photo and video posts need the Cloudinary values above. If editing the source manually, add an entry to `data/published-updates.json` and commit/push it to `main`.
