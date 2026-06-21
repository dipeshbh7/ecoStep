# Contributing

Thanks for taking the time to improve Eco Step.

## Local Setup

Start a static server from the repository root:

```bash
node scripts/serve.mjs
```

Then open `http://localhost:4173`.

## Pull Request Guidelines

- Keep changes focused and easy to review.
- Avoid adding dependencies unless they solve a clear problem.
- Do not commit `.env` files, API keys, build output, or editor folders.
- Test sign-up, sign-in, dashboard logging, challenges, rewards, posts, and mobile navigation before opening a PR.
- Update the README when user-facing behavior changes.

## Code Style

- Prefer clear function names over comments.
- Use semantic HTML where possible.
- Render user-provided content with `textContent`, not raw HTML.
- Keep CSS reusable and avoid one-off inline styles.

## Reporting Issues

When reporting a bug, include:

- Browser and operating system
- Steps to reproduce
- Expected result
- Actual result
- Screenshots or console errors when useful
