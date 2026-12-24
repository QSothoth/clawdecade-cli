import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseCliArgs, main } from "../bin/clawdecade.mjs";

describe("clawdecade CLI argument parser", () => {
  it("defaults bare URL to audit command", () => {
    const parsed = parseCliArgs(["https://clawdecade.com", "--fresh", "--strict"]);
    assert.equal(parsed.command, "audit");
    assert.deepEqual(parsed.positionals, ["https://clawdecade.com"]);
    assert.equal(parsed.flags.fresh, true);
    assert.equal(parsed.flags.strict, true);
  });

  it("parses tco flags accurately", () => {
    const parsed = parseCliArgs(["tco", "--seats", "5", "--prompts", "100", "--billing", "annual", "--json"]);
    assert.equal(parsed.command, "tco");
    assert.equal(parsed.flags.seats, "5");
    assert.equal(parsed.flags.prompts, "100");
    assert.equal(parsed.flags.billing, "annual");
    assert.equal(parsed.flags.json, true);
  });

  it("returns exit code 0 on --help", async () => {
    const code = await main(["--help"]);
    assert.equal(code, 0);
  });
});

it("prints monthly prices and missing quotes, and rejects empty vendor responses", async () => {
  const original = { fetch: globalThis.fetch, log: console.log, error: console.error };
  const lines = [];
  const vendors = [
    { vendorName: "Test", totalMonthlyUsd: 189, plan: { name: "Standard" } },
    { vendorName: "Custom", totalMonthlyUsd: null, plan: null },
  ];
  try {
    console.log = console.error = (line) => lines.push(line);
    globalThis.fetch = async () => new Response(JSON.stringify({
      query: { seats: 3, prompts: 100, billing: "monthly" }, vendors
    }));
    const args = ["tco", "--seats", "3", "--prompts", "100", "--billing", "monthly"];
    assert.equal(await main(args), 0);
    assert.match(lines.join("\n"), /Test +\$189\/mo +Standard/);
    assert.match(lines.join("\n"), /Custom +Price unavailable/);
    const url = new URL(lines.join("\n").match(/Full interactive matrix: (\S+)/)[1]);
    assert.equal(url.origin, "https://clawdecade.com");
    assert.equal(url.pathname, "/compare/ai-visibility-tools/");
    assert.equal(url.hash, "#tco-form");
    assert.equal(url.searchParams.get("seats"), "3");
    assert.equal(url.searchParams.get("prompts"), "100");
    assert.equal(url.searchParams.get("billing"), "monthly");
    assert.equal(url.searchParams.get("utm_campaign"), "cli-tco");
    vendors.length = 0;
    assert.equal(await main(args), 1);
  } finally {
    globalThis.fetch = original.fetch;
    console.log = original.log;
    console.error = original.error;
  }
});
