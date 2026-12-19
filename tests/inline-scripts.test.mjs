import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

test("all inline JavaScript in index.html parses", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const scripts = [...html.matchAll(/<script\\b([^>]*)>([\\s\\S]*?)<\\/script>/gi)];
  let checked = 0;
  for (const match of scripts) {
    const attributes = match[1] || "";
    const source = match[2] || "";
    if (/\\bsrc\\s*=/.test(attributes) || /application\\/(?:ld\\+json|json)/i.test(attributes) || !source.trim()) continue;
    assert.doesNotThrow(() => new vm.Script(source, { filename: "index.html:inline-" + checked + ".js" }));
    checked += 1;
  }
  assert.ok(checked > 0, "expected at least one inline script");
});
