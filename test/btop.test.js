import { test } from "node:test";
import assert from "node:assert/strict";
import { installDom, emit } from "./dom-stub.mjs";

// js/dom.js resolves its elements at module load, so the stub goes in first and
// btop.js is imported dynamically after it.
const { byId } = installDom();
const { runBtop } = await import("../js/easter-eggs/btop.js");
const { state } = await import("../js/state.js");

const doc = globalThis.document;
const output = byId.get("output");

// btop redraws on an interval and quits on 'q' - without that key the timer
// would outlive the test and keep the process alive.
function runAndQuit() {
  runBtop();
  const view = output.children.at(-1); // #btop-view, appended by runBtop
  emit(doc, "keydown", { key: "q" });
  return view.innerHTML;
}

test("the process table escapes cmd and user on both row paths", () => {
  state.DATA.btopProcesses = [
    // cpu > 5 takes the highlight branch (span wrapped by hand); cpu <= 5 the
    // plain boxLine branch. Both interpolate data, so both get a payload.
    { pid: 1, user: "root", cpu: 6.0, mem: 1.0, cmd: "<img src=x onerror=alert(1)>" },
    { pid: 2, user: "a&b<c", cpu: 0.0, mem: 0.0, cmd: "ok" },
  ];
  const html = runAndQuit();
  assert.ok(html.includes("&lt;img src=x"), "the command should be escaped");
  assert.ok(html.includes("a&amp;b&lt;c"), "the user should be escaped");
  assert.ok(!html.includes("<img"), "no raw tag may reach the page");
});

test("a process entry missing fields neither crashes nor wedges the terminal", () => {
  // The crash mattered more than the display: render() runs after the input
  // line is hidden and before the quit handler is registered, so a throw on
  // the missing mem took the terminal down with no way back.
  state.DATA.btopProcesses = [{ pid: 1 }];
  const html = runAndQuit();
  assert.ok(!html.includes("undefined"), "absent fields must not print undefined");
  assert.equal(byId.get("input-line").style.display, "flex", "the quit path restored the input line");
});
