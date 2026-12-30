import { test } from "node:test";
import assert from "node:assert/strict";
import { loadData } from "../js/data.js";

test("loadData rejects a non-OK response instead of accepting an error page", async () => {
  const originalFetch = globalThis.fetch;
  const payloads = new Map([
    ["data/sections.json", { about: [] }],
    ["data/experience.json", {}],
    ["data/help.json", []],
    ["data/fortunes.json", []],
    ["data/ascii.json", { name: "" }],
    ["data/easter-eggs.json", {}],
    ["data/figlet-font.json", {}],
  ]);

  globalThis.fetch = async path => ({
    ok: path !== "data/sections.json",
    status: path === "data/sections.json" ? 503 : 200,
    json: async () => payloads.get(path),
  });

  try {
    await assert.rejects(loadData(), /Failed to load data\/sections\.json: HTTP 503/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
