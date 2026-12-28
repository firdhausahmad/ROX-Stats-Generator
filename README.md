# ROX SEA Stats Generator — V8.2 Hybrid Edition

Unofficial character progression planner, converted from V8.0 into a hybrid project. **The V8.0 calculation logic, reference attributes, existing calculation behavior and saved-build schema are retained.** The display version is 8.2; saved JSON continues to use schema version 8.

## Quick start (no Node.js required)

1. Extract the ZIP.
2. Open the extracted project root in VS Code.
3. Open `index.html` with Live Server, or open it directly in a desktop browser. Keep the folders and relative file paths intact.
4. To use or share the single offline file, open `dist/ROX_SEA_Stats_Generator_V8.2.html` instead. It contains all CSS and JavaScript.

Both editions use browser-local storage. Saved values are shared when opened on the same origin and storage partition, but different websites/devices or file URLs may have separate storage. Export a build JSON and import into the other edition when needed.

## Character Stats — V8.2

Open Character stats and choose Base Stats, Details or All stats. The compact sheet groups tracked offensive attributes; Edit targets enables input fields. All stats retains the original editable table. The Equipment snapshot shows the current refinement and upgrade levels. The supplied UI screenshots guide grouping only; no new benchmark values, game assets or combat formulas are introduced.

## Project structure

```
index.html                 # Source dashboard and script loading order
css/
  style.css                # Responsive UI and design tokens
data/
  character.js             # Lv. 160 character stats + Wind Hawk comparison
  divinity.js              # Divinity attributes
  companion.js             # Formation attributes
  pet.js                   # Pet attributes
  equipment.js             # Equipment names and baseline upgrade levels
  enchantments.js          # Enchantment types, values, locations
  cards.js                 # Card catalog and reference card allocation
  reference.js             # Group assembly and tab labels
js/
  utils.js                 # Formatting, escaping, numeric helpers
  state.js                 # Default build and JSON schema
  progression.js           # Base Level scaling and overrides
  ui.js                    # Shared UI components
  storage.js               # Local storage, import validation, saved build view
  equipment.js             # Equipment / cards / enchantments
  stats.js                 # Character totals, matching source deltas and comparison
  character-sheet.js       # Compact Base Stats / Details sheet and edit mode
  awakening.js             # Tier requirements, progress and multiplier
  export.js                # Text and JSON export
  main.js                  # Rendering, events and initialization
scripts/build.mjs          # Generates the offline HTML from the source files
tests/planner.test.mjs     # Node regression checks
dist/
  ROX_SEA_Stats_Generator_V8.2.html
package.json
.github/workflows/build.yml # Validation and release artifact on push
.nojekyll                  # Serve static files as-is with GitHub Pages
CHANGELOG.md
README.md
```

The browser loads ordinary deferred scripts in the exact order listed in index.html.
These are logical modules, not native ES modules: shared top-level declarations
are visible to later scripts. This preserves the original execution model and
allows the online source edition to run directly from a local folder without
a bundler, server or fetch calls. The data lives in JavaScript rather than JSON
so the same reference definitions work in both editions. When adding a file,
add its deferred script tag in dependency order. Avoid duplicate top-level
names. The build tool discovers these tags automatically. Keep main.js last.

## Develop and create a new offline release

Install Node.js 20 or later; Node.js 22 LTS is a suitable choice for the workflow.
No npm dependencies, package installation, API keys or backend are required.

From the VS Code terminal inside the project root:

```sh
npm test
npm run build
npm run check
```

- `npm test` tests the modular and bundled calculations, tab rendering with a DOM shim, snapshot storage, reference comparisons and parity at all 160 Base Levels.
- `npm run build` regenerates the single HTML file in dist/.
- `npm run check` fails if the checked-in release differs from a fresh build.

Edit the source files, not the generated file in dist/. Rebuild after every source edit and commit the regenerated file if you want the offline HTML served by GitHub Pages to stay current.

## GitHub Pages deployment (existing repository)

1. Back up any unique files or repository settings you already have. Export your current ROX builds to JSON before switching.
2. Extract the ZIP and upload the **contents** of this project to your existing repository's root (not the outer ZIP or an extra wrapper folder). Preserve subfolder paths.
3. Replace the root index.html with this version. Old root style.css and script.js are no longer referenced; you can remove them after confirming the new version works.
4. Commit. If Pages is already enabled on main / (root), keep that setting. Otherwise use repository Settings > Pages and choose Deploy from a branch, main, /(root).
5. Your existing project URL should stay the same if the repository name and Pages settings stay the same.

Online app URL pattern:

`https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/`

Direct offline-file URL pattern:

`https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/dist/ROX_SEA_Stats_Generator_V8.2.html`

The included workflow builds and tests the source on main pushes, pull requests or manual runs. The fresh standalone HTML is attached to successful workflow runs as an artifact. It does not deploy Pages or commit dist/ automatically. If you edit only via GitHub's web UI, the Actions artifact is fresh, but the repository's dist/ file remains unchanged until you upload/commit a regenerated file.

### Optional: commit via VS Code / Git

Use your existing cloned repository rather than creating a new one. After copying the extracted files into it, review changes first:

```sh
git status
npm test
npm run build
npm run check
git add .
git commit -m "Upgrade ROX generator to V8.2 hybrid architecture"
git push
```

If using Vercel instead, import the repository as a static site; there is no build step needed to serve the modular root index.html. The standalone release is built separately.

## Calculation assumptions (unchanged from V8.0)

- This is a mathematical planner, not an official ROX combat calculator.
- Base Level 160 is the reference. Target equipment and attribute values use linear scaling; discrete levels are rounded.
- Upgrade Awakening I–V follow the screenshot-derived interpretation; VI–X are partly inferred. Refine and Enchant I, II and X use earlier screenshots; III–IX are estimated. Unknown off-hand enchantments start at zero.
- The matching additive source model adjusts only direct matching deltas; derived stat conversions are not automatic.
- The Awakening multiplier calculator requires a pre-Awakening attribute; do not double-count tooltip bonuses.
- Damage and DPS formulas are not provided.
- Browser-local save storage is not cloud synchronization.

## Updating reference data

For example, to change reference Divinity values, edit data/divinity.js. For Awakening requirements, edit the req(), need(), inferred() and eligibleTier() functions in js/awakening.js, and update tests and the visible assumptions accordingly. For UI-only changes, edit css/style.css. Afterward run the test/build/check commands above.

Version history: see CHANGELOG.md.
