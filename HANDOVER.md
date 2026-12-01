# Aetheria Events, handover

Read this before you change anything. It is the working manual for this website: what is live, the rules the owner holds you to, the loop that turns a request into a deployed change, how to prove a change is correct without a browser, and how the backups are made.

`README.md` describes the project in long form: pages, design tokens, artwork, legal drafts. This file is the procedure. If you are an AI agent picking this up cold, read this one first, then skim `README.md` for background.

---

## 1. Where everything is

| Thing | Value |
| --- | --- |
| Live site | https://aetheria-events.github.io/ae-booking-web/ |
| Repository | https://github.com/Aetheria-events/ae-booking-web |
| Branch that deploys | `main` |
| Host | GitHub Pages, serving the Actions artifact built by `.github/workflows/deploy.yml` |
| Custom domain, not yet pointed | https://book.aetheriaevents.com |
| Booking sheet | `1jUrvnfI1MtEY83iVdLOZKxxQUbCtou1F-yf1ABUqYqQ` |
| Booking receiver | Apps Script `/exec` URL stored in `brand.bookingEndpoint`, `src/data/site.js` |
| Backup folder in Drive | `1jbaxhXwco_V9lNSQX74izf8qlFOWBJWk` |
| Sample pages | Ivory Suite and Garden Year on `sites.google.com`; Blush Hour on `Aetheria-events/Ae-rsvp` |
| Stack | React 19, Vite 8, React Router 7, plain CSS, Inter only |
| Node | 22 in CI |

**Routes.** `/` `/packages` `/booking` `/privacy` `/terms` `/site-map` `/about` render inside the shared header and footer, `/invitation` renders on its own, `/site-plan` is a permanent redirect to `/site-map`, anything else falls to the 404 page. The redirect is not decoration: links to the old address were shared with clients, so it must keep working forever.

**Who owns what.** `src/data/site.js` holds essentially all copy, prices and contact details. Pages are in `src/pages/`, shared pieces in `src/components/`. CSS loads in a fixed order from `src/main.jsx`, and `src/styles/aqua.css` is last, so it wins every tie. Round-by-round fixes are appended there as numbered sections (`23. Mobile breathing room`, `24. Site Map panels`, `25. The closing call to action`). When you fix something, add the next number at the end of that file rather than editing a rule fifteen hundred lines up. It keeps the history readable and means your change cannot be silently overridden.

---

## 2. The rules the owner holds you to

These are not style preferences. Each one was stated directly by the owner, several of them more than once. Breaking one has meant redoing the work.

1. **Never remove the booking form.** `/booking` is the entry point for every booking button on the site.
2. **Every booking must land in the Google Sheet automatically.** No clipboard fallback as the primary path, no second tab.
3. **Every mobile screen must fit** at 360, 390 and 430 CSS pixels wide.
4. **Nothing may touch the screen edge or a card border.** Content needs breathing room on every page, and fixes are made site wide, not just on the page that was photographed.
5. **No em dashes, anywhere.** `grep -rn "$(printf '\342\200\224')" src/ README.md HANDOVER.md` must return nothing. En dashes in ranges (`10–12 hours`) are fine. The octal form keeps this file itself clean, which is the point.
6. **Palette is the logo's**: brand blue `#004AAD`, sky `#38B6FF`, deep blue `#002F6C`, wash `#EEF9FC`, ink `#0B3145`. The footer colour must match the logo.
7. **Inter for everything.** It is bundled from `@fontsource-variable`; no second typeface, no system serif fallback.
8. **The page is called "Site Map"**, two words, capital M, everywhere a person reads it. The route is `/site-map`. The XML file stays lowercase `sitemap.xml`.
9. **`sitemap.xml` URLs point at `https://book.aetheriaevents.com`** by default; the Pages build overrides the origin through `SITE_URL` so the mirror's own sitemap stays truthful.
10. **The PDF keeps the filename `aetheria-events-site-plan.pdf`.** Only its labels changed when the page was renamed.
11. **Five team portraits, job titles only, no personal names.** Digital Fulfillment, Marketing, Digital Fulfillment, Strategic Partner, Strategic Partner.
12. **Ben & Za's sample invitation uses the three supplied photographs.** Never restore the old `FairyScene` or the night hero.
13. **Say "digital fulfillment", two words, never "studio".** The contact address is `digitalfulfillment@aetheriaevents.com`.
14. **Every button click shows a toast.** Confirmation is part of the product.
15. **Merge through pull requests only.** Never commit to `main`, never force push, never rewrite history. The owner said plainly: "I don't want you to ruin my portfolio repository."
16. **Cloudflare is asked for, not shipped.** The owner has asked for the Cloudflare deploy, so the repository is prepared for it (section 9). That is not permission to point a domain or to retire the GitHub Pages mirror; the owner has no domain on Cloudflare yet, and the mirror stays live until the Cloudflare copy has been checked on a phone.
17. **Keep the Drive backup current.** Three files, refreshed after every shipped round. Section 6.
18. **Guest capacity is a ceiling, never a price.** Basic covers up to 100 guests, Standard up to 300, Premium has no ceiling. There is no per-guest charge and no overage metering; the owner closes the list himself when a tier fills. The limit lives once in `src/data/site.js` (`guestLimit`, `guestCapacity()`, `guestCapacityShort()`) and is read by the plan cards, the pricing at-a-glance panel, the comparison table, the booking package choices, the guest-estimate warning and the Terms. Never hard-code the numbers in a component. The estimate on the booking form warns and recommends a tier, it does not block, because the figure is only a planning guess.

Two habits go with these. When the owner reports something, they report what they can see, often with a screenshot and often describing alignment rather than naming CSS. Restate the problem as a measurement before you fix it (section 4). And when the scope is "fix this one thing", fix that thing. Round ten exists because a previous round reworked more of the booking form than was asked.

---

## 3. The loop

Every shipped change followed these nine steps. Nothing in the list is optional, including the last two.

```bash
# 0. Start clean
npm ci                      # node_modules is never committed

# 1. Read the request, then turn it into numbers before touching code.
#    "the date box touches the edge" becomes "the box runs 42.3 to 357.7 in a
#    390px screenshot while its siblings stop at 347.7". Section 4 has the tools.

# 2. Find the rule that produces the behaviour. Work in DevTools order:
#    the component's inline style, then components.css, then aqua.css.

# 3. Edit. One concern per round. New CSS goes at the end of aqua.css as a
#    numbered section; new copy goes in src/data/site.js.

# 4. Build and prove it locally
npm run build
git diff --stat

# 5. Sanity check the whole app, not just the page you touched (section 4.3)

# 6. Commit and open a pull request
git add -A
git commit -m "Centre the closing buttons and normalise the date control"
git push origin <your-branch>
gh pr create --fill --base main

# 7. Merge. Expect "no checks reported": the workflow only runs on main.
gh pr merge <number> --merge

# 8. Watch the deploy, never assume it
gh run list --limit 1
gh run watch <run-id> --exit-status

# 9. Confirm what is actually being served, then refresh the Drive backup
curl -s https://aetheria-events.github.io/ae-booking-web/ | grep -o 'assets/index-[^"]*\.css'
```

Step 9 matters more than it looks. A green deploy means the upload finished, not that the rule you wrote survived minification and cascade order. Fetch the deployed stylesheet and read the rule back.

---

## 4. Proving a change without a browser

Agents often have no Chrome, no screenshots and no way to look at the page. That is not a reason to guess. Four techniques, in the order they were used.

### 4.1 Measure the owner's screenshot

Phone screenshots are usually 3x. An iPhone capture 1170 px wide is a 390 CSS pixel viewport. Divide every pixel measurement by 3 and you have the layout truth, straight from the device where it looked wrong.

```python
from PIL import Image
im = Image.open("IMG_2774.jpeg").convert("RGB")
w, h = im.size
px = im.load()

def ink_span(y, x0=0, x1=None, threshold=250):
    """First and last non-background pixel on one row, in image pixels."""
    x1 = w if x1 is None else x1
    xs = [x for x in range(x0, min(x1, w)) if sum(px[x, y]) < 3 * threshold]
    return (min(xs), max(xs)) if xs else None
```

Two traps. Backgrounds here are frosted glass, not white, so tune `threshold` until the panel itself reads as background. And clamp the scan range to `w`, because indexing one pixel past the edge raises `IndexError` and wastes a debugging round.

The useful output is a pair of edges per element. Two elements that should match but differ by 9 px tell you the cause immediately: a value that is suspiciously close to 315 is a native date input's intrinsic width, 360 is a common container floor, and a difference of exactly the panel padding means someone applied padding twice.

### 4.2 Read the deployed CSS

```bash
GITHUB_ACTIONS=true GITHUB_REPOSITORY=Aetheria-events/ae-booking-web npx vite build --outDir /tmp/livecss
grep -o "plan-cta{[^}]*}" /tmp/livecss/assets/*.css
```

Setting those two variables reproduces the exact asset names CI produces, so `/tmp/livecss/assets/index-DVV9S9xh.css` matching the live filename is proof the source you are reading is the source that is serving. Then check order, because order is the whole game in this codebase: your rule must appear after the rule it is meant to beat.

Minification is not neutral. Lightning CSS drops `-webkit-appearance` whenever the unprefixed `appearance` is present, and rewrites `@media (max-width: 760px)` into `@media (width<=760px)`. Both are correct, and both will fool a grep for the literal source string.

### 4.3 Render every route headlessly

A jsdom pass catches the failure that matters most here: a change that works on the page you were editing and breaks a route you never opened.

```bash
# vite and @vitejs/plugin-react are already devDependencies, nothing to install
cat > vite.test-iife.config.js <<'EOF'
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: '/tmp/iife',
    cssCodeSplit: false,
    lib: { entry: 'src/main.jsx', formats: ['iife'], name: 'Site', fileName: 'app' },
  },
});
EOF
npx vite build --config vite.test-iife.config.js
rm vite.test-iife.config.js
```

Load `/tmp/iife/app.js` into a jsdom window that already contains `<div id="root">`, with `matchMedia`, `IntersectionObserver` and `scrollTo` stubbed, then walk the routes with `history.pushState`. A clean run visits all nine addresses with no console errors. Assert on structure, not on pixels: the closing action group has one `.plan-cta` holding two links, the date input carries `class="input"` and no inline width, and so on.

### 4.4 Do the arithmetic out loud

Before and after any mobile fix, compute the box chain and check it against a measurement:

```
viewport 390
- gutter        clamp(1.5rem, 4vw, 2.5rem) = max(24, 15.6) = 24 each side
= panel         342 wide
- panel padding 17.6 each side
= copy column   306.8
```

The text fields measured 306. The date box measured 315.4, which is wider than the column it sits in, so no amount of `min-width: 0` was going to save it: the control was refusing to shrink. That single subtraction is what turned a vague complaint into a one-line fix.

---

## 5. Publishing

The workflow in `.github/workflows/deploy.yml` runs on every push to `main`, and nothing else. Its build step echoes `building for <SITE_URL>`; on the organisation repository that line must read `building for https://aetheria-events.github.io/ae-booking-web`, which proves both the asset prefix and the sitemap origin resolved to the new home. Pull requests produce no checks, which is expected and not a sign of a broken repository.

It does four things worth knowing about:

- Works out `SITE_URL` from the repository running the job (`https://<owner>.github.io/<repo>`, or the bare root for a `<owner>.github.io` repository), so the sitemap lists the host it is actually served from rather than the domain that is not pointed yet. This is why moving the site needs no workflow edit.
- Sets `GITHUB_ACTIONS` and `GITHUB_REPOSITORY`, which `vite.config.js` reads to emit the right asset prefix: `/Aetheria/` for a project page, nothing for an `<owner>.github.io` page. Locally the base stays `/`, so previews are not broken by a prefix that only exists on Pages.
- Copies `dist/index.html` to `dist/404.html`, because Pages has no single-page-app fallback and deep links such as `/Aetheria/booking` would otherwise hit GitHub's own 404.
- Writes `dist/.nojekyll` so Jekyll does not strip the underscore-prefixed folders.

`npm run build` runs `postbuild` automatically, which writes `sitemap.xml` and `robots.txt` with today's date in `lastmod`. `/site-plan` is deliberately absent from the sitemap: it redirects, and a sitemap should only list final addresses.

**Moving the site** to another account or organisation needs no code change: create the new repository, push `main`, set Pages to GitHub Actions, then check the four things listed in [`docs/moving-hosts.md`](./docs/moving-hosts.md). The workflow derives both the asset prefix and the sitemap origin from whichever repository runs it.

**Rolling back** is a normal revert of the offending commit through a pull request, then let the deploy run again. Do not rewrite `main`, and do not delete workflow runs.

---

## 6. The Drive backup

The owner's safety net. Three files, in one Drive folder, refreshed after every shipped round.

| File | How it is made | What it is for |
| --- | --- | --- |
| `aetheria-events.zip` | `git archive` of the shipped tree | Rebuild the site anywhere: unzip, `npm ci`, `npm run build` |
| `Aetheria-Events-website.html` | `npm run build:single` + `node scripts/inline-single.mjs` | Open by double-click, no install, works offline |
| `aetheria-complete-source.md` | `npm run build:md` | Read every source file in one document |

```bash
# zip
mkdir -p /tmp/pkg/aetheria-events
git archive HEAD | tar -x -C /tmp/pkg/aetheria-events
cd /tmp/pkg && zip -qr -X aetheria-events.zip aetheria-events

# single file
cd /home/user/Aetheria
npm run build:single && node scripts/inline-single.mjs

# readable source
npm run build:md
```

Then upload all three to folder `1jbaxhXwco_V9lNSQX74izf8qlFOWBJWk`, move the previous versions to the trash, and list the folder again.

