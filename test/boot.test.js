import { test } from "node:test";
import assert from "node:assert/strict";
import { installDom } from "./dom-stub.mjs";

// boot.js resolves DOM references at import time, so install the stub first.
const { byId } = installDom();
const { startAfterData } = await import("../js/boot.js");

test("failed data loading hides the prompt and shows a reload message", async () => {
  const output = byId.get("output");
  const inputLine = byId.get("input-line");
  const originalError = console.error;
  console.error = () => {};

  try {
    await startAfterData(async () => {
      throw new Error("network unavailable");
    });
  } finally {
    console.error = originalError;
  }

  assert.equal(inputLine.style.display, "none");
  assert.equal(output.children.length, 1);
  assert.equal(output.children[0].textContent, "  Site data failed to load. Please reload to try again.");
  assert.equal(output.children[0].className, "line line-error");
});
