import { test } from "node:test";
import assert from "node:assert/strict";
import { installDom } from "./dom-stub.mjs";

// boot.js resolves DOM references at import time, so install the stub first.
const { byId } = installDom();
const { startAfterData } = await import("../js/boot.js");

test("data load failure hides the prompt while loading and shows a reload message", async () => {
  const output = byId.get("output");
  const inputLine = byId.get("input-line");
  const terminal = byId.get("terminal");
  terminal.scrollHeight = 42;
  const originalError = console.error;
  const loggedErrors = [];
  console.error = (...args) => loggedErrors.push(args);
  const loadError = new Error("network unavailable");
  let rejectLoad;
  const pendingLoad = new Promise((_, reject) => { rejectLoad = reject; });

  try {
    const startup = startAfterData(() => pendingLoad);
    assert.equal(inputLine.style.display, "none");
    assert.equal(output.children.length, 0);
    rejectLoad(loadError);
    await startup;
  } finally {
    console.error = originalError;
  }

  assert.equal(loggedErrors.length, 1);
  assert.equal(loggedErrors[0][0], "Site startup failed to load data");
  assert.equal(loggedErrors[0][1], loadError);
  assert.equal(output.children.length, 1);
  assert.equal(output.children[0].textContent, "  Site data failed to load. Please reload to try again.");
  assert.equal(output.children[0].className, "line line-error");
  assert.equal(terminal.scrollTop, 42);
});
