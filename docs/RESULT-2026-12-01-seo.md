# Portfolio SEO, December 1, 2026

## Session

Worktree `.worktrees/seo-20261201` uses branch `codex/seo-20261201`. The remote default branch was `master` at `01c6f2e` when work started on November 30 at 21:49 Madrid. The primary checkout was 39 commits behind that reference and had existing local work.

## Local commits

| Commit | Change | Verification |
| --- | --- | --- |
| `64e5bdf` | Added the services, contact and newsletter URLs to the Pages section of `llms.txt`. | The focused test failed for the missing services URL before the edit and passed afterward. All three page links use trailing slashes. |
| `c729fdf` | Updated the story capture check to follow the actual number of stories. | Seven focused writing tests passed. |
| `b525b45` | Added image-specific descriptions for project previews and essays, used the authored newsletter image descriptions, and named technology logos. | Five focused image tests and the TypeScript check passed. Local rendered totals appear below. |
| `67c4864` | Added writing and newsletter collections, issue BlogPosting data, and the Writing document title. | Four focused structured-data tests passed. |
| `977de7f` | Configured a Netlify 301 redirect from `/sitemap.xml` to the existing index. | The redirect configuration test passed. A deployment would be needed to verify Netlify serves the new rule. |
| `aeaf13a` | Set the 404 canonical to the site root with a trailing slash. Added an audit of production HTML, publication graphs, robots and all sitemap shards. | All four post-build checks passed. Both Gatsby 404 variants advertise noindex. |
| `a470310` | Fixed the homepage build on the current archive. Editorial comments are removed before publishing newsletter HTML and JSON. | Gatsby generated 47 HTML pages. All 20 issues parsed. A byte search of generated HTML and JSON found zero copies of the editorial marker present in the earlier local page data. |
| `94aa866` | Kept the page content and project screenshots visible without JavaScript. Gave project media descriptions that match the asset selected by each view. | Seven routes had one heading and visible primary content in desktop and mobile Chrome with JavaScript disabled. The generated El Form detail still and overview video kept their distinct roles. |
| `e2cc93b` | Added descriptions of the shared social card for Open Graph and Twitter. Each newsletter issue now shares as an article with its publication date. | All 20 generated issue heads match their corresponding BlogPosting and the homepage describes the shared card. |
| `98fd382` | Applied the custom cursor after hydration on eligible screens. | Two fresh browser runs and live preference toggles passed. The previous reduced-motion run had 13 React hydration errors. Both motion settings now have zero. |
| `2b5f358` | Linked the homepage newsletter list to stable week fragments. | The earlier HTML had 20 missing fragment targets. The new crawl found zero, and desktop and phone browsers selected the right issue. Desktop also passed with JavaScript disabled and with smooth scrolling. |
| `cb8f1b0` | Released ambient media and its audio context when its provider unmounts. | A mocked resource test failed before the disposal change. Both focused checks and TypeScript passed. No real playback was used for this test. |
| `2085b61` | Added native story links, readable static articles, keyboard focus management, navigable reader history and immediate text for reduced motion. | The earlier local browser put focus on the document body after open and close. It left 1,918 words hidden on the third story in reduced motion. Focused tests and reduced-motion keyboard checks passed on desktop and phone. A follow-up normal-motion focus check is recorded below. |
| `2a53aad` | Extended the generated-output audit and taught the main test command to discover all TypeScript tests. | `npm run test:seo` passed all eight checks. The standard unit run also picked up eight existing music queue checks. |
| `6729022` | Kept reading pages available when the browser rejects persistent storage. | With storage blocked, Chrome previously showed zero issue links and an empty body. The same test now shows all 20 issue links with zero page errors. |
| `4feb3ae` | Preserved comment examples inside Markdown code and still removed standalone editorial notes. | Six focused tests passed, including CRLF input. The processed text for all 20 real issues matched the previous successful build. |
| `fd22d6e` | Kept the themed particles still when a visitor requests reduced motion. | The About canvas previously drew 61 particle frames per idle second. It now draws zero while idle, renders after resize, resumes animation with normal motion and stops again when reduced motion returns. |
| `c3a007c` | Retained keyboard focus during the reader entrance animation. | After a normal-motion open and history Back, Chrome focus stayed on the story heading after the fade. Forward restored the matching card. |
| `0e70320` | Typed custom sharing and search metadata with React Helmet's supplied type. | Strict lint for the SEO component and the repository TypeScript check passed. |
| `deefec9` | Added browser checks for native story fragments, full static text, keyboard history and reduced motion. | The publications group passed all seven rows in Chrome, including opening the oldest newsletter issue directly. |
| `093bb08` | Named the six collapsed navigation links and hid duplicate support artwork from screen readers. | The previous link-name and SVG-name failures cleared in the rendered pages. |
| `e7d9ebe` | Increased secondary-text contrast and underlined inline newsletter links. | Automated checks cleared the previous archive metadata, reader navigation, article link and project metadata findings. |
| `c4a1ffa` | Updated the roadmap status for the verified particle themes, cursor and writing reader. | During a real Gatsby transition, About and Projects shared the same canvas, its particle colors changed and the cursor changed tint. A second check confirmed that the glow trailed the pointer and caught up. |
| `baf38f1` | Checked the published lowercase issue slug, source image descriptions and real viewport position in the homepage reading tests. | The reader matched the Markdown blocks for all 20 issues. The dedicated Creative group passed 24 rows, including handing vertical scroll to the previous scene. |
| `adc1e87` | Described the artwork on each of the nine record sleeves. | Compared all nine source covers visually. Eleven focused checks passed. The duplicate vinyl labels still have empty alts. |
| `f4733a2` | Used each newsletter's selected artwork and authored alt in its article and share metadata. | For 13 issues, the generated file matched the original byte for byte. The seven other issues used the complete default card metadata. Checked the actual dimensions of all 14 distinct files. |
| `8a3261a` | Linked both existing Medium essays from the writing index and included them in its collection data. | Desktop and mobile Chrome saw both links with scripts enabled and disabled. Both were focusable. All 17 fiction fragments remained available. |
| `9cf0866` | Restored the ambient sound preference when music pauses or closes. | Muted Chrome reproduced the original stored-preference change. The new build preserved the choice through play, pause, resume and close using offline player events and a real Web Audio gain. |
| `209d379` | Added a visible Atlas heading and three routes to portfolio content for visitors with scripting disabled. | Desktop and mobile Chrome followed each link to the correct projects section, essays section or story index. The interactive Atlas still passed the checked accessibility rules. |
| `ac837d2` | Used the seven available local project screenshots for social previews and SoftwareApplication data. | Checked all 15 detail pages. The eight without a local still used the site card. Custom images with unknown dimensions omit those tags. |
| `7eb3cf5` | Described the actual code sample and contact-form error in both El Form stills. | Visually inspected the two source images. The full homepage copy check passed. |
| `db46a3c` | Checked real native scroll position and scene animation progress, and repaired the three-cycle navigation test. | At 25% scroll the scene progressed from 2.12 after 0.4 seconds to 2.50. All three trips from Writing to the homepage and back restored the original listener counts and released the WebGL context. |

