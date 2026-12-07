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
