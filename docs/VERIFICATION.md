# Local verification

Run `npm test`, then `GITHUB_SHA="$(git rev-parse HEAD)" npm run build`. Install local browser dev tooling with `npm ci` and `npx playwright install chromium`, then run `npm run test:browser`. Specify `CHROMIUM_BIN` for an existing compatible binary and `PROJECT_EVIDENCE` to save screenshots. Browser checks test built static files.
