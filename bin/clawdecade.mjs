#!/usr/bin/env node
/**
 * Clawdecade CLI — AI Crawler, Content-Signal, Google Snippet & llms.txt Readiness Checker
 * Docs: https://clawdecade.com/agent/
 */

const DEFAULT_ORIGIN = process.env.CLAWDECADE_API_ORIGIN || "https://clawdecade.com";
const VERSION = "1.0.0";

const HELP_TEXT = `clawdecade v${VERSION} - AI Crawler, Content-Signal & llms.txt Readiness CLI

Usage:
  node bin/clawdecade.mjs <url> [options]
  node bin/clawdecade.mjs audit <url> [--fresh] [--strict] [--json | --markdown]
  node bin/clawdecade.mjs search "<query>"
  node bin/clawdecade.mjs tco [--seats 1] [--prompts 25] [--billing monthly|annual] [--json]

Options:
  --fresh       Bypass 10-minute server cache and run a fresh live HTTP fetch
  --strict      Exit with code 1 on "warn" as well as "fail" (for CI pipelines)
  --json        Print raw JSON payload from https://clawdecade.com/api/audit
  --markdown    Print agent-ready Markdown audit report
  -h, --help    Show this help message
  -v, --version Print CLI version

Resources:
  Live Web Auditor:        https://clawdecade.com/
  AI robots.txt Generator: https://clawdecade.com/tools/ai-robots-txt-generator/
  500-Domain Benchmark:    https://qsothoth.github.io/ai-crawler-llms-txt-benchmark/
  Crawler Token Reference: https://clawdecade.com/crawlers/
`;

export function parseCliArgs(argv) {
  const args = [...argv];
  if (args.length === 0 || args.includes("-h") || args.includes("--help")) {
    return { command: "help" };
  }
  if (args.includes("-v") || args.includes("--version")) {
    return { command: "version" };
  }

  let command = "audit";
  if (args[0] === "audit" || args[0] === "search" || args[0] === "tco") {
    command = args.shift();
  }

  const flags = {
    fresh: false,
    strict: false,
    json: false,
    markdown: false,
    seats: "1",
    prompts: "25",
    billing: "monthly",
  };
  const positionals = [];

  for (let i = 0; i < args.length; i += 1) {
    const a = args[i];
    if (a === "--fresh") flags.fresh = true;
    else if (a === "--strict") flags.strict = true;
    else if (a === "--json") flags.json = true;
    else if (a === "--markdown") flags.markdown = true;
    else if (a === "--seats" && args[i + 1]) {
      flags.seats = args[i + 1];
      i += 1;
    } else if (a === "--prompts" && args[i + 1]) {
      flags.prompts = args[i + 1];
      i += 1;
    } else if (a === "--billing" && args[i + 1]) {
      flags.billing = args[i + 1];
      i += 1;
    } else if (!a.startsWith("-")) {
      positionals.push(a);
    }
  }

  return { command, positionals, flags };
}

function statusBadge(status) {
  switch (status) {
    case "pass":
      return "[PASS]";
    case "warn":
      return "[WARN]";
    case "fail":
      return "[FAIL]";
    default:
      return "[INFO]";
  }
}

async function runAudit(target, flags) {
  if (!target) {
    console.error("Error: Missing target URL. Example: node bin/clawdecade.mjs https://example.com");
    return 2;
  }
  const normalized = /^https?:\/\//i.test(target) ? target : `https://${target}`;
  const url = new URL("/api/audit", DEFAULT_ORIGIN);
  url.searchParams.set("target", normalized);
  if (flags.fresh) url.searchParams.set("fresh", "1");

  const headers = {
    "user-agent": `clawdecade-cli/${VERSION} (+https://clawdecade.com/agent/)`,
    accept: flags.markdown ? "text/markdown" : "application/json",
  };

  const res = await fetch(url, { headers });
  const body = await res.text();

  if (!res.ok) {
    console.error(`Audit HTTP ${res.status}: ${body}`);
    return 1;
  }

  if (flags.markdown || flags.json) {
    process.stdout.write(body.endsWith("\n") ? body : `${body}\n`);
    if (flags.json) {
      const parsed = JSON.parse(body);
      if (parsed.overallStatus === "fail") return 1;
      if (flags.strict && parsed.overallStatus === "warn") return 1;
    }
    return 0;
  }

  const report = JSON.parse(body);
  console.log(`\nClawdecade Live Audit: ${report.resolvedUrl}`);
  console.log(
    `Overall: ${statusBadge(report.overallStatus)}  (pass=${report.counts.pass}, warn=${report.counts.warn}, fail=${report.counts.fail}, info=${report.counts.info})`,
  );
  console.log(
    `HTTP: ${report.httpStatus ?? "ERR"} | Cloudflare: ${report.cloudflareDetected ? "yes" : "no"} | Content-Signal: search=${report.contentSignals.search}, ai-input=${report.contentSignals.aiInput}, ai-train=${report.contentSignals.aiTrain}`,
  );
  console.log("\nChecks:");
  for (const check of report.checks) {
    console.log(`  ${statusBadge(check.status).padEnd(6)} ${check.title}`);
    console.log(`         ${check.summary}`);
  }

  const keyTokens = [
    "OAI-SearchBot",
    "GPTBot",
    "Claude-SearchBot",
    "ClaudeBot",
    "PerplexityBot",
    "Googlebot",
    "Google-Extended",
    "Applebot-Extended",
  ];
  const matrixSummary = (report.crawlerMatrix || [])
    .filter((m) => keyTokens.includes(m.token))
    .map((m) => `${m.token}=${m.allowed ? "Allow" : "Disallow"}`)
    .join(", ");
  if (matrixSummary) {
    console.log(`\nKey Crawlers: ${matrixSummary}`);
  }
  console.log(`Share / Full Matrix: https://clawdecade.com/?target=${encodeURIComponent(report.resolvedUrl)}\n`);

  if (report.overallStatus === "fail") return 1;
  if (flags.strict && report.overallStatus === "warn") return 1;
  return 0;
}

