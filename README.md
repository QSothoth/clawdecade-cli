# clawdecade — AI Crawler, Content-Signal & `llms.txt` Readiness CLI + GitHub Action

Zero-dependency command-line client and CI/CD GitHub Action for [**Clawdecade**](https://clawdecade.com/) — the live HTTP auditor for AI search crawlers (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `Googlebot`, `Bingbot`, `Applebot`), foundation model training opt-outs (`GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `CCBot`, `__usage_ai-training`), Cloudflare `Content-Signal` directives, Google AI Overviews snippet controls, static HTML readability, and `/llms.txt` validation.

## Check a page before you edit

[Search Console query gap checker](https://qsothoth.github.io/clawdecade-cli/query-check.html) · [Source](./docs/query-check.html)

Compare an exact-page Queries export with visible text, then review missing topics by impressions and position. The one-file checker runs locally without a Google connection, analytics or an AI service. For offline use, save `docs/query-check.html` and open it in a browser. Only use data you are permitted to process. Treat the downloaded shortlist as private.

## Quick Start (Node.js 18+, Git)

```bash
git clone https://github.com/QSothoth/clawdecade-cli.git
cd clawdecade-cli
node bin/clawdecade.mjs --help

# Audit any public domain over live HTTPS (6 deterministic checks + crawler access matrix)
node bin/clawdecade.mjs https://example.com

# Bypass 10-minute cache and fail CI on warnings or failures
node bin/clawdecade.mjs audit https://example.com --fresh --strict

# Export agent-ready Markdown or raw JSON
node bin/clawdecade.mjs audit https://example.com --markdown
node bin/clawdecade.mjs audit https://example.com --json

# Search Clawdecade's verified crawler & RFC 9309 knowledge base from your terminal
node bin/clawdecade.mjs search "__usage_ai-training"

# Calculate verified monthly USD TCO for AI search visibility tools
node bin/clawdecade.mjs tco --seats 3 --prompts 100 --billing monthly
```

For a worked example, [compare three seats and 100 daily prompts](https://clawdecade.com/compare/ai-visibility-tools/?utm_source=github&utm_medium=referral&utm_campaign=team100#team-example) or use the [free checker](https://clawdecade.com/?utm_source=github&utm_medium=referral&utm_campaign=crawler-check#audit-form). Only submit public URLs. The client sends audit requests to Clawdecade.

## GitHub Action Usage

Prevent accidental `robots.txt` regressions, leaked staging `X-Robots-Tag: noindex` headers, or Cloudflare WAF `403` blocks on `/robots.txt` and `/llms.txt` after every deployment:

```yaml
name: AI Search Readiness
on:
  deployment_status:
  workflow_dispatch:

jobs:
  audit-ai-crawlers:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Check AI search & crawler eligibility
        uses: QSothoth/clawdecade-cli@v1
        with:
          url: "https://example.com"
          fresh: "true"
          strict: "false"
```

## Free Web Tools & Empirical Research

- **[Live AI Crawler & Search Checker](https://clawdecade.com/)** — Test any URL in the browser with full HTTP request timings and remediation snippets.
- **[Free AI `robots.txt` & `Content-Signal` Generator](https://clawdecade.com/tools/ai-robots-txt-generator/)** — Export RFC 9309 search-allow / training-block configs for plain `robots.txt`, Next.js `app/robots.ts`, Shopify `robots.txt.liquid`, WordPress `mu-plugin`, and Nginx.
- **[AI Crawler & `llms.txt` 500-Domain Benchmark](https://clawdecade.com/benchmarks/ai-crawler-llms-txt-adoption/)** — Empirical HTTP dataset across 500 domains in five sectors ([raw JSON](https://clawdecade.com/data/ai-crawler-benchmark-summary.json)).
- **[`__usage_ai-training` in `robots.txt` (2027 IETF Draft Guide)](https://clawdecade.com/guides/usage-ai-training-robots-txt/)** — Wildcard isolation rules, `Google-Extended` precedence, and Microsoft Bing's February/March 2027 transition dates.
- **[Verified AI & Search Crawler Tokens](https://clawdecade.com/crawlers/)** — Exact vendor-published User-Agent strings, IP CIDR JSON manifests, and rDNS patterns.
- **[Technical Platform Guides (16 Stacks)](https://clawdecade.com/guides/)** — WordPress, Shopify, Next.js/Vercel, Astro, SvelteKit, Nuxt, Hugo, Ghost, Django, Laravel, Rails, Cloudflare Pages/Workers, AWS CloudFront/WAF, Fastly VCL, Nginx/Apache, and Caddy.
- **[AI Search Visibility Tools TCO Comparison](https://clawdecade.com/compare/ai-visibility-tools/)** — Compare monthly costs, seat limits and daily prompt allowances. Plans with incomplete pricing are marked separately.

## License

MIT
