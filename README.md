# banyan-vcs.github.io

The project website for [banyan](https://github.com/banyan-vcs/banyan) —
a git-compatible version control server. English at the root, Chinese under
`zh-cn/`.

**There is no build step, no generator, and no dependency.** Pages are plain
HTML sharing one stylesheet (`assets/style.css`). What you edit is what is
served. This matches the project's taste: the web console in the main
repository is likewise hand-rolled with zero runtime dependencies.

The one compiled file is the stylesheet: `assets/style.less` is the source
and `assets/style.css` its committed artifact, so publishing still needs no
toolchain. To change the design, edit the less and recompile it — a `lessc`
is in the main repository once its `web/` has had `npm install`:

```
<path-to-banyan>/web/node_modules/.bin/lessc assets/style.less assets/style.css
```

## Publish

1. Create a repository named `banyan-vcs.github.io` under the
   `banyan-vcs` organization.
2. Push this repo's `main` to it. GitHub Pages serves it automatically
   (Organization pages publish from `main` by default) — no settings to
   change, no Actions workflow.

A differently-named repository works too: Settings → Pages → Deploy from
branch → `main` / root. If a custom domain is added later, put it in a
`CNAME` file and update the canonical URLs in `sitemap.xml` and the
`og:url` meta tag.

## Layout

```
index.html            EN home (why / features / numbers and what is not
                      there yet / quick start / architecture); both figures
                      are inline SVG colored by the theme tokens
docs.html             EN documentation index — the same five groups as the
                      main repo's docs/README.md, deep links into docs/
404.html              bilingual not-found page
zh-cn/                Chinese mirror of the pages above
assets/style.less       the design system, source
assets/style.css        its compiled artifact — the file the pages load
assets/theme.js         the theme toggle (auto → light → dark)
assets/avatar.png       the project avatar — favicon and brand mark
assets/lang.js          language negotiation (the zh-cn link is advisory)
robots.txt, sitemap.xml
```

The site carries no enterprise-edition marketing. The module appears in two
neutral places only: the docs index lists its README among the contributor
documents, and the footer links the core license. The split itself is
documented in the repository (`LICENSE`, `enterprise/LICENSE.enterprise`).

## Maintenance rules

- **Editing a page**: open the HTML, edit, push. Both languages must be
  updated together (root ↔ `zh-cn/`) — the language switcher links them
  one-to-one.
- **Numbers** (stats band, feature cards, the "not there yet" list) must
  come from the benchmark harness (`docs/operations/performance.md`), from
  memory-constrained integration tests (`docs/operations/testing.md`) or
  from the main repo's README — never invent one. When a number changes
  there, change it here in both languages.
- **The home page follows the README.** The main repo's README is the
  portal (problems → design → what you get → measured → limits → quick
  start); the home page is its public copy. When the README's framing or
  facts move, move the home page with it, both languages together.
- **Quick start commands are checked, not inferred.** The demo stacks do
  not all seed the same world, so a command block here is checked against
  the repo's README and `docs/operations/docker-demo.md` before it is
  written.
- **Docs index** links to `blob/main/…`. It mirrors the main repo's
  `docs/README.md`: the same five groups, one row per document, in the same
  order. Only list documents that exist on the `main` branch. Add a row in
  both `docs.html` and `zh-cn/docs.html` when a document lands on `main`,
  and keep the count in the heading and the `description` meta in step.
- **Architecture figures**: both are inline in `index.html` and
  `zh-cn/index.html`, colored through the theme tokens. Their text comes
  from the main repo's `docs/assets/architecture-simple.svg` and its
  `.zh.svg` sibling; refresh both languages when the topology changes, and
  never draw a client the server does not actually serve.
- **Voice**: first-party design judgments only. No third-party inspiration
  attributions anywhere on the site — same rule as the repository docs.
- **No external assets**: no web fonts, no CDN scripts, no analytics. Keep
  it that way; the site should render identically offline.
