# Eco Step

Eco Step is a browser-based sustainability tracker built as a hackathon prototype. It helps users log eco-friendly actions, join habit challenges, view points, and share community posts.

The current version is intentionally lightweight: it runs as a static site with no backend. Demo account data, activity logs, and community posts are stored in the browser through `localStorage`.

## Problem Statement

People often want to live more sustainably, but the progress can feel invisible. Eco Step turns small daily choices into a simple feedback loop: log an action, earn points, see estimated impact, and share progress with others.

This project is not a full carbon accounting product. It is a prototype that shows how gamification and community features can encourage better habits.

## Features

- Demo sign-up and sign-in using browser storage with browser-side password hashing for prototype realism
- Eco action logging with points and estimated CO2 savings
- Dashboard with total points, logged actions, and recent activity
- Sustainability challenge cards with join states
- Reward cards that unlock based on earned points
- Community post feed with optional image URLs and likes
- Offline-friendly app shell through a service worker
- Small upcycling idea assistant that works without external API keys
- Responsive layout for desktop and mobile screens

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Web Storage API
- Service Worker API
- Web App Manifest

There are no build tools or runtime dependencies.

## Screenshots

Screenshots are not included in this repository yet. Add them after deployment to document the live experience.

## Getting Started

Clone the repository:

```bash
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>
```

Start a local static server from the project root:

```bash
node scripts/serve.mjs
```

Open:

```text
http://localhost:4173
```

You can also open `index.html` directly in a browser, but a local server is recommended because service workers require a proper origin.

## Configuration

No environment variables are required for the current static version.

Copy `.env.example` only if you plan to add a backend or third-party API later:

```bash
cp .env.example .env
```

Never place private API keys directly in browser JavaScript. If AI or authentication is added later, route those requests through a backend.

## Usage

1. Create a demo account.
2. Log an eco action from the dashboard.
3. Join one or more challenges.
4. Check whether rewards are unlocked.
5. Publish a community post with an optional image URL.
6. Use the "Ideas" widget for simple upcycling suggestions.

## Project Structure

```text
.
├── index.html          # Main app entry point
├── ecostep.html        # Backward-compatible redirect to index.html
├── styles.css          # Responsive UI styles
├── app.js              # App state, routing, storage, and UI rendering
├── manifest.json       # PWA metadata
├── service-worker.js   # Offline app shell caching
├── .env.example        # Future configuration reference
├── .gitignore
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

## Development Notes

This project uses `localStorage`, so data is scoped to a single browser and device. Clearing site data removes demo accounts, posts, likes, and logged activity.

The authentication flow is for prototyping only. Password hashes are stored in browser storage so the UI can demonstrate account states without a backend. This is not secure for production and should never be used as real authentication.

## Testing

Manual checks:

1. Start a local server.
2. Create a demo account.
3. Confirm private pages are hidden while signed out.
4. Log multiple eco actions and confirm dashboard totals update.
5. Join a challenge and refresh the page to confirm persistence.
6. Add a community post and like/unlike it.
7. Test mobile navigation below 920px width.
8. Reload the page and confirm the app restores the signed-in state.

Basic code checks:

```bash
node --check app.js
node --check scripts/serve.mjs
```

## Deployment

The app can be deployed to any static host.

### GitHub Pages

1. Push the repository to GitHub.
2. Open repository settings.
3. Go to Pages.
4. Select the main branch and root folder.
5. Save and wait for the Pages URL.

### Netlify or Vercel

Use the repository root as the publish directory. No build command is required.

## Future Improvements

- Replace demo authentication with a real backend
- Store posts and actions in a database
- Add image upload support instead of raw image URLs
- Add real carbon-impact calculations with documented formulas
- Add automated accessibility and browser tests
- Add moderation tools for community posts
- Add charts for weekly and monthly activity

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request.

## License

This project is licensed under the MIT License. See [LICENSE](./LICENSE) for details.
