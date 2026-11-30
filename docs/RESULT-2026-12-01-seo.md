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
| `977de7f` | Added a permanent Netlify redirect from `/sitemap.xml` to the existing index. | The redirect configuration test passed. A deployment would be needed to verify Netlify serves the new rule. |
| `aeaf13a` | Set the 404 canonical to the site root with a trailing slash. Added an audit of production HTML, publication graphs, robots and all sitemap shards. | All four post-build checks passed. Both Gatsby 404 variants advertise noindex. |
| `a470310` | Fixed the homepage build on the current archive. Editorial comments are removed before publishing newsletter HTML and JSON. | Gatsby generated 47 HTML pages. All 20 issues parsed. A byte search of generated HTML and JSON found zero copies of the formerly exposed editorial marker. |

## Evidence and next work

- November 30, 21:50 Madrid. Read-only requests to the public site reproduced the lowercase writing title, the slashless 404 canonical, the three omitted links and the 404 response for `/sitemap.xml`. The existing sitemap index returned HTTP 200.
- In progress: image descriptions, publication metadata, the sitemap coverage check, and the 404 fix. The local Gatsby build and generated HTML checks are pending.
- Session cutoff: December 1 at 22:30 Madrid. All delivery is local.

### November 30 verification notes

- The public homepage contained 64 images. All had an alt attribute, and 54 attributes were empty. The live sitemap shard contained 43 pages, including the newsletter index and 19 issues.
- The first full test run found two failures. The writing harness checked every story, but a source test still expected a sixteen-story label. Commit `c729fdf` names the check independently of the story count and reports the number actually exercised. All seven focused writing tests passed.
- The other failure also exists at base commit `01c6f2e`. The Chimera-domain test finds an older link in the published week 43 newsletter. Its source is protected by the project instructions. The test remains active. The newsletter owner would need to authorize a correction to that issue for the full suite to pass.

- At 21:56 the first production build failed while rendering the homepage. The current issue archive includes a multiline editorial comment, and the homepage parser rejected it. Local work is in progress to omit editorial notes from the published payload while preserving the public text and inline code.


### Local artifact check, November 30 at 22:08 Madrid

- The Gatsby build generated 44 indexable URLs. The audit matched them against all sitemap shards in both directions, including all 20 local newsletter issues. The live snapshot had 19. The two homepage essays link to Medium. The 17 fiction pieces share the writing page and have fragment identifiers.
- Of 65 homepage images, 48 now carry descriptions. The 17 empty alts belong to seven thumbnails on labeled project controls, nine duplicates on decorative vinyl labels, and one empty detail-dialog placeholder. All 24 rendered newsletter images carry the supplied description.
- The two publication collections, every issue's article data, both 404 variants, Open Graph URLs and canonicals passed the generated-output check.
- A browser with JavaScript disabled opened the newsletter list and followed a writing link to its full story. The enabled-browser check found a repeat-open bug in the new fragment links. The fix is being verified.
