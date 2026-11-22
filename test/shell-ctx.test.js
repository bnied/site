import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// The main terminal (js/commands.js) and the xterm under X (js/easter-eggs/
// x11-xterm.js) run the same pipe engine against the same context object.
// Two builders drift: a field added to one and missed in the other makes the
// same command print different output depending on where it is typed. These
// checks keep js/shell-ctx.js the only one. (A functional test would need
// probeEnvironment's browser globals - screen, WebGL - which the DOM stub
// deliberately does not fake.)

const ROOT = join(import.meta.dirname, "..");
const read = p => readFileSync(join(ROOT, p), "utf8");

test("both shells import the shared context builder", () => {
  assert.match(read("js/commands.js"), /import\s*\{\s*shellCtx\s*\}\s*from\s*["']\.\/shell-ctx\.js["']/,
    "commands.js should import shellCtx from shell-ctx.js");
  assert.match(read("js/easter-eggs/x11-xterm.js"), /import\s*\{\s*shellCtx\s*\}\s*from\s*["']\.\.\/shell-ctx\.js["']/,
    "x11-xterm.js should import shellCtx from shell-ctx.js");
});

test("neither shell keeps a private context builder - or rebuilds one inline", () => {
  // A function named after the old local builders is one way to drift; a
  // hand-rolled object literal or a `{ ...shellCtx(), field: x }` override is
  // another. Both shells pass shellCtx() straight to their call, so none of
  // these forms has a legitimate use in a shell - while ordinary code like
  // `const ctx = canvas.getContext("2d")` or `a ? helpText : b` must stay
  // legal.
  const FINGERPRINTS = ["resumeLines", "neofetchAscii", "neofetchInfo", "expKeys", "helpText", "experienceDetail"];
  for (const file of ["js/commands.js", "js/easter-eggs/x11-xterm.js"]) {
    const src = read(file);
    assert.doesNotMatch(src, /function\s+(pipelineCtx|shellCtx)\s*\(/,
      `${file} should not define its own context builder`);
    assert.doesNotMatch(src, /\.\.\.\s*shellCtx\s*\(/,
      `${file} spreads shellCtx() into a local copy - pass shellCtx() as is`);
    // Only a Ctx-named variable whose value is itself a builder - a function,
    // an arrow, an object literal. `const ctx = canvas.getContext("2d")` is
    // not building a context.
    assert.doesNotMatch(src, /\b(?:const|let|var)\s+\w*[cC]tx\s*=\s*(?:async\s+)?(?:function\b|(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>|\{)/,
      `${file} builds its own context - pass shellCtx() as is`);
    for (const key of FINGERPRINTS) {
      // Object-literal key position only (after { or ,): `a ? helpText : b`
      // reads state, it does not re-supply the field.
      assert.doesNotMatch(src, new RegExp(`[{,]\\s*${key}\\s*:`),
        `${file} re-supplies ${key} inline - take it from shellCtx() instead`);
    }
  }
});

test("the shared context carries what the xterm shell reads", () => {
  // xterm-shell.js reaches for these; the main terminal's old inline builder
  // lacked them, which is exactly how the two used to diverge.
  const ctx = read("js/shell-ctx.js");
  for (const field of ["helpText", "experienceDetail", "expKeys"]) {
    assert.match(ctx, new RegExp(`${field}:`), `shell-ctx.js should carry ${field}`);
  }
});