## Evidence and next work

- November 30, 21:50 Madrid. Read-only requests to the public site reproduced the lowercase writing title, the slashless 404 canonical, the three omitted links and the 404 response for `/sitemap.xml`. The existing sitemap index returned HTTP 200.
- The requested SEO items passed local output checks. The protected week 43 link remains the one known full-suite failure. Later entries record additional work and verification.
- Session cutoff: December 1 at 22:30 Madrid. All delivery is local.

### November 30 verification notes

- The public homepage contained 64 images. All had an alt attribute, and 54 attributes were empty. The live sitemap shard contained 43 pages, including the newsletter index and 19 issues.
- The first full test run found two failures. The writing harness checked every story, but a source test still expected a sixteen-story label. Commit `c729fdf` names the check independently of the story count and reports the number actually exercised. All seven focused writing tests passed.
- The other failure also exists at base commit `01c6f2e`. The Chimera-domain test finds an older link in the published week 43 newsletter. Its source is protected by the project instructions. The test remains active. The newsletter owner would need to authorize a correction to that issue for the full suite to pass.

- At 21:56 the first production build failed while rendering the homepage. The current issue archive includes a multiline editorial comment, and the homepage parser rejected it. Commit `a470310` corrected this and the clean build passed.


### Local artifact check, November 30 at 22:08 Madrid

- The Gatsby build generated 44 indexable Gatsby URLs. The audit matched them against all sitemap shards in both directions, including all 20 local newsletter issues. The live snapshot had 19. The two homepage essays link to Medium. The 17 fiction pieces share the writing page and have fragment identifiers.
- Of 65 homepage images, 48 now carry descriptions. The 17 empty alts belong to seven thumbnails on labeled project controls, nine duplicates on decorative vinyl labels, and one empty detail-dialog placeholder. All 24 rendered newsletter images carry the supplied description.
- The two publication collections, every issue's article data, both 404 variants, Open Graph URLs and canonicals passed the generated-output check.
- A browser with JavaScript disabled opened the newsletter list and followed a writing link to its full story. The enabled-browser check found a repeat-open bug in the new fragment links. The repeat-open passed in the next production build on desktop and mobile.

### November 30 at 22:37 Madrid