async function runSearch(query) {
  if (!query) {
    console.error('Error: Missing search query. Example: node bin/clawdecade.mjs search "__usage_ai-training"');
    return 2;
  }
  const url = new URL("/.well-known/search", DEFAULT_ORIGIN);
  url.searchParams.set("q", query);
  const res = await fetch(url, {
    headers: { "user-agent": `clawdecade-cli/${VERSION} (+https://clawdecade.com/agent/)` },
  });
  const text = await res.text();
  if (!res.ok) {
    console.error(`Search HTTP ${res.status}: ${text}`);
    return 1;
  }
  process.stdout.write(text.endsWith("\n") ? text : `${text}\n`);
  return 0;
}

async function runTco(flags) {
  const url = new URL("/api/tco", DEFAULT_ORIGIN);
  url.searchParams.set("seats", flags.seats);
  url.searchParams.set("prompts", flags.prompts);
  url.searchParams.set("billing", flags.billing);
  const res = await fetch(url, {
    headers: { "user-agent": `clawdecade-cli/${VERSION} (+https://clawdecade.com/agent/)` },
  });
  const text = await res.text();
  if (!res.ok) {
    console.error(`TCO HTTP ${res.status}: ${text}`);
    return 1;
  }
  if (flags.json) {
    process.stdout.write(text.endsWith("\n") ? text : `${text}\n`);
    return 0;
  }
  const data = JSON.parse(text);
  if (!Array.isArray(data.vendors) || !data.vendors.length) {
    console.error("No vendor data returned. Check https://clawdecade.com/compare/ai-visibility-tools/");
    return 1;
  }
  console.log(
    `\nAI Search Visibility Tools TCO (seats=${data.query.seats}, daily_prompts=${data.query.prompts}, billing=${data.query.billing}):`,
  );
  for (const row of data.vendors) {
    const cost = Number.isFinite(row.totalMonthlyUsd) ? `$${row.totalMonthlyUsd}/mo` : "Price unavailable";
    console.log(`  - ${row.vendorName.padEnd(30)} ${cost.padEnd(22)} ${row.plan?.name ?? ""}`);
  }
  const matrix = new URL("https://clawdecade.com/compare/ai-visibility-tools/#tco-form");
  for (const key of ["seats", "prompts", "billing"]) {
    matrix.searchParams.set(key, data.query[key]);
  }
  matrix.searchParams.set("utm_source", "github");
  matrix.searchParams.set("utm_medium", "referral");
  matrix.searchParams.set("utm_campaign", "cli-tco");
  console.log(`\nFull interactive matrix: ${matrix.href}\n`);
  return 0;
}

export async function main(argv = process.argv.slice(2)) {
  const parsed = parseCliArgs(argv);
  if (parsed.command === "help") {
    process.stdout.write(HELP_TEXT);
    return 0;
  }
  if (parsed.command === "version") {
    console.log(VERSION);
    return 0;
  }
  if (parsed.command === "search") {
    return runSearch(parsed.positionals.join(" "));
  }
  if (parsed.command === "tco") {
    return runTco(parsed.flags);
  }
  return runAudit(parsed.positionals[0], parsed.flags);
}

const isDirectRun =
  process.argv[1] &&
  (process.argv[1].endsWith("/clawdecade.mjs") || process.argv[1].endsWith("\\clawdecade.mjs") || process.argv[1].endsWith("/clawdecade"));

if (isDirectRun) {
  main().then((code) => {
    process.exitCode = code;
  });
}