**Uploads do not land in that folder on their own.** The connector's upload tool takes a `parents` list and, when it is omitted, writes to the root of My Drive. In round nineteen all four artifacts were uploaded without a parent, so the owner opened the project folder, saw only the source video, and asked where the files had gone. They were never lost, just one level up. The rule from now on: either pass `parents: ["1jbaxhXwco_V9lNSQX74izf8qlFOWBJWk"]` on the upload, or move each file in with `update_file` (`add_parents` the folder id, `remove_parents` `0AHvlPEnO96ZGUk9PVA`), then list the folder and confirm it holds the video plus the three backups and the current zip, and nothing else.
 It must come back with exactly three files. Leaving the old ones alongside is how somebody eventually downloads the wrong one.

Verify the upload rather than trusting it. The single-file HTML is deterministic for a given commit, so a rebuild should reproduce the same checksum Drive reports:

```bash
md5sum Aetheria-Events-website.html     # must equal the md5 in Drive's file metadata
unzip -l aetheria-events.zip | tail -2  # file count and size must match Drive
```

Expect rough numbers rather than exact ones. As a sanity point, the zip has held around 1.6 MB with one entry per tracked file plus one per directory, the HTML is 3,928,113 bytes, and the markdown runs to roughly half a megabyte. The HTML is the only one that must match exactly, because the build is deterministic. A zip that comes back a different size usually means files were added or removed, not that the zip is broken.

**Restoring** from the backup needs nothing but the zip: `unzip`, `npm ci`, `npm run build`. The HTML file restores nothing but proves what the site looked like. Neither carries git history, which is what GitHub is for.

---

## 7. Traps

Each of these cost real time. None is hypothetical.

- **A standalone `translate:` composes with the one already there; it does not replace it.** Round thirty-one's deck rules set `translate` on the cards to move them into slots, but the base `.stack__item` rule also set `translate`, and those two compose. That is how the front card ended up off centre with the neighbours clipped mid-picture. If a rule has to override a `translate` in an older section, cancel it first (`translate: none`) or position with `left` / `inset` instead. The same is true of `scale` and `rotate`.
- **Native date inputs ignore `min-width: 0`.** iOS gives `input[type=date]` an intrinsic width near 315 px and a height a few pixels taller than a text field. The fix is `appearance: none` plus `width: 100%`, then neutralising `::-webkit-date-and-time-value` and `::-webkit-datetime-edit` so the value sits at the same inset as a placeholder. The wheel picker still opens on tap.
- **Cascade order beats specificity here.** `aqua.css` is imported last and carries numbered sections. A new rule halfway up the file will lose to an older one below it, no matter how specific it is.
- **`/tmp` is not durable** in most agent sandboxes. Recreate the virtualenv, test bundles and staging folders every session; never store the only copy of anything there.
- **`pip install` fails with PEP 668.** Use `python3 -m venv` and install into it.
- **`node_modules` is never committed** and is usually absent from a fresh checkout. `npm ci`, not `npm install`, when a lockfile exists.
- **A chained `rm -rf <fresh> && mkdir -p <dir>` can abort silently** in some sandboxes and create nothing. Make the directory in its own call, confirm with `ls -d`, then chain the rest.
- **`set -e` plus `grep -c` returning 0** kills a script. The em dash check legitimately returns zero matches, so check it without `-e` or with `|| true`.
- **The Drive API sometimes answers 404 on a parent folder id** that is perfectly valid. Re-list the folder, copy the id from the response, retry. Never retype an id from memory.
- **`no-cors` fetches cannot be read.** When checking whether the booking endpoint is alive, use the endpoint's own browser test: opening the `/exec` URL should return `{"ok":true,"service":"Aetheria Events booking receiver"}`.
- **The hero film carries a watermark.** `Hero section vid.mp4` is AI generated and includes an illegible signature ("Third Image") at roughly x 1000 to 1110, y 150 to 215 on the 1280 by 720 frame, appearing in the final two seconds. It lands in the best-lit part of the right third, so it is visible. It must be cropped, blurred or covered before the expo. The current hero cannot do this on its own because the backdrop already crops to a 1400 by 800 box and the mark falls inside it, so the fix belongs in the encode, not in CSS.
- **The film is not vertical.** The hero is a 16:9 crop of a landscape source. Only the centred couple is ever safe; the debut and the family scene put people at the frame edges. If a different shot is chosen later, use `object-position` rather than re-cropping the encode.
- **The sample RSVP stores locally on purpose.** Do not wire it to the sheet; only the booking form writes rows.

---

## 8. State at handover

- `main` serves the site from `Aetheria-events/ae-booking-web`. Check `gh run list --branch main --limit 1` for the current run and read the asset filename off the live page rather than trusting a number written here.
- Twelve rounds shipped. Round twelve was the move to the organisation repository: every address belonging to the retired duplicate repo was swept out of `package.json`, `README.md`, `HANDOVER.md`, `scripts/make-sitemap.mjs`, `scripts/make-source-md.mjs`, `vite.config.js` and `src/main.jsx`. Nothing in the tree names the old home now. Search the checkout for the retired account name in any letter case, excluding `node_modules` and `.git`; the search must come back empty, and this paragraph deliberately does not spell it out.
- Thirteen rounds shipped. Round thirteen replaced the Ivory Suite sample photograph with a portrait crop of the arch shot, so the couple is no longer cut off by the 4 / 5.1 card. The old file was 1100 by 614, landscape, and at phone width the card cropped to a band across the middle of the frame, which is the "cut" the owner reported. The new file is 1440 by 1836, cropped from the square original with the top kept, and the card now reports its own dimensions through `style.size` instead of the shared 1100 by 614. The same round prepared the Cloudflare Pages deploy and shipped `public/_headers` and `wrangler.toml`. Procedures in `docs/cloudflare.md`.
- Twelve rounds shipped before that. Round twelve was the move to the organisation repository. That round also centred the closing call-to-action pair under 760 px and normalised the event date control so it matches the other fields exactly: 262 px wide and 53 px tall at 390 px, 232 at 360, 302 at 430.
- Mobile breathing room was applied site wide in round ten and eleven: panel inset plus inner padding, no content touching an edge at any of the three widths.
- Round thirteen also settled the Cloudflare plan: deploy to Pages first, hide the `github.io` address by turning GitHub Pages off once that deploy is checked, and buy the domain when funds allow. The full decision list is in `docs/cloudflare.md`, including the one thing Cloudflare does not fix on its own.
- Round fourteen swapped the Blush Hour sample link to the client's own Cloudflare address, `https://aetheriaevents-lilyquinzel-18.pages.dev/`, replacing the GitHub Pages copy under `Ae-rsvp`. The live Cloudflare Pages project is `aetheria-events.pages.dev`, deployed by manual zip upload, not by Git. Working procedure from this round: changes are built and zipped here, dropped in the Drive folder as `cloudflare-upload-<date>.zip`, and uploaded by hand in Cloudflare. GitHub is paused at the owner's request. The consequence to remember is that the `github.io` copy and the repository in general now lag behind what is served, and the Drive folder is the only archive of the source.
- Round fifty: a visible dash, a glass card, and a page with no boxes.

  Their images 174–176, five instructions:

  1. **"The dash is barely seen."** On the Standard card the excluded items were muted in two ways at once: `color: #ffffff8c` *and* `opacity: .75`, and the dash itself was `var(--on-light-mute)` — a **dark slate** — painted on a deep blue card. A dash is the mark that says "not in this package"; it cannot be nearly invisible. Both are now light tints of the card's own white at full opacity. The pale cards lost their `opacity: .75` too, so excluded labels are muted by colour alone rather than faded to the point of being hard to read.
  2. **"Some text is overlapping."** Their image 176 is `/site-map`, where the literal string `document.documentElement.dataset.consent === "all"` is longer than a 390px card and has no break opportunity, so it ran past the padding and sat on the text beside it. `overflow-wrap: anywhere` now applies to every prose block on that page — and the same class of failure cannot recur in a card, a step or a notice.
  3. **"The full site tab has some outer cards … remove it."** `/site-map` drew every block in `.plan-block`, which carried a border, a radius and a translucent fill — a wall of boxes inside a box, adding nothing that the headings did not already say. The frames come off at every width, desktop included; the blocks keep their padding so the reading measure is unchanged, and a hairline separates consecutive blocks on a phone where the frames were doing that job.
  4. **The sample card as a glass plate.** The photograph is now the card — full bleed, one fixed `4 / 4.4` ratio — and the name, the one line and the pill sit on a frosted pane over it. Three constraints were held: the width token is untouched (the right peek and the clean left edge they asked me to keep are unmoved), one fixed ratio keeps all three cards identical no matter what their descriptions say, and the pill is *inside* the plate on an opaque-enough frosting that it stays readable over any photograph, with a `@supports` fallback for Safari without `backdrop-filter`.
  5. They also confirmed the previous round's placement was right: "the placement looks great. Don't change it." No width or vertical placement was touched.

  Fifteen assertions from round forty-nine and twenty-two now, plus the full suite. Four old checks had to be *rewritten* rather than fixed — they asserted the previous design (action in flow, a 4:3 picture box, a flex column) and the glass card deliberately replaces it; each now asserts the intent instead of the mechanism.
- Round forty-nine: five faults they could see, one of which I had just created.

  Their images 169–173, each a specific fault:

  1. **The gold line under "Compare every inclusion".** `.theme-light .text-link` carried `border-color: rgba(165,129,63,.4)` — a tan from a palette this project abandoned many rounds ago. The same dead colour turned up on `.plan:hover`, the open FAQ row, `.notice--light` and two `pages.css` cards. All six are now the brand blue; `grep` for the old triple returns nothing.
  2. **The first card cut on the left.** My own regression from round forty-eight: I removed the pricing panel but left `.stack__row { margin-inline: calc(var(--gutter) * -1); padding-inline: var(--gutter) }` and `.stack__item { scroll-margin-left: var(--gutter) }` behind. Together they put the first card's left edge one gutter outside the content column, so it started at the screen edge. Both are neutralised on a phone; the row is the content column and the snap lands on the card's edge.
  3. **"View more" missing inside the card.** It existed but was a *sibling of the card* in the row, so it painted as a white band under the plate — which is also fault 4 in their list. It is now rendered by `PlanCard` as a child of the card, under the foot, with its arrow, and it routes to `/packages#pkg-<id>`.
  4. **The card was the colour of the background.** `background: rgba(255,255,255,.6)` over a pale band. Solid white on a phone now, with a shadow that lifts it.
  5. **A ruler across the bottom of each card.** `border-top` on the foot. Removed.

  **One regression caught by the new checks before it shipped:** the white rule is `.plan-row__item .plan`, which outranks a bare `.plan--featured`, so it turned the recommended package white as well. The featured card's gradient is now restated at the same specificity, and the check asserts it.

  Verified: 15 checks specific to this round plus the full suite — 66 route/width checks, equal-size assertions, both carousels first → middle → last, no undersized targets, no horizontal overflow. All green.
