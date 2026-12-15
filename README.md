# Soot Binding UI

![Imposed pages and copper-colored stitches on a dark binding cloth](docs/hero.svg)

Three browser-native working instruments for a small hand bindery. Check the page order before folding a signature, estimate spine thickness from paper caliper, and plan how many whole sheets to pull.

## Try the live components locally

Run `python3 -m http.server 8000` in the checkout and open `http://localhost:8000/`. The gallery contains the real controls. Each also runs on its own:

| Control | Demo | Package |
| --- | --- | --- |
| Signature proof | [Impose and fold](signature/index.html) | `@brajesh31-dev/soot-binding-ui-signature` |
| Spine allowance | [Size the spine](spine/index.html) | `@brajesh31-dev/soot-binding-ui-spine` |
| Stock planner | [Count the stock](sheets/index.html) | `@brajesh31-dev/soot-binding-ui-sheets` |

Create an independent archive with `npm pack ./signature`, `npm pack ./spine`, or `npm pack ./sheets`. Install the tarball in another project with `npm install --offline /absolute/path/to/file.tgz`. Use `npm pack .` for the umbrella. These commands don't require publication.

## Use in your project

Import the entry once and render the element. Read the [API and event contracts](docs/API.md), [motion architecture](docs/ARCHITECTURE.md), and [accessibility notes](ACCESSIBILITY.md). Estimates are not substitutes for checking actual stock, grain direction, creep, printer tolerances, or a physically folded proof.

This checkout is a local candidate. Follow [verification](docs/VERIFICATION.md) and [release gates](RELEASE.md) before claiming any hosted channel is live.

Original art and source by Brajesh Kumar, under [MIT](LICENSE).
