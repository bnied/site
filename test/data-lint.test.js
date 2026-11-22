import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// The terminal reflows hard-wrapped section prose (js/sections-model.js), and
// a new bullet is recognized only by `cls: "line-bullet"` on its first line:
// an unclassed line following a bullet folds into it. Authoring a bullet start
// without the class silently merges two entries - visible on the terminal, and
// in the resume PDF, the Netscape pages, and the noscript fallback, all of
// which flatten the same way. This lint catches the convention slip.

const ROOT = join(import.meta.dirname, "..");
const read = p => JSON.parse(readFileSync(join(ROOT, p), "utf8"));

for (const file of ["data/sections.json", "data/experience.json"]) {
  test(`${file}: every bullet start carries its class`, () => {
    for (const [name, block] of Object.entries(read(file))) {
      for (let i = 1; i < block.length; i++) {
        const prev = block[i - 1], l = block[i];
        // A blank line ends a paragraph, so only non-blank unclassed lines
        // after a bullet are suspect; those must be intentional continuations,
        // which the data marks with a 4-space indent.
        const mergedIntoBullet =
          !l.cls && prev.cls === "line-bullet" &&
          l.text.trim() && !l.text.startsWith("    ");
        assert.ok(!mergedIntoBullet,
          `${file} [${name}] line ${i + 1} follows a bullet but is neither ` +
          `indented (continuation) nor classed (new bullet): "${l.text}"`);
      }
    }
  });
}