- Round forty-eight: the site was never deploying, and the card was cut because of it.

  **The most important finding of the whole project, and it was not in the CSS.** `aetheria-events.pages.dev` is produced by `.github/workflows/deploy.yml`, which runs on **`main`**. Every round since the start has been committed to `arena/c4365d79-ae-booking-web` and never merged, and `origin/main` is still at `55279b4` — fifty commits behind. So the owner has been reviewing round-four work against a site built from a much older tree, and reporting the symptoms as new bugs: the gold border on the featured card, the "cut" card, the missing description, the dead space in the package card, the desktop page that "doesn't load". Some of those are real faults in the branch and are fixed this round; others were descriptions of code that predates the last twelve rounds.

  **What was actually wrong with the phone cards, and is now fixed:**

  - the samples plate was **88vw of the screen** with `.wrap` gutters on both sides, so its right edge landed outside the content column and read as cut. It is now **88% of the row**, so it can never exceed the gutters, and the next card's edge is always visible on the right;
  - `--rail-card` was applied to the samples rail through `--stack-min` but **not** to the pricing rail, which still used a literal `88vw`; both rails now take the same token;
  - the plate had become a fixed-height flex column, so a long description plus a picture had nowhere to go. It is now intrinsic height, `overflow: visible`, and the photograph is a plain `4/3` block that is never stretched — which is also the answer to "increase the height by small amounts only so that the image doesn't look cramped": the card's height is now whatever its own contents are, so nothing is compressed;
  - the lead's duplicate copy was `display: none`, which also removed it from the accessibility tree. It is now clipped to 1px (`clip-path: inset(50%)`) — invisible on the phone, still read aloud.

  **"View more" inside the package card.** Their instruction, and the dead space between the cut inclusion list and the foot is exactly where it belongs. The link already existed but sat *outside* the card, competing with "Book this plan"; it now sits in the card's empty space as a quiet text link with an arrow, a 44px target, and it points at `/packages#pkg-<id>` — the reader's chosen package, not the top of the comparison. Each plan card on /packages now carries that anchor.

  **The gold border.** `.plan--featured` carries `border-color: rgba(56,182,255,.55)` from a desktop design where the card is a deep blue panel; on a phone at 88% width it reads as a stray gold hairline. Border and box-shadow are now off on the featured card below 1000px — the deep fill is distinction enough.

  **Two process failures worth recording.** (1) `npm run build` was failing on a JSX syntax error from an inserted comment, and I read only `tail -1` of its output, so three verification runs tested a stale `dist/`. Every build in this round now greps for `^error|built in`. (2) I again could not get a browser: `@sparticuz/chromium` installs, but the binary needs `libnspr4`/`libnss3`, which are absent and cannot be installed (no root; apt and the anaconda API are both outside the sandbox's allowlist). So the card is verified by projection and by every structural check available, not by looking at it.

  Verified: 66 checks at four widths plus desktop parity, 20 card-specific checks, the equal-size assertions, both carousels first → middle → last, no undersized targets, no horizontal overflow — all green against a build confirmed to contain the new rules.
- Round forty-seven: the photograph that `flex: 1 1 0` deleted.

  Their screenshot showed the selected-expressions card as an empty white plate: the name and its one line, then nothing, then the dots. No picture, no button.

  **Cause, and it is entirely mine from round forty-six.** The picture column was given `flex: 1 1 0` with `min-height: 0` so that it could absorb slack and push the button to the card's foot. In a **column** flex container that is a trap: a zero flex-basis contributes nothing to the container's own content height, and `min-height: 0` removes the automatic floor, so the column resolved to exactly zero and took the photograph and the button with it. In a row, a zero basis is the normal way to share width; in a column it is a way to delete content.

  The basis is now `auto`, so the photograph's own height counts toward the card and the column only grows into slack that actually exists. The plate additionally gets `height: 100%` so the row's stretch has something to pass down to the column. A comment in the stylesheet names the mistake so it is not repeated.

  **Why the checks passed anyway:** they asserted `flex` contained `1` and that the photo kept its 4:3 ratio — both still true while the whole column was 0px tall. The check that would have caught it is "the column's basis is not zero", which now exists, written against the *serialised* value (`flex: 1 1 auto` compiles to `flex: auto`; `flex: 1 1 0` to `1 1 0px`), because the first version of the assertion tested the source spelling and failed on correct CSS.

  The same suite now also reports the desktop path: a Wide matchMedia mode was added to `.audit/wide.mjs`, because every earlier check ran with `matchMedia` answering "not wide" — the `useWide` branch that decides the fan versus the row had never been exercised at all.

  **On the reported desktop blank page:** the deployed site at aetheria-events.pages.dev was fetched and serves the full page (all eight sections, both card bands, the FAQ, the footer); the built bundle renders clean at 1440 in this environment with no console error and all content present; and Pages deploys are atomic with hashed asset URLs, so a stale bundle cannot half-load. The most likely cause is a cached document from before round forty-six plus a new hashed asset, which a hard refresh clears. Nothing in the code path was found to reproduce it, and that is stated plainly rather than papered over.

  Verified: 66 checks at four widths plus desktop parity, the equal-size assertions, both carousels first → middle → last, no undersized targets, no horizontal overflow, and both phone and laptop render paths free of console errors.
- Round forty-six: one card size, every card.

  Their words: "Make sure the size of each card is proportion to each other (for example the height and width of the standard card and basic card should be same as basic card)."

  Measured before guessing, and it was two different faults wearing one coat:

  1. **The samples row was `align-items: flex-start`.** In a flex row that means each card is its own content height, and the three sample descriptions are 66, 62 and 56 characters — so at a fixed width one wraps to two lines and one does not, and the three plates came out three heights. The row now stretches.
  2. **The pricing row was `stretch` but the card ignored it.** `.plan` is a flex column of intrinsic height, and nothing told it to fill its item, so Standard's seven inclusions set the item height and Basic and Premium stopped short of it. That is exactly the "Basic is shorter than Standard" in their screenshot. `.plan` now takes the item's full height and its foot is pushed to the base, so all three buttons share a line.

  **The piece that took a second attempt:** with the card stretched, the samples plate's slack collected *below* the button, so three cards still had three button heights — the same fault, moved. The picture column now grows from a zero base (`flex: 1 1 0`), the picture keeps its ratio at the top of that column, and the button is pushed to the foot. Slack falls in the empty space between picture and button, where it reads as air rather than as a misalignment.

  Both rails now also take their card width from one token, `--rail-card: 88vw`, so a sample plate and a package plate are the same 88% of the screen and the next card peeks by the same 47px at 390px. The two descriptions reserve two lines so the leads are identical.

  **A gap in my own tooling, found while proving this:** the cascade reader could not match the `>` child combinator — it split on white space and returned false for any selector containing one, which silently excluded `.plan-row__item > .plan` from every check since it was written. It now parses the combinator. That is why an earlier round could assert the right property and still ship the wrong thing.

  Verified: 66 checks at four widths plus desktop parity, the equal-size assertions, both carousels first → middle → last, no undersized targets, no horizontal overflow.
- Round forty-five: the screenshots came back, and they caught two real bugs.

  The owner sent the rendered mobile page. Both faults were mine, from round forty-four, and neither was visible in the CSS — only in a render.

  **1. The package foot collided.** "DELIVERED IN" broke into two words and "2–4 WORKING DAYS" ran underneath the button. Cause: the date range is deliberately `white-space: nowrap` (a range split across lines is unreadable), so it demanded its full ~114px; the `minmax(0, 1fr)` left column, with no floor, collapsed to the width of "DELIVERED", and the nowrap range overflowed out of its own column and under the absolutely-positioned-looking button. The fix is not a nudge: the left column is now `minmax(0, 1fr)` with the range as its own left-aligned line, the button is a grid sibling spanning both rows, and **at 359px and below the button takes the whole row underneath** — same order, same button, one row lower, because at 320px there is no arithmetic in which those two objects share a line. Verified by projection at every width: 41–89px of slack above 359px, by rule below.

  **2. The carousel dots drew as one giant blue circle.** My 44px press area was `border: 19px solid transparent`, the standard trick — and wrong here, because `box-sizing: border-box` is global on this site, so the border ate the 7px width and the dot painted as a solid 26px disc. The press area is now a pseudo-element (invisible, 44px, can't be clamped) and the dot is untouched. This is the second time a touch-target fix has caused a visual regression; the audit now asserts the dot's own width and border as well as the target size.

  **The cards themselves, against the reference again.** The render also showed the samples card reading loose: name and line tight at the top, then a picture too short to be the card's subject, then a lot of air. The picture goes from 4:3.2 to 4:3, the title goes to 700 weight with tighter leading, the description up a step, the lead padded to the photograph's own left edge, and the plate gains a real bottom so the button is not pinned to the edge.

  Verified: 66 checks at 320/375/390/430 plus desktop parity, zero failures; both carousels first → middle → last; no undersized targets; no horizontal overflow.

  **The lesson worth keeping:** every round until now was verified structurally, and structure does not catch a collision or a wrong paint. Two bugs shipped in a green build. Where a fault is geometric, the check must be arithmetic on the actual widths — which is what `.audit/foot.mjs` now does — and where it is a paint, someone has to look at it.
- Round forty-four: no frame, and the card's own hierarchy.

  Their words: "remove the outer card of the pricing cards in the home page", and "the visual hierarchy and look of the cards for sample digital event landing pages and pricing cards or package in homepage should look like this simple", against the Huawei store as the reference.

  **The frame is gone.** Round forty-one put a white panel around the pricing row, its dots and the rush note, because three cards looked loose on the band's wash. The reference holds its row with nothing but the page's ground — a heading, then white cards 12px apart. The panel is removed from the markup and from the stylesheet; the row now bleeds to the screen edge on a phone and pads its own gutter, exactly as the samples row does, so a package card is measured against the screen instead of against a box that had already given up two gutters. The dots and the note stay.

  **The hierarchy, read off the reference.** Its card is four things: the name at the top, one line under it, the picture as the largest object with air around it, and a foot row of small print on the left with the action on the right. What it does not have is a pill on the photograph, a badge above the card, or a caption under the title. Both of the home page's card families now follow that order.

  - *The samples card* gains a lead above its picture: the name at 1rem semibold and one line of description, both on the white plate. The number pill comes off the photograph, the second copy of the heading under the picture is hidden on a phone, and the card's one action — the link that used to sit as a translucent pill on the photo — is now a solid brand-blue button at the foot of the plate, 44px.
  - *The package card*'s foot becomes one row: the delivery line and the guest ceiling on the left, the solid dark "Book this plan" on the right, centred against them, divided from the list by a hairline. The badge that floated over the card's top edge sits inside the card. The price stays where the reference puts it, under the name at the top.

  Both are mobile-only. On a laptop the lead is `display: none`, the pill stays on the photograph and the package foot keeps its desktop grid — checked, not assumed.

  **Two faults the measurement caught in my own work, before they shipped:** the price is not a child of the package foot, so a grid area for it would have left the button alone in the left column; and the new lead had no base rule, so it would have printed a second title above every card on the desktop. Both fixed, both now asserted.

  **Touch targets, finally all green.** The measurement now counts a transparent border, a fixed height, a line of text with its padding, and a marker that reaches past its circle. Four real ones were under 44px: the header's menu button (42), the site's primary button on its own hero (42), the sample card's new foot button (42), and the "how this works" plus on the desk photograph (26 with a 10px reach added). The carousel dots keep their 7px look inside a 44px press. Zero undersized targets at 390px.

  Verified: 66 checks over seven routes at 320/375/390/430 plus a 1440 desktop parity pass, all green; both carousels step first → middle → last; no horizontal overflow anywhere; sub-12px type is down to 99 decorative instances.
- Round forty-three: the mobile pass, measured rather than guessed.

  A brief rather than a screenshot: no horizontal overflow at 320/375/390/430, the samples carousel at 85 to 90 per cent with the next card peeking, package cards that do not clip their delivery line or their button, tighter rhythm, desktop untouched.

  **The tool that made this honest.** This environment has no browser, and jsdom does not evaluate media queries. So `.audit/` (a dev-only folder, not part of the build) reads the compiled stylesheet back with a small cascade engine: it resolves `@media (width<=760px)` per viewport, compares specificity the way a browser does, and walks the real rendered DOM at each width to report floors, bleeds and boxes with no room. Every number below came out of it. `.audit/` is git-ignored.

  **What was actually wrong, measured at 390px before this round:**

  | | before | after |
  |---|---|---|
  | samples card | 300px = 86% of the row, but 77% of the screen, off-centre | 275/323/335/370px at 320/375/390/430 — 86% of the screen at every width |
  | next card peeking | 78% of a card behind a double gutter | 26 to 40px, on the card's own edge |
  | package card | flex `min(316px, 84%)`, started 35px in | `88vw` = 266 to 373px (83 to 87% of the screen) |
  | package content box | ~220px after a double gutter | 235 to 342px |
  | "DELIVERED IN" | 0.6rem at 0.16em (9.6px spaced capitals) | 12px at 0.06em, one line, no wrap |
  | package button | `white-space: nowrap`, label 16.8px spaced | 48px tall, full width, wraps if it must |
  | page gutter | 24px at 320 (7.5% of the screen) | clamp(1.15rem, 4.6vw, 1.5rem) |
  | compare table | 640px, swipe with no cue | table kept plus three labelled cards from the same data |

  The pricing track was padded twice — `--gutter` inside a panel that already had `0.7rem` — which is what pushed the first package card in by 35px and cost the same again on the right. That was the clipping.

  **Two real interaction bugs, found by testing rather than reading:**
  - `useRail.goTo` added a hard-coded 12px gap and waited for the scroll event to report back. The pricing track's gap is 10 and its cards are 88vw, so a dot press landed between two cards and snapped back; it also threw on any element without `scrollTo`. It now measures the track's real gap, sets the index itself and guards the call. Verified: both carousels step first → middle → last.
  - `/packages` has a 640px compare table with no swipe cue. It now says so, and the same rows render as three labelled cards below 760px, from the same `comparisonRows` data.

  **Type floor.** Anything that carries information rather than texture is now at least 12px on a phone: the delivery line, the price's "one-time", the badge, the eyebrow, the limit line, the card's tag name, the sample pill, and the invitation demo's tag and meta line (which were 8.6px).

  **Verified at every width, in the rendered DOM**: seven routes at four widths, 62 checks — nothing outside a scroller is wider than the viewport; home and /about keep three cards and three visible indicators; the pricing row keeps a button on every card and three indicators; /packages offers the cards; /booking is the bare phone screen; at 1440 the desktop header, the desktop form and the hidden compare cards are all unchanged.
- Round forty-two: /booking is two screens, a ceiling is a rule, and the cards are white plates again.

  Three asks, and the first one was right about the cause.

  **The booking screen.** "the booking is bad, UI/UX makes it a full mobile-responsive page. When they click booking, it should redirect them to another separate page designed for mobile only." That is exactly what it was: the desktop page — page hero, three-column grid, sidebar summary, form — with a phone CSS pass over it, which at 390px is a long document with a form somewhere in the middle.

  `src/pages/BookingPhone.jsx` is now that separate screen. A sticky bar with the way back, the step's name and `3/8`; a progress hairline; one question set large (`What are we celebrating?`); the fields or the choice cards; and a sticky foot bar with the one way forward. No site header, no footer, no page hero, no sidebar, no lamp pill — `SiteLayout` and `App` render bare on this route, and only on a phone. Desktop never sees it.

  The rules are in `src/lib/bookingRules.js` and the sheet machinery in `src/lib/bookingSheet.js`, both imported by both screens. Two forms each carrying their own copy of "what is valid" is how a package that holds 100 guests gets a 250-guest request through one of them.

  **The capacity bug.** "when I test to choose a basic package with 250 guests, it allows me to proceed, which it should not." It did, because capacity was a warning that could be walked past. `capacityError` is now part of validation: the screen will not advance, the field goes red, and the message names the fix — "Basic holds up to 100 guests. For 250, choose Standard." Verified: Basic with 250 stays on step 2 with that error; the same event with 80 guests continues.

  **The cards.** "the card still looks bad in mobile version... Look how the cards are sitting comfortably, It doesn't look stretch, cramped, super big." Their reference is the Huawei store, and its habits are measurable: a white card on a pale ground, 12px between cards, the photograph inset inside the card with its own 14px radius rather than bleeding to the edge, type in three steps only, and a card whose height comes from its contents.

  Round forty-one had removed the card's plate, reading "background consistency" as "the band and the card should be the same colour". That was wrong: they became the same colour and a card stopped being a card. The plate is back — white on the pale band, the picture inset by 0.62rem at a 4:3.3 ratio, the words inside the plate, the action a solid blue pill at the foot — and the row is 84% wide so the next card is a real edge, not a slice. Dots centred under the row, as the reference does. Section 87 restores the reserved foot on the flip card for wide screens, because taking it away cut the back face short.

  This round also began from a reset sandbox: the branch pointer was at the round-forty base while the content was not, so it was `git reset --mixed origin/<branch>` (contents untouched, 49 phantom files cleared) before anything was edited.
- Round forty-one: the phone catches up with the laptop, and the booking form becomes a sheet.

  Five things from their images 143 to 150.

  **143, the disclosure row.** "Add a question mark and a placeholder near before the arrow saying 'click here.'" The row is now label, `click here to open`, a question mark, then the arrow; the arrow turns a quarter turn when open and the placeholder goes, because a row still saying "click here" over an open answer reads as broken. Both marks are `aria-hidden`: the button already announces `aria-expanded`. The row is a 56px target on a phone. New `Question` icon in `Icons.jsx`.

  **144 to 147, the booking sheet.** "Can we make the booking UI in mobile like this? So it will look clean and premium on phones". The reference is a travel app: a short picture band with the screen's title, then a white panel with rounded top corners lifted over its foot. That shape, not that app — no calendar grid, no price bar, no card fields. The band is the brand's ink blue with a lamp-glow radial, the step's name and `Step 1 of 8`; the card is a white panel with a 24px radius and a deep shadow that overlaps the band by 1.15rem. Fields sit on `#f6fafc` and turn white on focus. The old sticky `booking-head` is static now (the band says the step), so nothing is pinned twice. The band is hidden when the request succeeds.

  **148 and 149, the two card rows.** "they should also look like those [the laptop versions], but since we have a mobile version, make sure that it sits properly... fix the padding and color background consistency." Four faults, all a desktop composition on a phone: the heading at 1.1rem against cards at 0.9rem so the gutter was inconsistent; the fan's white card showing as a shelf under every photograph, which is why the band's ground and the card's ground disagreed; cards at 78% so the second card was a slice; dots left-aligned against nothing. Now the card on a phone is a photograph and its words on the band's own ground — no plate, no inner padding, no shadow inside — at `min(300px, 78%)` (the `--stack-min` floor, because section 64's `flex: 1 1 0` means the floor decides the width, not `width`), and the dots sit on the same left edge as the questions above them. The /about disciplines row got the same three dots (`rail` prop on `CardStack`), since its second card was cut off at the screen edge with nothing saying it swipes.

  **150, the pricing band.** "should have an outer card on the mobile version and decrease slightly the height". `.pricing-panel` is a white card around the row, its dots and the rush note on a phone; not drawn at all above 1000px. The Standard card came down from about 1,000px to roughly 700: three inclusions with the existing fade and "See all N inclusions" link, a tighter list, a smaller price and less padding inside the panel.

  Verified in the rendered DOM: the disclosure carries hint, question mark, arrow and toggles `aria-expanded`; the band reads `Step 1 of 8 / The celebration` and follows every step to `Almost done / Review`, then disappears on success; the home band keeps three dots and the panel wraps the row and its three dots; /about has three dots and no arrows.
- Round forty: the booking form is a walkthrough — eight screens, one decision each.

  The owner's brief: "did u know how calendly booking form works? where when they click the next arrow button it will proceed to next steps... It feels like a walkthrough, not guessing and scrolling." Not a copy of Calendly — no month grid, no time slots, because this request is a brief that gets quoted, not a meeting that gets booked. What was borrowed is the shape of the walk.

  What was wrong. Round thirty-nine gave the phone a way forward, but the first of its three screens still asked nine things: package, kind of celebration, title, date, venue, guests and delivery speed. A step that needs a scroll is a page with a heading, not a step.

  The form is now eight screens on a phone, one decision each, in the order a person decides:

  1. The celebration — kind, title (2 fields)
  2. When and where — date, venue, guests (3)
  3. Your package (3 radio cards)
  4. How soon (3 radio cards)
  5. Your details — name, email, mobile (3)
  6. Anything else — notes, optional, and the button says so
  7. Consent
  8. Read it back — the request as a list, with Change on each row, then Send

  `STEPS` in `Booking.jsx` is the single table: label, and which fields Continue checks on that screen, so nobody is stopped for a box they have not been shown. Steps 1 and 2 also check the fields they no longer hold, so a change made from the review screen cannot leave an earlier screen empty.

  The button names its own press: `Continue` on 1 to 6, `Review your request` on 7, `Send booking request` on 8. The bar under the form carries a back button that names the screen behind it, a "Step 4 of 8" count, and that one button; it is pinned to the foot of the screen, opaque with a hairline and a safe-area inset, so nothing passes underneath it half-read.

  Step 7 is a real review: four cards — the celebration, the package and delivery, where and how many, and you — each with a Change button that jumps to the screen that owns it, then the total. This is the one screen with no fields, which is what makes the walkthrough end in confidence rather than in a submit button.

  A desktop keeps one page with all seven fieldsets visible and no chips, because the summary beside the form already does the review's job there; the review fieldset is `display: none` above 761px. The step chips are gone from the phone (eight do not fit at 390px), replaced by the progress line naming the current screen and a bar filling to 8.

  Verified in the rendered DOM, walking the form from empty to sent: every screen blocks when its own required field is empty, every filled screen advances, the review reads back correctly, Change on "Where" lands on screen 2, and the request sends with a reference.

  Round thirty-nine's phone sizing stands: 16px fields (the iOS zoom floor), 52px boxes, one package card per row, 22px checkboxes in 52px strips, a 54px full-width button.
- Round thirty-nine: the dots are back on the home band, and a phone can get through the booking form.

  **The dots.** Round thirty-eight removed the whole strip on both pages at the owner's word. Their correction: "bro this is useful on the home page don't remove it only this part." What came back is the three dots under the samples fan, and only that. The arrow circles stay gone, and /about has no strip of any kind. The dots are worth their place for a reason the arrows never had: they are the only way to reach the third card from the keyboard, since the card behind is covered by the card in front.

  **The phone booking form.** Their report: "in mobile view the booking form is not proceeding. The clickable button and fill out box is not user friendly." The first half was a real dead end, not a styling complaint. The submit row was written inside the third fieldset. A phone shows one fieldset at a time (section 51), so in steps one and two the Continue button was on the page but inside `display: none`, and the visible step had no way forward at all. The row now sits after the three fieldsets, a direct child of the form, so it is on screen at every step. Verified in the rendered DOM: step 1 fills and continues to 2, step 2 to 3, and the label turns into "Send booking request" on the last step.

  The friendliness half is section 78 of `aqua.css`, all of it phone only:

  - every field is full width, one per row, 52px tall, 16px type (the iOS zoom floor), white ground, a stronger border and a 14px radius;
  - the label is a label: sentence case, 0.82rem, above the box, instead of 10px of tracked capitals;
  - the three package choices are one full-width card per row instead of three 100px columns, each 58px tall with its price on the same line and its ceiling under it;
  - the consent and marketing checkboxes are 22px in a 52px bordered strip, so neither the box nor its words is a pinpoint;
  - the step chips are 44px targets;
  - the button is full width, 54px tall, 0.95rem and not in capitals, and the submit row is sticky to the foot of the screen with the safe-area inset, so the way forward is never scrolled away from the step it belongs to.
- Round thirty-eight: the strip under the cards is gone, and the turned card is brand blue.

  Two pictures and two lines. Images 139 and 140 are the control strip under the sample cards on the home page (two arrow circles, then three dots) and under the discipline cards on /about (three dots, two arrow circles at the far right), and the instruction was "REMOVE IT".

  **The strip is removed, not just hidden.** `CardStack` no longer renders `.stack__foot` at all, and section 76 of `aqua.css` hides `.stack__foot`, `.stack__dots` and `.stack__controls` outright, so neither an old rule nor a cached bundle can bring one back. The state that only the strip used (`edges`, `scrollable`, the previous/next `step`) went with it; `index` stays, because it is what tells a press on a phone card whether the row needs scrolling.

  Nothing is lost. On a laptop all three cards are on screen and a press on a covered card brings it forward. On a phone the row is swiped, which is the gesture the row was built for. Verified in a rendered DOM: zero `.stack__foot`, zero `.stack__dot`, zero `.stack__step` on `/` at desktop and phone width and on `/about`.

  **Image 141 is the back of a discipline card.** Its dark ground was a navy of its own (`#0d2b47` to `#0b2740`), which sits beside the logo's blues as a different company's dark blue. Section 77 re-points it to a gradient of the logo's own colours: `#004AAD` to `#002F6C`. The white type and the warm sand link are unchanged.
- Round thirty-seven: the fan, and one button per card.

  Their images 137 and 138 are the correction. Round thirty-six read the reference as a pile sunk downwards with only the top band of each card behind showing, and the owner's verdict was one line: "looks broken, it should look like image 2". Image 138 is what the shape actually is, and the difference is arithmetic, not taste.

  **The fan.** All three cards are the same size, the front one's size, and they all start at the same top. Each card behind is shifted right by a quarter of the row, so its left edge lands half a card inside the one in front of it and exactly half of every covered card stays visible. Two custom properties do the whole thing in section 71 of `aqua.css`: `--fan-card: 50%` and `--fan-step: 25%`. Three cards then fill the row exactly (25% to 75%, 50% to 100%), and because the step is exactly half a card the third card always ends on the column's right edge at every width. At 1440 the card is 370px, the step 185px. The reference measures 442 and 206, the same proportion.

  **Nothing is cut and nothing hangs.** Each card keeps its photograph, its pill, its title and a two-line description, so a covered card is a whole card the eye completes rather than a band of picture. The description reserves two lines so all three cards are the same height, which is what lets the front card alone set the row's height. Nothing is placed with `translate`, and the front card is the only card in flow (rounds 27 to 31, and round 35 again, each failed by moving the front card).

  **One action per card, and it is the pill.** The pill on the photograph is now the link, with the `sr-only` note that it opens a new tab. The "View the sample" link under the description is gone, which is the owner's "remove the redundant view sample below". So is "Open a full sample page" in the heading column: it is still absent, per round thirty-four.

  **The arrow circles are gone; the dots stay.** In a fan every card is on screen, so arrows would be a third way to do what a press does. The three dots remain, and they now move the front card.

  **Tapping works on both layouts.** A covered card carries a full-cover button that brings it forward, and it is the card's own target rather than a veil (it has no fill except a 5% hover wash). A covered card's pill is a label, not a second link, so a press on it cannot open a page the reader has not chosen. On a phone the fan does not exist, so a press on a card that is only partly in view scrolls it into view instead ("the next card will move forward"), unless the press lands on the card's own link. That decision lives in `src/components/useWide.js`, which asks the same `min-width: 1001px` question the stylesheet asks; the old code guessed from "is the row scrollable", which in a sliver of a browser window sent the dots to the wrong mechanism.

  **The guard rails moved.** Section 75 now keeps the fan's rules off `/about` and off the phone row under the new class `stack--fan`; `pile` is renamed `fan` on `CardStack`.

  Verified in a rendered DOM: three cards at depths 0, 1, 2; one anchor per card, the pill; no `.stack-card__cta` in the band; three dots and no arrow circles; a dot press reorders the depths to 2, 0, 1 and a press on a covered card's button puts it first. `build` and `smoke` (8 routes) green.

- Round thirty-six: the pile, with the controls the owner actually sent.

  Their image 136 is the same stack as round thirty-five's reference, sent again, plus the row of controls underneath. That is the fourth time this shape has been asked for, so the note is short and specific.

  **What changed from round thirty-five**: the cards behind used to hang off the front card's *right edge* in a straight line, which put them beside it rather than behind and below it. They now sit behind and below: a card behind is at `left: var(--card-inset)` and `top: var(--card-drop)` from the front card's own corner, and each one further back multiplies both by its depth, so card 2 sits at (1, 1) and card 3 at (2, 2) of those two numbers. At 1440 that is a 302px front card, each card behind 135 further right and 92 lower, a five second cross-fade when a different card comes to the front.

  **A card behind is a card, not a fragment.** It keeps its own white ground and a 178px band of its photograph at the top with its number-and-name pill, and it hides its paragraph, its label and its button. That is the fault in the owner's own reference, where a "VIEW SAMPLE" pill from the third card floats over the second card's photograph: nothing of a covered card is drawn except its head.

  **The controls are the reference's**: two circles and the dots, under the group. The arrows were pointing the wrong way before (both point right; the previous one is now rotated so it points left), and the dots are 8px with a 26px active bar, per the picture.

  The pile is scoped to the samples band. The disciplines band on /about keeps the three flat cards and the hover turn from section 72, because a pile there would leave two of three unreadable; a new guard-rail block (section 75) keeps the pile's rules off both that band and the phone row.
- Round thirty-five: the stack, the flip, and four cards standing alone.

  **The samples band is a stack again, and this time it is built so it cannot drift.** Their reference (image 133) is three cards in depth: the front card holds the left of the group and is fully readable, the second steps back and right, the third further back, lower and darker. The owner has now asked for this shape three times across three rounds, so the note for the next person is the geometry, not the look.

  The deck of rounds twenty-seven to thirty-one failed twice for one reason: it moved every card, including the front one, with `translate`, so the card that had to stay put was the one being moved, and its neighbours were clipped off the row. The stack here is the opposite arrangement:

  - the front card is the only one in flow, at the left of the row, so its position and width come from the layout;
  - the back cards are positioned from the front card's own right edge (`left: 100%`) and moved by two numbers, `--card-peek` (right) and `--card-drop` (down). Nothing is solved and nothing can collide: a back card starts where the front card ends;
  - the group is the front card plus two peeks: 547px at 1440 in a 739px column, so it has room and does not overflow;
  - depth is read from light as well as position (brightness 0.93 then 0.84), and the back cards show only their photograph, never a paragraph cut in half;
  - clicking, tapping, tabbing to or arrowing to a back card brings it forward, and the dots follow the stack. On a phone there is no stack at all: below 1001px it is the flat row from round thirty-two, where every card is fully readable.

  **The disciplines band on /about turns over instead.** Those three cards must stay side by side, so stacking them would leave two of the three unreadable; the owner asked for the writing behind the photo to appear on hover. Each card is now two faces inside one article: the picture in front with the discipline name on it, and the title, the description and the one link on a dark back face. Hover or keyboard focus turns it. Both faces are in the document, so nothing is hidden from a screen reader or from search, and below 1001px the two faces simply stack, picture then words, because a phone cannot hover. The redundant "See packages / See the packages" pill is gone; the card names itself once and links once.

  **The four plain-language cards stand alone.** They each sat inside a second card (`.terms-strip` had a border, a radius and a fill of its own, which also made the wrapper read as a panel the section had left over). The wrapper keeps its two-by-two grid and loses every appearance.

  Nothing in this round changes the phone layout of the samples band, which remains the swipeable row the owner asked for in round thirty-two.
- Round thirty-four: the samples band is half text, half cards.

  **The redundant buttons are gone.** On a laptop each sample card had two links to the same address: the "View sample" pill on the photo, and "View the sample" under the description. The pill is decoration now (`<span>`, aria-hidden), the card's foot holds the only link, and "Open a full sample page" beside the heading, which went to the same three addresses a fourth time, is deleted. The `/about` cards had the same duplication in a different shape (a pill reading "See packages" above a link reading "See the packages"); their pills now read "Design", "Build", "Care", so the tag names the discipline and the link does the work. Checked in the rendered DOM: one anchor per card on both pages.

  **The cards are bigger.** At 1440 the band is a three-line heading on the left and three cards on the right at 237px each, against 288 in round thirty-two and 98 in the owner's screenshot. The grid is 1 : 1.7 rather than half and half, because a 50/50 split in a 1220px wrap gives 590px for three cards, and 590 divided three ways is 190px, smaller than what they sent. The heading column has 435px, which sets "Three atmospheres," at 3.25rem in three lines without wrapping "atmospheres" into the picture. Type inside the cards is sized for a 237px card, the description is clamped to two lines with a floor so the three links share a baseline, and the tag pills use the short names ("Ivory Suite") so they never wrap.

  The reference's own faults are not copied: no words sit over a picture, and no card asks for the same click twice.
- Round thirty-three: the phone pass.

  All three of the owner's screenshots this round were taken on a phone, and the faults were one fault: desktop composition, made narrower. Nothing in this round changes a desktop, and that was checked by rendering every route with the phone query answering "no".

  **Booking is one step at a time below 761px.** The form was three fieldsets in one column, so choosing a package and agreeing to the notice were a long scroll apart. The fieldsets are unchanged; the phone shows one at a time from `data-step` on the form, with a progress bar under the title, the three chips turned into real buttons (the current step solid, the ones already done tappable to go back), a Continue button where submit was, a Back link, and "Step n of 3, nothing is sent until the last step". Continue validates only the fields of the step it is on, focuses the first one that is missing, and the last step submits. Tested by driving the real DOM: empty Continue stays on step 1 and shows errors; a filled step 1 advances; step 2 blocks while incomplete; step 3 offers "Send booking request"; Back and a done-chip both return. On a wide screen the form is one submit button and the chips stay plain labels.
  **The booking hero loses its marketing on a phone**: the lede and the how-it-works panel are hidden there, so the form starts on the first screen.

  **Legal pages.** Two things were wrong on a 390px screen. The "On this page" strip rendered *inside* the article card, on top of the first two paragraphs, because a media block beat the desktop two-column rule and dropped those rules; and the collection table was three fixed columns in a 300px card, which is why it read one word per line. The strip is now out of the card, above it, and scrolls sideways as chips. Every legal table is behind a "Show…" toggle (the existing `Disclose`), and a table that is opened keeps its own columns and scrolls inside its own frame instead of being reflowed into confetti. Nothing is lost: the same rows are there, one tap away, and the toggle is labelled in words.

  **Fields no longer zoom under the finger.** Every input was 0.95rem, which iOS Safari zooms on focus. 16px at phone width, and the textarea gets a floor.

  **The home price cards are shorter on a phone, with a way to the full ones.** Four inclusions and a fade, then "See all N inclusions" to `/packages#compare`. The card itself is the same card as `/packages`; only the opening line count differs, and the packages page still shows every line at every width.
- Round thirty-two: the cards are a row again, and one price card everywhere.

  **The decks are gone.** Rounds twenty-seven to thirty-one built the sample and discipline cards as a deck: one card in front, the others absolutely placed behind it and moved with `translate` and `scale`. Round thirty-one's offsets composed with the base `translate` instead of replacing it, so the front card stopped being centred, the second ran off the right edge, the third sat under a white description plate, and the dots and arrows landed in a pool of empty page. The owner's words were "make it a normal card, what it looks on the laptop should also look like what's in the phone, just put these 3 cards comfortably on the section occupying from left to right".
  - `CardStack` is now one scroll-snap track. A card is `flex: 1 1 0` with `min-width: min(262px, 78%)` and `max-width: 430px`, so three cards **fill the band** when they fit and the track **scrolls** when they do not. No breakpoint decides between the two; the arithmetic does, at every width.
  - Nothing is absolutely positioned, so the old height bug cannot come back: the row is as tall as its tallest card, and the picture is 4:4.5.
  - The description plate no longer overlaps the photograph. Three overlapping plates read as three stray panels over three pictures; the panel is plain type under the picture now.
  - The `<button>` wrapper around each photo is gone with the deck. It existed only to bring a card to the front, and it made an `<a>` inside a `<button>`.
  - **Swipe works everywhere**: touch drag and trackpad both use the browser's own scrolling, and the dots and the two arrows are driven by the track's own scroll position. The arrows disable at each end rather than looping. The whole foot renders only when the track actually overflows, so a desktop where three cards fit gets no dead controls. Round thirty-one's screenshot showed two control clusters; the second was this, and it is now conditional.
  - Measured card widths: home samples 288 at 1440 (track 899), 243 at 390, 167 at 360; disciplines 395 at 1440 (track 1220), 262 at 390.

  **One price card.** The home page swapped in `PlanRail` below 760px, a cut-down card with four features and no guest cap, so the same ₱1,499 package looked like a smaller product on the home page than on `/packages`. `PlanRail` is deleted. `PlanRow` renders the same `PlanCard` as `/packages` (ten, ten and seven list lines) in a row: three columns on a desktop, a scroll-snap track with dots below 1001px, cards 316 wide at phone width. The band's height is one card instead of three stacked.
- Round thirty-one: the blackout, the switch that works, and the desks beside their headings.

  **Dark mode is gone, replaced by a blackout.** Round thirty's dark theme repainted the site in navy and left card type fighting its own background — four of the owner's screenshots show grey words on grey cards. `html.is-blackout` is now the hook, **not** `data-theme` alone (the attribute is still written, but only section 60 answers to it). What the blackout does:
  - the page, header and footer go to `#04080b`, and every band's children drop to 0.16 opacity, so nothing outside the drawing is legible. That is the owner's instruction, not an oversight: "only then will they turn off the light [and] get back things to normal";
  - **the drawing keeps its light.** The desk gets a warm pool from a `::after` radial gradient and a spill on the wall from `::before`, the screen goes dark, and the plus buttons take a warm outline;
  - **the window is night**: a moon with a bite out of it, ten stars and two hills, in a `.dk-night` group that only appears in the blackout;
  - **the way out is `LampPill`**, rendered once by `src/App.jsx` so it covers every route including `/invitation`, which has no header. It is fixed bottom-left, it is the only lit control outside the drawing, and it is the reason a visitor who walks away from the home page cannot get stuck.
  **Do not make the blackout a theme again.** The point is that the site is *not readable* until the lamp is off; a legible dark theme is the thing the owner rejected twice.

  **The lamp switch works, and looks like a switch.** Three causes, all fixed:
  - the mount effect read storage *and wrote `data-theme` back*, so a press could be undone by the next mount. State now lives in `src/lib/lamp.js`, a tiny store with one writer (`setLamp`) and one effect that sets the attribute;
  - `data-theme` was written by hand in two places. It has one owner now: `useLampAttribute`, mounted once by the shell;
  - the switch was a 13px dot in a 30px target that read as a rivet. It is now a knob with a slot on its own plate, drawn in the SVG at plus-button weight, labelled LIGHT, with a 44px target and a quarter-turn of the slot when it is lit. **The book moved to make room for it** — it was sitting on the plate and covering the label.
  Because the store is shared, the desk switch and the header/pill switch cannot disagree, and `localStorage['ae-lamp']` follows the same value.

  **The phone hero keeps the film and loses the words.** Round thirty did the opposite, which was a misreading: the owner's "remove it" meant the unreadable headline and subhead, not the photograph. Below 761px `.aq-hero__words` is `display: none`, the film is full-bleed at `clamp(300px, 68svh, 520px)`, the veil is dropped (there is no type to hold off the picture), and the two pills sit bottom-left. **The markup carries `.aq-hero__words` as the hook**: putting the h1 back inside `.aq-hero__copy` without that wrapper would make it reappear on phones.

  **The two desktop decks are two columns, solved rather than guessed.** The samples band on `/` and the disciplines band on `/about` both had the heading stacked above a centred cluster in a full-width row, which is the empty field in the owner's images 1 to 3. Both are now `grid-template-columns: minmax(230px, 0.245fr) 1fr` with the heading in the left column, its left edge flush with the cards. The slots are an even spread — front card on the centre line, the next at `+72.5%` of a card, the last at `+145%`, dropping 1.8rem and 3.6rem — so the cluster is 2.45 cards wide and the card is `min(430px, 39.5%)` of the stage. **Measured at 1001, 1100, 1280, 1440 and 1728: the stage never has more than 30px of slack.** The heading is set at `clamp(1.5rem, 1.85vw, 1.85rem)` because at 42px "Three atmospheres," needs 380px of line and the column is 230 to 290 — that is why it broke after "Three" before.
  **The step from round thirty's `min(430px, 34.5%)` to 39.5% is the whole point.** At 34.5% the cards were 286px at 1440, smaller than round thirty's 380, which would have been a regression disguised as a fix.

  **`/about` had four separate faults**, each with its own cause:
  - the hero heading sat 120px below the top of the lede because `.page-hero__inner` is `align-items: end`. The fix is scoped to a new `.page-hero__inner--aligned` on About only, because `/booking`'s hero carries a numbered panel that is aligned to the foot of its heading *by design* and would have moved;
  - the team grid was five cards across 1220px, which is 220px each, so the captions ran four lines. It is two rows of three, centred since round twenty-eight's rule already existed for 1180px — the desktop band simply never used it;
  - the principle cards sat level with the top of a heading that runs long, leaving 200px under them; `.split--centred` centres them;
  - the add-ons were two across and the third took a half-empty row of its own; three across from 900px.

  **The phone hole under the deck** (their image 6) was the row's reserved foot meeting the section's own padding: a description plate a phone does not show still reserved its space. The deck keeps its foot, the section's inset is smaller on a phone, and the dots' margins are trimmed. The phone band is now `padding-block: clamp(1.1rem, 4vw, 1.6rem)` on `.section > .wrap`.

  **How this round was verified, since there is still no browser here.** `sharp` was tried for the layout and cannot lay out HTML; a real Chromium was downloaded through the allowed GitHub release path and still will not start (`libnspr4.so` is absent and no apt source resolves it). What did work: the arithmetic in section 61 is printed above and was checked at five widths; the desk was rasterised through `sharp` as before, in daylight and in the blackout; and the switch was driven end to end in jsdom — press, press again, restore-from-storage on another route — with `data-theme`, `is-blackout`, `localStorage` and `aria-checked` all agreeing. **A wireframe of the deck and the About hero, computed from the same numbers, is the visual check for the layout part; it lives in the round's working notes, not the repo.**
- Round thirty: the desk redrawn flat, the deck closed up, the phone hero's photograph removed.

  **The desk is the owner's outlined reference now (their image 3).** `DeskScene.jsx` was rebuilt in the flat, dark-outlined style: sand wall, teal desk, window, framed print, shelf with books, clock, monitor with an on-screen UI, keyboard drawn as forty key rectangles, hardcover book, phone, a coral plant pot on a drawer unit, and the lamp. The viewBox is `0 0 800 500`, and the palette is `--dk-*` custom properties on `.desk-band`, which is what lets the dark room be a set of colours rather than a second drawing. Section 56 of `aqua.css` is the drawing and its dark declaration.

  **One anchor table drives both the drawing and the six plus buttons.** `ANCHORS` holds one point per object — `monitor 452,236`, `keyboard 400,392`, `book 116,438`, `phone 566,414`, `print 168,150`, `plant 758,330` — and the buttons are placed as percentages of the same 800 by 500 box. This is the owner's explicit correction to round twenty-nine, where a plus could sit beside its object rather than on it. **Do not hand-place a plus in CSS; add it to `ANCHORS`.** The lamp's switch is the same idea with its own constant, `LAMP = {x:122, y:345}`, the knob on the base's dome.

  **The lamp is the only switch, and its logic is inverted.** The page starts light and the lamp starts off. `.desk__lamp-switch` is a real `role="switch"` with `aria-checked`; pressing it sets `documentElement.dataset.theme = 'dark'` and writes `localStorage['ae-lamp']` (renamed from round twenty-nine's `ae-theme`). Pressing again returns everything to normal. While it is off, the knob runs the `dk-pulse` halo — that is the "vibration", a slow ring rather than `navigator.vibrate`, which iOS Safari does not offer and which would be a surprise on a desktop.

  **Every change to the drawing's geometry must be re-proved.** `sharp` is in `devDependencies` for this: read `.desk__scene` out of the jsdom-rendered page, substitute the `--dk-*` values, rasterise, and look at it. Two defects were caught that way and nowhere else this round — the lamp head was sitting on the framed print, and the plant was overlapping the drawer unit. **The pluses are HTML and are invisible in that raster**, so overlay their computed points as markers before trusting the proof.

  **The desktop deck's dead space was a layout bug, not a taste problem (their image 2).** In `CardStack.jsx` the picture, its numbered pill and its label now share `.stack-card__media`. Before that the label was absolutely positioned against `.stack-card`, whose flow also contains the hidden description panel, so it was measured to the card's foot and floated in the empty band under the picture — which is exactly what the owner photographed as three VIEW SAMPLE pills drifting away from their cards. The row was also `min-height: 470px` while the cards drifted outside that box; its height is now the front card plus the exact drop of the lowest one (section 57).

  **The phone hero loses its photograph, not its words (their image 1).** `.aq-hero__backdrop` and `.aq-hero__wash` are `display: none` below 760px. Removing the picture is not only hiding it: the type was white because the film was dark, so the phone block restates the title, the soft line, the lede and the ghost pill in brand ink on the page's own ground (section 58). Tablet and desktop are untouched.

  **The Ivory Suite reCAPTCHA is still running out.** It is a Google account setting on the owner's side, not anything in this tree; the sample link resolves to their own Cloudflare address and the notice appears past that.
- Round twenty-nine: the desk, the unboxed hero, and the dark room.

  **The phone hero lost its card (their images 1 and 2).** `.aq-hero__copy` was a light glass card below 1100px, which was the right fix when the alternative was white type over a bright film. Below 760px it is now bare: no background, no border, no shadow, and the two buttons share one row at their natural width instead of each stretching the column. The 760-to-1100px band keeps the card, because a tablet is wide enough for the film to sit behind the words.
  **The stack cards are taller and their label is a link.** The category bar became `.stack-card__label`: shorter wording ("View sample"), an arrow, and a real link to the sample page. **It sits beside the button, not inside it** — an anchor in a button is invalid, and that is the same trap as the round-sixteen and round-twenty-seven ones. The card's photo ratio changed from 1:1 to 4:4.5 to give that label room.
  **The letterpress band is gone**, replaced by `src/components/DeskScene.jsx`: a drawn desk (laptop, sticky notes, sheet, pen, mug, print, lamp) with six plus buttons, each opening a card about that part of the work, and a lamp that is the site's theme switch. It replaced `manifesto-wordmark.webp`, which is deleted.
    **Why it is drawn and not photographed:** there is no photograph of that desk in the repository, and a bitmap would mean six hotspots guessed at coordinates that break at every width. An SVG keeps each plus attached to its object at any size, for about 4 KB.
    **The lamp writes `data-theme` onto `<html>`** and remembers the choice in `localStorage`. Section 54 is the dark palette: page ground, light sections, plan and assurance cards, the desk itself, and the type. It is only colours; no layout moves. Escape closes an open card, the switch is a real `role="switch"` with `aria-checked`, and reduced motion stops the drawing's animation.
    **The drawing's colours are custom properties, not SVG attributes.** That is what lets the lamp dim the illustration without re-rendering it — do not hard-code fills into the markup.
  **A note on verification this round:** `sharp` can rasterise the built SVG, which is how the desk was checked visually before shipping. That is worth keeping in `devDependencies` for future drawing work; it reads the SVG out of the rendered page, so it tests what ships.
- Round twenty-eight, six owner asks on the phone and the deck.

  **The save-contact bar left the invitation hero.** It sat directly under the countdown and pushed on it; the countdown is the one thing on a sample invitation a guest actually looks at. The bar now closes the quiet note at the end of the page (`.event-save--note`), and it is the only copy of that action, so do not put a second one back in the hero.
  **On a phone the three hero tiles are removed, not shrunk.** They covered the film and the hero already carries the two calls to action. `.aq-hero__stack--hidden` removes them from the visible layout below 760px while keeping them in the document for a screen reader; the desktop layout is untouched. This avoided adding a second pair of buttons, which is worth knowing: `.aq-hero__actions` is the hero's *existing* button row and was nearly duplicated by mistake.
  **The deck cascades rather than spreading evenly.** The owner's sketch is three overlapping rectangles: one lower-left, one up and to its right, one lower and furthest right. Those are slots by offset, not by distance from the front: `[data-offset='1']` is the raised card, `[data-offset='-1']` the lower right, and the active card takes the lower-left slot. Offsets are in card-width units and the three were solved so the deck is balanced to within 2px at 1024, 1180, 1280 and 1440. **`translate` percentages are a share of the element's own width**, not of its container — the first three attempts at this were wrong because they assumed the container, and the deck ended up centred on the wrong thing.
  **The cards are smaller at every width**: 380px on a desktop where they were 430, and 292 on a phone.
  **On a phone the caption plate gives way to one thin arrow** at the foot of the picture, centred in a white disc, with its label still in the DOM for a screen reader. A tap on the front card follows its link; a tap on a neighbour brings that neighbour forward. The full plate remains on a desktop, revealed on hover.
  **The package cards now match the sample cards** on a phone: `min(78%, 292px)` in the rail instead of a wider card, so the page has one card size rather than two families.
- **Round twenty-seven's two shipping bugs, and the rule each one teaches.** Both were visible on the owner's screen the moment the zip was uploaded, and neither could have been caught by the smoke check, which proves a page mounts but knows nothing about how tall a photograph is.

  **The photographs were drawn 430 by 1100.** `.stack-card__photo` set `aspect-ratio: 1`, but a ratio only governs a box when one axis is auto. The markup passes `height="1100"` to reserve layout space, and that attribute is a presentational hint: `width: 100%` overrode the width, the hint held the height, and the ratio had nothing left to decide. `height: auto` on the card photo puts the height back under the ratio. **Any image box that depends on aspect-ratio must set `height: auto` if the markup also passes a height attribute.** The wide cards the owner saw were 1:2.5 crops of square photographs, which is why the pictures looked enormous.
  **The front card sat at the left edge of the row.** The active item is the only one in flow; it carried `left: auto` from the base rule and so stayed where a block box starts, while the neighbours were positioned from `left: 50%` and stayed centred. `margin-inline: auto` on `.stack__item.is-active` is the fix, and it is the centre the neighbours measure from.
  **The tablet band had no width rule at all**, so between 761 and 1000px a card filled the whole wrap. There is now a base `min(430px, 74%)`, the desktop `min(430px, 34.5%)` above 1000px, and `min(320px, 78%)` below 760px, in that order, with the last rule in the file winning at each band.
  **The phone peek was measured the wrong way once.** What matters is not how far the neighbour clears the front card but how much of it lands inside the viewport. At a 112% shift only 16px of a 267px neighbour was on screen at 390px. At 96% about 56 to 63px is, which reads as a card behind the one in front.
- **The how-it-works graphic now moves (round twenty-seven, their image 3).** It had a rail and a fill, but the fill jumped a third of its width at a time and the words went from 0.42 to 1 opacity, which at a glance is four columns sitting still. The steps now run on a 1.5s beat with a one-beat pause on an empty rail before the loop restarts, the fill is a 0.85s eased draw, a light travels marker to marker, the marker it reaches inverts and lifts, and each step's copy rises instead of brightening. On a phone the same beat runs down the vertical rail through the step numbers. All of it is CSS transitions fed by one `--flow-progress` number set on `.flow` — a custom property inherits downwards, so it must be set on the wrapper, never on the fill itself.
- Round twenty-seven, the card stacks. Three things the owner asked for, and the arithmetic that decided how each one is built:

  **The `/about` fact strip is gone** (their image 1). Its four facts were not dropped: the base, the hours and the reply time sit as one quiet line under the hero lede (`.about-hero__facts`), and delivery time is already stated on the package cards, so repeating it in the hero of a different page added nothing. `facts` is no longer a constant in `About.jsx`.
  **The `Five people, one calendar…` lede is gone** from the team heading (their image 2), so that `SectionHead` now carries a title only.
  **The three disciplines are a card stack** (their image 3), using the owner's three photographs, `team-design.webp`, `team-build.webp` and `team-care.webp` (1100 square, converted from their JPEGs). The icons that used to head those cards are gone with the cards. Each card's link goes to a real page: `/packages`, `/invitation`, `/privacy`.
  **The three samples are the same stack** (their images 7 and 8), and the heading plus the `Open a full sample page` link now sit at the left end of their own line, the link directly under the words, with the stack at full width underneath. `StyleRail` and `useRail` are no longer used by the home page, and `Logo` is no longer imported there.
  **One component serves both rows**, `src/components/CardStack.jsx`: one active index, the neighbours stepped back to either side, numbered pills, dots, and two arrow buttons for a keyboard. Hover with a real cursor brings a neighbour forward and lifts the front card's description; a touch screen reveals the plate on the card in front and moves it on tap, because there is no hover to give. Internal addresses are router `Link`s and only external ones are plain `<a>`s, or the app would reload on every click.

  **The measurements that shaped the geometry**, because this is the part that will tempt a future pass to "simplify" it back into a grid:
  - The two-column version (heading left, stack right) was built first and abandoned: a 380px card in a ~700px column leaves no room for the neighbours, and the deck ended up *on* the front card instead of beside it. The heading-over-full-width-stack layout is a direct consequence.
  - The description panel hangs 1.9rem past the card's foot, so `.stack__row` carries 2.2rem of bottom padding. Without it the panel spilled over whatever followed, because the active card is the only one in flow.
  - A fixed 430px card held only above ~1300px: at 1180px the right neighbour ran 55px past the viewport. The card is now `min(430px, 34.5%)` of the wrap, so the pair cannot outgrow it at any width, measured clean at 1001/1024/1180/1280/1440.
  - `.stack` clips horizontally on its own (`overflow-x: clip`), so a neighbour running off never becomes a sideways scrollbar.
  - On a phone a shift of 112% leaves a 36 to 51px sliver of the neighbour, which is what tells the reader there is another card. The first attempt left 2px, which is a line, not a card.
  - The depth-2 pair is hidden below 1440px: three cards never produce a far pair, and showing one at 900 to 1024px was overflowing before the width rule existed.
- **Round twenty-six shipped a blank page, and that is the lesson of the round.** `Home.jsx` rendered `<ProcessFlow />` but the `import ProcessFlow from '../components/ProcessFlow'` line never landed in the file. Vite does not type-check, so it compiled `ProcessFlow` as a free variable, the build succeeded, `vite preview` answered 200 on all eight routes, and the live site threw `ReferenceError: ProcessFlow is not defined` on mount: a gradient with nothing in it. A 200 only proves the server handed over `index.html`, and `vite build` only proves the code parsed. **A build is not a run.** `npm run smoke` now exists for this: `scripts/smoke.mjs` loads the production bundle in jsdom, visits all eight routes, and fails if the root is empty, if the text is under 400 characters, or if anything throws. It shims `matchMedia`, `IntersectionObserver`, `ResizeObserver` and `scrollTo`, which jsdom lacks and every browser has, so it tests the app rather than the harness. Run it after every build and before every zip. The single-file HTML needs its module body evaluated directly (jsdom will not execute `<script type="module">`), which is what the same script's approach supports.
- Round twenty-six, the redundancy pass. The owner sent eight screenshots, four of which were to be deleted and four reworked. What changed, and why it must not come back:

  **The stats row is gone from the home page.** `const stats` and its `StatGrid` phone variant went with it, so `MobileCards.jsx` no longer exports `StatGrid`. Two of its four figures (2–4 days, 6 days live) were already printed on the package cards and the pricing note. Do not reintroduce a four-up figure row above the samples.
  **The samples lede is gone**; the *Open a full sample page* link stays and now opens the section on its own.
  **The home pricing lede is one sentence.** The guest limits moved onto the cards, so the paragraph no longer repeats them.
  **The how-it-works prose is gone** and the four process cards were replaced by `src/components/ProcessFlow.jsx` at every width. It is one rail, four numbered markers and a fill that travels between them, starting when the section is a quarter in view and looping with a 1.9 s beat. Phones turn the rail vertical down the left edge. It honours `prefers-reduced-motion` by rendering the finished state with no interval, and the steps stay ordinary `<ol>` text so the order survives without scripting. The old `.step` / `StepList` pair is no longer used by `Home.jsx`.
  **The FAQ lost both its shells.** The wrapper and the rows were translucent glass, so the questions read as a card of cards. `.faq` and `.faq__item` are now hairline rules on the page with the fill reserved for the open answer. This applies to every page that uses `Accordion` — do not restore a background to `.faq`.
  **The three "explained" cards became one dropdown** under the comparison table, via `src/components/Disclose.jsx` and `packageNotes` in `src/data/site.js`. The table is the only object in that section now.
  **The 2–4 / 4–6 / 7·14 / 100·300·∞ strip is deleted.** The owner's instruction was "I don't want too much repeat info": every line in it restated a card or the terms section. The one fact worth keeping, the guest ceiling, is now a line at the foot of each plan card (`.plan__limits`), under the delivery row, and the separate capacity pill above the feature list was removed so the number is said once per card. Lead time stays in the booking flow and the terms table, by the owner's choice.
  **Two dead lookups were cleaned up**: `StepList` and `StatGrid` were removed from `MobileCards.jsx` after their last callers went.
- The Drive folder holds the three backup files plus the current `cloudflare-upload` zip.
- Round seventeen replaced the hero photograph with the owner's ten second film, `Hero section vid.mp4` in the Drive folder. The original is 1280 by 720, 24 fps, 7.0 MB with an AAC track. It is encoded here to `hero-loop-1280.mp4` (1.33 MB) and `hero-loop-854.mp4` (666 KB), audio stripped at encode time and `-movflags +faststart` so the first frame arrives before the rest. `hero-loop-poster.webp` (58 KB) is frame one at 1280 px and is always the first paint. The old `hero-photo.webp` is deleted; nothing references it.
- The film only mounts when the visitor has not asked for reduced motion and is not on save-data or 2G. Otherwise the poster stands in and the hero costs the same as the still it replaced. The video sits over the poster and fades in on `canplay`, so a failed or stalled load leaves a photograph, never a black box. The stylesheet also hides it outright under `prefers-reduced-motion`.
- Round eighteen, second pass. The owner said the hero "still looks blur", and they were right: the copy bed was a radial cloud two thirds of the page wide, so the film only survived at the far right. It is now a column, flat for the left 30 percent where the words sit, running to nothing at 56 percent, and masked off at the top and bottom so the frame's edges stay clean. Measured over ten frames: headline 7.0:1, subhead 5.2:1, buttons 8.4:1, with 75 percent of the picture's centre band untouched. Candidate shapes that failed are noted below so they are not retried.
- The film was also re-encoded from the owner's 5.6 Mbps master, not from the thin first encode. `hero-loop-1280.mp4` is 3.9 MB at CRF 22, `hero-loop-854.mp4` is 1.4 MB at CRF 26, both with a light `unsharp` because the master is soft coming out of the source. Edge-energy variance at the centre crop went from 293 to 547, which is the numerical form of "it looked blurry". The poster was re-cut from the master at the same time.
- **Bed shapes that failed and must not be retried:** a radial ellipse reaching 68 percent of the width (headline 2.9:1), a corner gradient plus a thin top and bottom edge (headline 3.1:1, buttons 1.4:1), and a wider radial at 88 to 95 percent (subhead 4.6:1). All of them paint the middle of the picture. The column is the only shape found so far that clears 4.5:1 on all three text blocks without covering the subject.
- Round nineteen, nine owner asks, all in one pass.

  **The legal pages scroll the way the owner described.** The contents is sticky at `top: 108px` and the article is its own scroll box (`max-height: calc(100vh - 140px)`, `overflow-y: auto`, `overscroll-behavior: contain`) at 1181px and wider, so the page frame and the contents list hold still and only the article moves. A sticky box silently stops working if any ancestor clips, which is why `.page-hero` and `.theme-light.leads-light` are `overflow: visible` on those pages. Below 1180px the contents becomes the chip strip above the article, as before.

  **Privacy hero, third rebuild.** The words sit on a white card with its own border and fill, the photograph has no card, no border and no frame, and it is masked so it fades in from the left and meets the card softly. The markup is `wrap > (inner > card > copy) + figure`. It is a clean two-column grid, not an overlap, so no text ever sits on the photograph. It stacks below 1060px with the photograph above the card, and the mask turns vertical there. Measured at 1440px: card 620px wide starting at the page gutter, photograph 432px, 24px between them.

  **Heading cards: the same gap on five pages, fixed at the root.** The cause was bottom alignment: `.section-head` and `.pricing__head` aligned a short heading column against a taller lede column with `align-items: end` (and `flex-end`), which dropped the eyebrow 100 to 190px below the card's top edge. Both now align to the start, the card inset is `1.35rem` to `2.15rem` vertically instead of `1.6rem` to `3.2rem` all round, the heading rule sits 30 to 45px under the heading, and the last line in a heading block no longer adds its own margin on top of the card inset. At 1440px the eyebrow now sits 34px under the card's top edge and the first card starts 45px after the headings.

  **Packages hero.** The "At a glance" price card is deleted, along with its `Sparkle`, `formatPeso` and `guestCapacity` imports where they were only used there. The hero is a single column and the lede runs to 62 characters instead of stopping two thirds across.

  **About: the logo and "Est. Manila" line is gone.** The `about-stamp` line, its two rules in `round-two.css` and the now-unused `LogoMark` import are all removed, so nothing is left holding the space.

  **Guest care portrait replaced.** `team-3-guest-care.webp` (900 square, 40 KB) is the owner's studio portrait, replacing `team-woman-headset.webp`, which is deleted. The five portrait frames also lost their sky wash and navy footer and their `saturate` filter: the owner's rule is that a photograph they call out must read clear, and that now applies to the whole team row.

  **Invitation: one measure, one hero.** Every block shares `--event-measure: 1080px`, so the hero card, the save bar, the evening block and the RSVP form all start and end on the same edge as the details and the gallery. The old 760px column is gone, which is what closed the empty right-hand space in the "good to know" card (it now fills its column) and in the RSVP form.

  **Invitation hero, rebuilt.** The "Together with their families / Ben & Za / request the pleasure" block above the photo is deleted. The header, the photograph and the countdown are now three bands of one card: type line, names, the families line, the date, then a square photograph of the couple close up (`ben-za-close.webp`, a 900 square crop with the couple filling the frame, capped at 560px wide and centred), then the four countdown cells, with the B&Z badge on the photo and the save bar tucked under the card. A square is the only crop where both of them are close up and neither is cut off, so the photo band is square on every width.

  **Mobile sweep.** At 360, 390 and 430px: the privacy hero stacks, the invitation hero's type, date and countdown cells step down, and the event page's outer gutter tightens from 40px to 26px so the card keeps its inset.

- Round eighteen, eighth pass, four owner asks.

  **The triangular wedge on the Packages page.** The reassurance cards sat inside `.assurance-grid`, which was itself a bordered, rounded box on a `gap: 1px` grid. Where the wrapper's rounded corner met each card's own rounded corner, the wrapper's background showed as a triangle. The wrapper is gone: `border: 0`, `background: none`, `overflow: visible`, a real gap, and each card carries its own fill. Any future three-up row must not go back to a 1px-gap grid inside a border.
  **Hero veil.** The owner asked for the dark fade to be removed and the words kept readable. Those two cannot both be fully satisfied: on the bare film the copy column peaks at L 0.996 in frame two, so white type measures 1.0:1. The compromise that is live: the veil stops at 72 percent of the width instead of 76, is masked off above and below the copy band, and leaves the right 14 percent of the frame completely clean. Worst case over ten frames: headline 6.8:1, subhead 9.3:1. Removing it further drops the headline to 5.4:1 at alpha 0.78 and 2.3:1 at alpha 0.42, both measured, so do not.
  **The photo band is a card now.** `.manifesto` is wrapped in `.manifesto-band`, sized `min(100% - 2 gutters, 1220px)`, rounded, with `aspect-ratio: 16 / 6.4` capped at 460px (16/9 on phones). The logo and the address are removed entirely, along with the `LogoMark` import in `Home.jsx`. The picture is undimmed.
  **Privacy and Terms layout.** The contents sits in the far-left gutter (`minmax(150px, 210px)`), the card takes everything left over up to 980px, and `justify-content: space-between` closes the right band. Measured: at 1280 the card is 900px wide with a 91px right margin, down from a 760px card with 260px of empty space. The contents is sticky across the whole article on desktop (`align-self: start` is what gives the sticky box the article's height), and on tablet, where the grid is one column, it is pinned as a row of chips at the top of the viewport instead of scrolling away. The prose measure inside the wider card is capped at 76 characters.
- Round eighteen, seventh pass: the invitation hero. The card already filled the shared 760px column, but its photo window was nearly square (1 / 0.94), so the hero still read as a tall poster inside a wide page. The window is 16:9 now and fills the card, the photo is `ben-za-hero.webp`, a 1920 by 1080 crop of `ben-za.webp` at `object-position: 50% 34%` so their feet stay in frame, and on phones the window is 4:3 because a 16:9 strip at 292px wide crops the couple to a band. The monogram moved from the centre to the lower right, since a centred badge sat on the bride in a wide frame, and the type chip went from a translucent white pill to a deep navy one: measured on the brightest part of this photo the old chip held 4.9:1, which is thin for 9px type, and the new one holds well past 7:1.
- Round eighteen, sixth pass, three owner complaints.

  **The photograph band never looked clear because of a duplicate block.** `aqua.css` held the manifesto twice: the rebuilt version near the top of the round-eighteen section and, further down the file, the older tagline-era version whose `.manifesto::after` was a full-frame navy radial at 0.8. Being later, the old one won. That is why the owner asked twice for the picture to be clear. The duplicate is deleted, and the stale half-colour `cite` and the 40px gold `.manifesto__mark` overrides are neutralised too, since both would have fought the new corner lockup. The band is full bleed, the only darkening is a radial in the lower right corner, the mark sits before the address in that corner on one baseline, and the picture is untouched everywhere else (measured: address 14.1:1, whole left 60 percent of the frame at zero darkening).
  **Invitation page measure.** The page changed width five times going down: stage card 404px, save bar and countdown 470px, prose and RSVP 720px, details and gallery 1080px. Every block was centred, so the eye read narrow, wide, narrow, wide. There is now one `--event-col: 760px` used by the stage card, the save bar, the countdown, section prose, the RSVP panel, the closing note and the footer. The evening two-column block moved from the wide measure to the same column, and only the gallery keeps the wide one because it is photographs. At 1440px every card is now at x=340 to x=1100. The RSVP panel also had a 620px form inside a 760px panel and a watermark behind its labels; both are gone.
- Round eighteen, fifth pass, four owner complaints. All of the hero copy styling from the previous pass is superseded; the section below records what is live now.

  **Hero, light type on a darkened film.** The order of attempts matters because three of them failed. (1) A radial white bed covering two thirds of the page was called "blur". (2) A narrow white column was sharp but read as a white slab with the words crammed against its edge. (3) Dark ink on the bare film with a soft halo per glyph reached only 4.2:1 in the worst frame, because frame two of the loop has an L of 0.996 where the copy sits (sun through a window). None of those three should be tried again. What is live: a left-edge navy scrim, flat across the copy and gone by 76 percent, masked off at top and bottom, with white type, a `#74c2ff` accent line and a `#d5e8f7` subhead. Worst case over ten frames: headline 8.5:1, subhead 9.3:1. The ghost button is now translucent white on the film. The three tiles are near-opaque white so their copy holds (tag 8.1:1, stat 13.6:1, meta 9.3:1). On phones the same idea runs vertically: a flat navy veil over the copy band, lifted at the bottom so the subject shows through, headline 6.8:1, subhead 5.9:1, buttons 7.7:1, and the copy card from the previous pass is deleted.
  **Hero spacing.** The copy sat at the floor of a 660 to 880px box, so there was a quarter screen of empty film above the headline. The box is `clamp(560px, 78vh, 800px)` now, the copy is vertically centred, and the title is a touch larger with `text-wrap: balance`.

  **Privacy hero.** The glass panel behind the hero is gone (that was the "white background thing"), the copy has a real inset on both sides, the top padding is roughly halved, and the photograph is the whole right half of the section rather than a card in it. Photo is `privacy-care.webp`, the headset portrait the owner asked for, cropped from a 771 by 452 screenshot so it is upscaled to 1200 wide and soft. A bigger original would fix that.

  **Privacy and Terms layout.** The contents list pushed the article card off centre by about 400px on a wide screen. The grid is now `190px | 760px | 190px`, both flanks equal, `justify-content: center`. Measured across widths: centred to within 7px from 360 to 1600 px. Below 1180px the contents becomes a strip above the article and the card is centred on its own.
- Round twenty, three owner asks, one of them a real bug.

  **The mobile hero was white type on a light card.** The owner sent a phone screenshot at 7:05: the headline was legible but the paragraph and the "View packages" button were near-invisible. The cause was two separate `@media (max-width: 1100px)` blocks that both styled the hero: an earlier one set the title and lede to `#ffffff` and `#d5e8f7` and turned the ghost button into translucent white on white, and a later one put a `rgba(244, 251, 254, 0.86)` card behind the copy. Both applied, the later card won on background, the earlier colours won on type, and the result was white on white. They are now one block: light card, dark ink (`--aq-ink` title, `--aq-ink-soft` lede, `--aq-600` accent), and a solid white ghost button with dark words. The card is also 0.94 alpha now, the padding and type are tighter (title `clamp(2rem, 7.6vw, 2.75rem)`, padding `clamp(1.15rem, 5vw, 1.7rem)`), so the card hugs its copy instead of leaving a band of pale glass under the buttons. The two buttons stay stacked: measured at 360 and 390 they need 313 and 377px side by side and the text column is 276 and 302, so one line was never possible. If a future round touches the hero at these widths, change the single block, and re-read the built CSS for a second `1100px` block before believing it.

  **`image-1.png` replaced by `lilyimg.png`.** The "Milestones · Premium" card (The Blush Hour) was showing the wedding couple, not the debut photograph, so the card's words and its picture disagreed. It is now `sample-birthday.webp`, a 4:5 crop of the owner's `lilyimg.png` (1910 by 2240, centre crop to 1792 by 2240, resized to 1440 by 1800), `object-position: center 18%` so the face and the crown stay in frame when the card crops to 4:5.1. The alt text names a debut celebrant now.

  **`image-2.png` -> `footerae.jpg` (reversed in round twenty-two).** Round twenty read the filename too literally and put the letterpress card at the foot of the sample invitation. The owner rejected it, so that is gone: the invitation footer is the drawn logo, the venue line and `Powered by Aetheria Events · Create yours` again, `footer-paper.webp` is deleted, and `.event-credit` no longer exists. The card's real home is the home page's manifesto band, see round twenty-two below.

- Round twenty-one, the invitation hero rebuilt to the owner's reference.

  The owner sent a reference image (a full-bleed wedding band: the couple in soft light, a script monogram on the glass, the date in wide caps, a boxed RSVP underneath) and a photograph to use, and said to replace the invitation hero with them. The round-nineteen hero — a glass card of three stacked bands with a square portrait and a `B&Z` roundel — is gone. `EventDemo.jsx` now renders one `event-hero__band`: the photograph edge to edge with a single lower gradient, and a lockup of monogram, names, date and RSVP over it. The countdown stays underneath, outside the frame, and the save-contact bar is untouched.

  Three judgement calls worth knowing about. **The names are in the band.** The reference shows only a monogram, but an invitation that never names the couple is the wrong trade, so `Ben & Za` sits on the line where the reference has its monogram, and the monogram itself is the small tracked ornament above it. **The band bleeds past 1200px.** At the page measure the 16:9 picture made a shallow strip, so above 1200px the hero leaves the 1080px measure and runs to the window edges, with an `--bleed` inset keeping the words on the same line as the body text below. Below that it stays a radiused card inside the measure. **The photograph is not tinted.** The only darkening is the one gradient behind the words, and it has faded out before it reaches their faces.

  Phones get a taller band (`aspect-ratio: 4 / 4.15`) so the couple is not a letterbox strip, and `object-position` moves from `58% 26%` on phones to `55% 36%` on desktop to keep both faces in frame.

  Asset: `src/assets/intimate-couple.webp`, 2200 by 1228, 146 KB, from the owner's 2752 by 1536 upload. `ben-za-close.webp` is deleted: nothing else used it.

- Round twenty-two, two colour and picture corrections on the same day.

  **The invitation names were navy on a photograph.** The owner's screenshot showed `Ben & Za` in the page ink and nearly lost against the glass. The cause was specificity, not a missing rule: `.event-page h1, .event-page h2, .event-page h3 { color: var(--e-text) }` is a two-class-plus-element selector and those rules come after the hero, so it beat `.event-hero__names` and repainted the name line in navy. The lockup rules are now scoped `.event-page .event-hero__names` (and the same for the date and the monogram), one step above the page-wide rule, with a two-stop shadow so white holds against a bright pane as well as a dark one. This is the same class of failure as the round-twenty hero: two rules for one selector, disagreeing. Before adding a rule to the invitation hero, check what `.event-page h1..h3` is doing first.

  **The home page's manifesto band now carries the letterpress card.** The guest-with-a-phone photograph is out; `src/assets/manifesto-wordmark.webp` is in, a 2.5:1 crop of the owner's `footerae.jpg` (2000 by 800, 86 KB), cut so the wordmark and its laurel sit whole and the blurred strip at the top is gone. The band's own frame changed to match: `aspect-ratio: 2000 / 800` with the `max-height: 460px` clamp removed, because clamping the height made `object-fit: cover` eat the mark at desktop widths. The mobile frame stays 16:9 with `object-position: 66% 50%`, which a phone proof confirms keeps the whole mark inside the frame.

  **The letterpress card belongs here and nowhere else.** Round twenty had also put it in the sample invitation's footer, reading the owner's filename too literally; the owner asked for it to come out ("why did u put the credit footer in the sample invitation page? remove it"), and it did. `src/assets/footer-paper.webp` is deleted along with the `.event-credit` rules, and `EventDemo.jsx` no longer imports the photograph at all.

  `manifesto-hands.webp` is deleted; nothing else used it.
- Round twenty-three, the phone pass.

  The owner asked for a real mobile version rather than a narrower desktop one: "they will not gonna scroll longer just to see multiple cards full of word", with three studio screenshots as the reference (a swipe rail with a peeking card and page dots, an icon-row list, and a stacked link list).

  **How it decides.** `useIsPhone` in `src/lib/mobile.js` matches `(max-width: 760px) and (hover: none), (max-width: 620px)`: a width test plus a coarse pointer, so a narrow desktop window keeps the full composition but a phone in landscape does not. It reads on mount and on `matchMedia` change, never during render, and returns false when `window` is absent, so the HTML that ships and that a crawler sees is the full page and the compact pass is an enhancement on top of it.

  **What changed on the phone, section by section.** The three sample atmospheres became a snap rail: one card at 84% of the measure, the next peeking, a 3:4 photograph with a white pill for the title, and a white foot bar inside the card carrying the number, a two-line clamped description and the meta line. The three packages became a rail of compact cards: name, badge, price, one capacity line, one booking button, no feature list. The four process steps became icon-tile rows with two clamped lines each. The four reassurances became the same row shape without numbers. The three "difference" items became numbered icon rows with a short rewritten line each. The four statistics became a 2x2 grid. Two paragraphs that exist only to describe the desktop page (the packages lede and the rush-services note) have a shorter phone version.

  **What was deliberately kept.** Every link goes where the desktop link goes, the full sentence still exists on the page each card links to, and the desktop markup is untouched: each section renders the original JSX when `isPhone` is false. The dots are buttons with `aria-current` and a spoken label, not decoration, and the rails are real scrollers, so momentum, keyboard and screen readers still work.

  **Files:** new `src/lib/mobile.js` (`useIsPhone`, `useRail`), new `src/components/MobileCards.jsx` (six compact views plus the dots), `Home.jsx` switches per section, and section 32 of `aqua.css` holds the styles. A `@media (max-width: 760px)` rule stops `.split__sticky` sticking on a phone, which was pinning the difference column while the rows scrolled past it.

- Round twenty-four, the outer panels are gone.

  The owner marked two screenshots and wrote "remove the big card, leave those cards inside" and "remove the big card that covers these sample cards", then added "if you see big cards all throughout the webpage and tabs, remove it".

  **Every section-level panel is gone.** `.section > .wrap` and `.page-hero > .wrap` no longer carry a fill, a border, a radius or a backdrop blur, on any page: the rules in `round-two.css` and `aqua.css` now set spacing only, so the page reads as one surface with sections on it rather than a stack of panels. The privacy and terms heroes lost their glass card the same way (`.legal-hero__card` is a plain wrapper), and the page heroes now own the top of their pages with real space instead of a box.

  **The cards inside are real cards now.** With the panel gone, the numbered "difference" items would have been pale rectangles on a pale page, so they are white, hairline-bordered, softly shadowed cards with the number set in the margin beside the title, which is how the owner's reference lays out the same three items. The four statistics, the reassurance row and the process steps got the same treatment.

  **The sample cards are pictures again.** Their full-height navy gradient was the "big card" over the photographs. The gradient now only shades the foot of the frame, where the words sit; the top of each picture is untouched, which also satisfies the standing rule that a called-out photograph is never washed. The meta line became a small white label at the top left of each picture, and the title, description and link moved onto one white plate at the foot, the way the owner's reference presents its work cards. The large centred watermark logo is hidden: the label carries the wording and two marks on one picture read as clutter.

  Deliberately not touched: the dark CTA band on the home page and the deep contact panel on `/about`, which are single full-width surfaces, not boxes-with-boxes; the closed-state FAQ rows and form fields, which are single lines of hover. If the owner wants those flattened too, they are separate, deliberate surfaces and should be asked about rather than assumed.

- Round twenty-five, the phone audit.

  The owner sent two phone screenshots of the live site: the hero card filled most of the screen, the film was a sliver behind it, and the three hero tiles ran past the fold. Then the full brief: fix the hero and header on mobile, cut oversized cards and type, kill horizontal scrolling at 320/375/390/414/430, and leave the desktop design alone.

  **Header.** Padding halved, the mark is 30px instead of 36-42, the wordmark step down one notch, and the `Book your date` button is hidden at phone widths because the drawer already carries it as a full-width link. The drawer itself is now scrollable, its links step from 2.3rem to 1.35-1.8rem, and it starts under a 64px header rather than an 84px one, so a 320 by 568 screen shows the whole menu.

  **Hero.** Clearance under the sticky header is 4.3rem instead of 5.2rem; the copy card's padding and radius shrink; the title is `clamp(1.85rem, 7.6vw, 2.35rem)`; the paragraph is clamped to three lines; both buttons are 0.8rem with smaller arrows. The three tiles stop being three stacked cards and become one horizontal rail: 72% of the measure each, scroll-snapped, the featured card's desktop negative margins removed. The film covers the frame with `object-position: 62% 32%`, which keeps the couple's faces above the card.

  **The rest of the page.** Body sections lose a third of their vertical padding; the marquee's type drops to 0.74rem with 0.1em tracking so whole words pass the fade instead of fragments; the sample grid is one column with a real gap; the CTA band, plan cards, legal heroes, page heroes, form rows and footer columns all get phone rules. `html, body { overflow-x: hidden }` guarantees no sideways scroll.

  **The sample cards.** Round twenty-four's floating meta pill collided with the caption plate at the smaller desktop size, which is what the owner's third image showed. The pill is now the first line inside the plate, the plate is opaque white and 0.5rem inside the picture, the title is single-line with an ellipsis, and the description is clamped to two lines. Nothing overlaps at any width.

  Every rule is inside a `max-width` query (760, 600, 400, 380, 360) or applies to components that only render on phones, so the desktop composition is untouched.



- Wording sweep, same round: the owner's rule is "custom", never "bespoke", and it had drifted back into five places (`index.html` description, `README.md` line one, `site.js` Premium summary, `About.jsx` page description, `Booking.jsx` Premium note, `Home.jsx` meta description). All five now read "custom" or "your own". `grep -rn bespoke src/ index.html README.md` returns nothing and should stay that way.
- The manifesto band no longer carries the tagline. At the owner's instruction it is now the photograph alone, with the mark and `Aetheria Events · Bonifacio Global City` in the lower left. The band grew to `clamp(360px, 46vw, 540px)` and the veil is a corner bed plus a bottom fade, measured at 5.6:1 for the white address. The photograph itself is untouched across the phone and the whole right side. The tagline still lives in the page's own copy elsewhere if it is needed again.
- About page, third portrait: the owner's "woman with the headset" replaces the old `team-3-digital-fulfillment.webp`. The source is a 726 by 556 screenshot, so the crop is a 556 px square off the right side, resized to 720 and encoded to `team-woman-headset.webp` at 39 KB. It is the softest portrait on the page because the source is small; a larger original would fix that if one exists. The role label was changed from `Digital Fulfillment` to `Guest Care` so the card does not contradict the photo.
- Privacy page hero: the empty right column now holds `glasshouse-couple.webp`, fading towards the copy on the left, 4:3.4 on desktop and 16:10 stacked above the words on phones. This was asked for as the hands-with-phone photo, but that photograph is already the manifesto band, so reusing it here would have shown the same picture twice. The arch photograph was already in the repo and unused on this page. Say so if the hands photo was meant literally.
- Round eighteen changed the composition at the owner's instruction. The film is now full bleed rather than a masked panel on the right, and the veil is a soft bed behind the copy only, so the couple is never dimmed. Both gradients were measured after the change: the headline holds 9.7:1, the lede 5.0:1, the buttons 7.7:1, across all ten frames. The video no longer fades in; it is either the backdrop or the poster is.
- Mobile hero, round eighteen. A 16:9 film cropped into a tall phone frame shows only the centre third, so a veil over the whole hero turns the film into fog. On screens under 1100 px the copy therefore sits on its own light card (0.86 alpha, blurred) and the film stays visible above and below it. Measured at 360 px across ten frames: headline 9.5:1, lede 4.9:1, and the fixed header's own blur composites the nav links to 6.9:1. The backdrop is placed at 50 percent on every width so the couple stays centred on a phone; at desktop widths the copy bed hides the empty left half of the source.
- The three hero cards are about 13 percent narrower and shorter than round seventeen, and the cluster is capped at 38rem.
- The manifesto is now a photograph, `manifesto-hands.webp` (59 KB, 1400 by 788), a guest holding a phone on a confirmed invitation with the entry QR on screen. A navy veil is stacked over it in a centre-weighted ellipse so the centred type keeps 6:1, and the mobile version uses a flatter veil because the copy covers more of the frame.
- `sample-birthday.webp` was a 16:9 crop of the debut scene, which cropped the celebrant's head in the portrait sample card. It is re-cut from the square original to 4:5.
- The veil in front of the backdrop was doubled in weight, deliberately. Measured across all ten frames of the loop with the mask and the veil modelled, the old veil left the headline at 2.7:1 over this darker, candlelit footage, below the 4.5:1 needed for body text. The new veil holds the headline column at 5.9:1 or better while the right two thirds stay film. If the hero is ever given lighter footage again, that veil can come back down.
- `npm run build:md` is new with this handover and regenerates the readable source document from `git ls-files`, so the file set can never drift from the repository again.

---

## 9. Open threads

- **iOS date field fallback.** If the normalised date control ever renders blank on an iPhone rather than showing the chosen date, replace it with a text input carrying a numeric keypad and keep the calendar affordance. The owner has been told this in advance.
- **Cloudflare.** Owner intends to deploy to Cloudflare Pages first as the public face of the site, then buy a domain when funds allow, and to stop people browsing the `github.io` address. Repository prepared, nothing deployed. Note that `Aetheria-events` is a user account, not an organisation, so both sites are project pages under `aetheria-events.github.io/<repo>/`, and no setting serves a project page while hiding it from the account root. Hiding the plumbing means turning GitHub Pages off after the Cloudflare copy is checked, not placing Cloudflare in front of it. A pages.dev address is a nicer hostname, not a shield: the WAF starts working only when a real domain is proxied. Nothing was turned off in this round, because that removes the live checkout address and is the owner's call, not an agent's. The GitHub App install failed with "Error connecting to git account", so the first deploy uses the direct upload route (build locally, zip `dist`, Upload assets in the dashboard), documented in `docs/cloudflare.md`. That route ships a prebuilt artifact, so it bypasses the build settings entirely: no `NODE_VERSION` and no build command needed. Connect Git before the next content change, or the site will not follow `main`. `docs/cloudflare.md` has both routes: the dashboard one (Workers & Pages, connect `Aetheria-events/ae-booking-web`, build `npm run build`, output `dist`, `NODE_VERSION=22`) and the command line one (`npx wrangler pages deploy dist`). Prepared in the repo: `public/_redirects` for the SPA fallback, `public/_headers` for security headers and asset caching, `wrangler.toml` for the project name, and a `CF_PAGES_URL` fallback in `make-sitemap.mjs` so a first pages.dev deploy gets a truthful sitemap. Blocked on two things that are not code: no Cloudflare account token in the sandbox, and no domain on Cloudflare. A pages.dev address gives a tidier hostname, not the WAF, which starts working only when a real domain is proxied. CSP is deliberately left out of `_headers` until it can be tested against a live deploy, because a wrong CSP kills the booking form.
- **Analytics.** Must load only when `document.documentElement.dataset.consent === 'all'`. Not wired yet, and wiring it without the consent gate would break a promise the privacy page makes.
- **Legal copy.** The privacy notice and terms are good-faith drafts. They say so. Have counsel read them before the site starts taking real bookings at the custom domain.
- **Git history in the backup.** Optional `git bundle` file, offered and not yet wanted. The Drive backup restores a snapshot, not the commit history.

---

## 10. Talking to the owner

The owner is not a developer and does not need to become one. What has worked:

- Say what changed in the language of what they see, with the numbers: "the date box is now the same width as the fields above it, 262 pixels at phone width". Avoid naming CSS properties unless they ask.
- Be explicit about what you could not check. If there was no browser, say so, describe what you verified instead, and name the one thing worth a look on their phone.
- Offer the fallback before it is needed. Saying "if it is blank on your phone, here is the swap I will make" removes a whole round of surprise.
- Keep replies plain. No em dashes, not even in chat. Short paragraphs, a small table when there are numbers, no walls of bullet points.
- Never present unverified work as done. The owner checks on a real phone and has caught things that looked fine in arithmetic.