- A fresh Gatsby build produced 47 HTML pages. Eight generated-output checks passed. A separate local crawl of all 44 indexable Gatsby pages found zero missing internal destinations or fragment targets. TypeScript passed. Lint returned zero errors and 18 warnings.
- The Atlas's 20 empty thumbnail alts are inside two copies of its explicitly hidden thumbnail rail on named controls. The site-wide home mark has a named home link. Every generated image inspected had an alt attribute.
- Both reading routes remained visible with JavaScript disabled. The writing page exposed the complete article at its native fragment. With JavaScript enabled, the reading index passed the open, close, reopen and browser Back sequence on desktop and phone.
- A real particle draw on the About page changed from 900 instances at 900 pixels wide to 350 at 390 pixels and back to 900 at 920 pixels. No resize correction was needed.
- An independent source review found no further defect in the inspected SEO changes and passed 18 focused tests. Its coverage was source-only. The browser and build results above were verified separately.


### November 30 at 22:58 Madrid

- Compared the local homepage's newsletter alt text directly with the source files. All 24 rendered filename and description pairs matched all 24 authored Markdown images. The original public homepage snapshot and the newer local archive have different issue counts.
- The existing headless content tests passed 21 checks. They covered the homepage head and static fallback, both essay cards, all 17 story choices, and links in all 11 homepage scenes at six viewport sizes.
- The production build generated 47 HTML pages again. TypeScript passed. The unit run had 215 passes and the one protected week 43 link failure. Browser tests use the local production files. The production Netlify redirect still needs a future deployment to be observable.
- Automated accessibility checks found unlabeled collapsed navigation links and low-contrast archive metadata and reader links. Corrections and cross-browser checks are in progress.

### November 30 at 23:16 Madrid

- Desktop checks found no automated WCAG A or AA violations in the writing index and reader, newsletter archive and sample issue, About, contact, services, projects index and sample project detail. Mobile checks covered all 20 issue pages and all 15 project detail pages with the same result. These were automated checks of the tested states.
- The narrow-screen check examined 28 pages at both 320 and 390 pixels with JavaScript disabled. It found no overflowing headings, paragraphs or reading links. All 96 distinct locally hosted images, video sources and posters referenced in Gatsby page markup existed.
- The targeted image, SVG, link, button, title and language rules also passed on the homepage and Atlas, both hydrated and in the static fallback. Browsers opened against the local production build. Firefox 152 passed the newsletter and writing heading, native story fragment and keyboard history checks. Its headless renderer reported WebGL context loss during navigation and shutdown warnings after the functional checks.
- The latest four-script run passed type-check, lint (17 warnings) and the Gatsby build. The unit run passed 217 of 218 tests. The protected week 43 source remains the only failure.
- A supplemental share-preview check found 13 articles with an authored hero image and a matching inline description. Their current head still uses the site card. Work is in progress to publish the selected art for these 13.


### November 30 at 23:32 Madrid

- The clean Gatsby build generated all 47 HTML pages. All ten generated-output tests passed, including share artwork, story fragments, external essays and the 44 Gatsby routes in the sitemap. Each of the 13 selected hero files matched its source SHA-256. Their advertised dimensions, and those of the fallback, matched the decoded image sizes.
- The two external essays can now be found both on the homepage and on the writing index. No local essay pages were created. The 17 full stories are available at stable fragments. All 24 homepage newsletter images still match their source descriptions.
- TypeScript passed. Lint reported zero errors and 17 warnings. The full unit run passed 229 of 230 tests. The one failure was the protected week 43 link.
- During no-script checks, the Atlas passed the tested markup rules but its map was invisible and visitors had no link into the collections. A direct Chrome test reproduced this. A small no-script fallback is in progress.


### November 30 at 23:38 Madrid

- The Atlas fallback passed on desktop and phone. Both had one visible heading and working project, essay and story links. The targeted Atlas and homepage accessibility checks also passed with scripting enabled and disabled.
- The new production build generated all 47 Gatsby HTML pages. All ten generated-output checks passed. TypeScript and lint passed, with 17 lint warnings. The full unit run passed 231 of 232. The protected week 43 link was the only failure.


### Overnight verification

- The full Chrome homepage harness passed **126 of 126** rows on the local production build. The first broad run exposed the El Form description and two stale timing or routing assumptions in the test harness. A focused rerun passed 21 of 21 before the full rerun. The harness separately labels two future diagnostics, performance budget and frames mode, as pending.
- All 11 generated-output SEO tests passed. Gatsby generated 47 HTML pages. TypeScript and lint passed, with 17 warnings. The unit suite passed 233 of 234. Its one failure still points to the protected week 43 issue.
- Firefox 152 passed both publication headings, the direct story link and keyboard history again. Headless Firefox reported WebGL context loss during navigation and warnings on shutdown. Both browsers, their temporary profiles and the local server were closed.
- Next scheduled check is local build reproducibility across time zones on December 1. The closing verification is due at 22:30 Madrid. This branch is local-only.
