import { test } from "node:test";
import assert from "node:assert/strict";
import { installDom } from "./dom-stub.mjs";

// js/dom.js resolves its elements at module load, so the stub goes in first and
// misc.js is imported dynamically after it.
const { byId } = installDom();
const { runDockerPs, runKubectlPods, runGitLog, showCatPicture } = await import("../js/easter-eggs/misc.js");
const { state } = await import("../js/state.js");

const output = byId.get("output");
const reset = () => { output.children.length = 0; };
const lines = () => output.children.map(c => c.innerHTML);

// The data is site-owned JSON, but these renderers take whatever the file
// holds. Markup in a data field must render as markup, never execute.
const PAYLOAD = '<img src=x onerror=alert(1)>';
const MARKUP_FREE = (html, label) => {
  assert.ok(html.includes("&lt;img src=x"), `${label} should escape its fields`);
  assert.ok(!html.includes("<img"), `${label} leaked a raw tag into the DOM`);
};

test("docker ps escapes every column", () => {
  reset();
  state.DATA.docker = [{ id: PAYLOAD, image: PAYLOAD, status: PAYLOAD, ports: PAYLOAD, name: PAYLOAD }];
  runDockerPs();
  MARKUP_FREE(lines().join("\n"), "docker ps");
});

test("kubectl get pods escapes every column", () => {
  reset();
  state.DATA.kubectl = [{ name: PAYLOAD, ready: PAYLOAD, status: PAYLOAD, restarts: PAYLOAD, age: PAYLOAD }];
  runKubectlPods();
  MARKUP_FREE(lines().join("\n"), "kubectl get pods");
});

test("git log escapes hash, author and date, not just the message", () => {
  reset();
  state.DATA.gitlog = [{ hash: PAYLOAD, msg: PAYLOAD, author: PAYLOAD, date: PAYLOAD }];
  runGitLog();
  MARKUP_FREE(lines().join("\n"), "git log");
});

test("column padding survives escaping: entities count for one glyph", () => {
  reset();
  state.DATA.kubectl = [{ name: "a<b", ready: "1/1", status: "Running", restarts: "0", age: "1d" }];
  runKubectlPods();
  const row = lines()[1];
  // pad() ran on the 3 visible characters, so 28 spaces follow the escaped name.
  assert.ok(row.includes("a&lt;b" + " ".repeat(28) + " 1/1"), "alignment should count visible characters");
});

test("the cat picture is built through DOM properties, not a markup string", () => {
  reset();
  // A src crafted to break out of an interpolated attribute.
  state.DATA.catPictures = ['"><img src=x onerror=alert(1)>'];
  showCatPicture();
  const frame = output.children.at(-1).children[0];
  const img = frame.children[0];
  assert.equal(img.tagName, "IMG");
  // The payload is a literal filename now — nothing was parsed as markup.
  // getAttribute, not img.src: the DOM getter resolves src to an absolute URL,
  // and a stub that doesn't would make the old assertion stub-only.
  assert.equal(img.getAttribute("src"), '"><img src=x onerror=alert(1)>');
});
