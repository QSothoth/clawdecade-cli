# clawdecade — AI Crawler, Content-Signal & `llms.txt` Readiness CLI + GitHub Action

Zero-dependency command-line client and CI/CD GitHub Action for [**Clawdecade**](https://clawdecade.com/) — the live HTTP auditor for AI search crawlers (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `Googlebot`, `Bingbot`, `Applebot`), foundation model training opt-outs (`GPTBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `CCBot`, `__usage_ai-training`), Cloudflare `Content-Signal` directives, Google AI Overviews snippet controls, static HTML readability, and `/llms.txt` validation.

## Quick Start (Zero Install)

```bash
# Audit any public domain over live HTTPS (6 deterministic checks + 22-crawler RFC 9309 matrix)
npx clawdecade https://example.com

# Bypass 10-minute cache and fail CI on warnings or failures
npx clawdecade audit https://example.com --fresh --strict

# Export agent-ready Markdown or raw JSON
npx clawdecade audit https://example.com --markdown
npx clawdecade audit https://example.com --json

# Search Clawdecade's verified crawler & RFC 9309 knowledge base from your terminal
npx clawdecade search "__usage_ai-training"

# Calculate verified monthly USD TCO across 8 AI search visibility tools
npx clawdecade tco --seats 3 --prompts 100 --billing annual
```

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
- **[2026 AI Crawler, `Content-Signal` & `llms.txt` 50-Site Benchmark](https://clawdecade.com/benchmarks/ai-crawler-llms-txt-adoption/)** — Empirical HTTP dataset across 50 leading AI labs, cloud platforms, developer docs, B2B SaaS, and news sites ([raw JSON](https://clawdecade.com/data/ai-crawler-benchmark.json)).
- **[`__usage_ai-training` in `robots.txt` (2027 IETF Draft Guide)](https://clawdecade.com/guides/usage-ai-training-robots-txt/)** — Wildcard isolation rules, `Google-Extended` precedence, and Microsoft Bing's February/March 2027 transition dates.
- **[22 Verified AI & Search Crawler Tokens](https://clawdecade.com/crawlers/)** — Exact vendor-published User-Agent strings, IP CIDR JSON manifests, and rDNS patterns.
- **[Technical Platform Guides (16 Stacks)](https://clawdecade.com/guides/)** — WordPress, Shopify, Next.js/Vercel, Astro, SvelteKit, Nuxt, Hugo, Ghost, Django, Laravel, Rails, Cloudflare Pages/Workers, AWS CloudFront/WAF, Fastly VCL, Nginx/Apache, and Caddy.
- **[AI Search Visibility Tools TCO Comparison](https://clawdecade.com/compare/ai-visibility-tools/)** — Verified USD pricing and seat/prompt math across Semrush, Peec AI, Profound, Otterly.AI, Ahrefs Brand Radar, SE Ranking, ZipTie.dev, and Writesonic.

## License

MIT
