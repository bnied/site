import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { netscapePages } from "../js/netscape-html.js";

const sections = JSON.parse(readFileSync(new URL("../data/sections.json", import.meta.url)));
const expData = JSON.parse(readFileSync(new URL("../data/experience.json", import.meta.url)));
const expKeys = Object.keys(expData);
const pages = netscapePages(sections, expData, expKeys);

test("netscapePages builds every page from real site data", () => {
  const keys = ["home", "about", "skills", "experience", "projects", "education", "contact"];
  for (const k of keys) {
    assert.ok(pages[k], `page ${k} exists`);
    assert.ok(pages[k].url.startsWith("http://bnied.dev/"), `page ${k} has a url`);
    assert.ok(pages[k].html.length > 0, `page ${k} has content`);
  }
  // home links to every section page; sections link back home
  for (const k of keys.slice(1)) {
    assert.ok(pages.home.html.includes(`data-page="${k}"`), `home links to ${k}`);
    assert.ok(pages[k].html.includes('data-page="home"'), `${k} links home`);
  }
});

test("home page has its period furniture", () => {
  assert.ok(pages.home.html.includes("ns-construction"));
  assert.ok(pages.home.html.includes("ns-counter"));
  assert.ok(pages.home.html.includes("ns-badge"));
  assert.ok(pages.home.html.includes("ns-blink"));
});

test("skills render as a bordered category table", () => {
  assert.ok(pages.skills.html.includes('<table class="ns-table">'));
  assert.ok(pages.skills.html.includes("<b>Distributed Databases</b>"));
  assert.ok(pages.skills.html.includes("Puppet, Chef, Saltstack"));
  // a bullet start missing its line-bullet class folds into the previous
  // bullet; pin a second bullet so that can't regress silently (skills
  // categories are table cells with <br>-separated lines)
  assert.ok(pages.skills.html.includes("<br>Managed PostgreSQL: major-version rollouts, fleet patch strategy, instance size tiers, self-service mTLS backup and restore</td>"));
});

test("experience splits roles with italic dates and re-flowed bullets", () => {
  const html = pages.experience.html;
  assert.ok(html.includes("<h3>APPLE // ASE Cassandra</h3>"));
  assert.ok(html.includes("<i>Site Reliability Engineer, 2021 - Present</i>"));
  assert.ok(html.includes("<h3>DATAPIPE, INC</h3>"));
  // continuation lines merged into single <li>
  assert.ok(html.includes("<li>Owned the group's Slackbot, growing it from a skunkworks project into the team's primary ChatOps platform: nodetool/JMX runs with four-eyes approval and change-freeze gating, PagerDuty paging, token-ring and disk-usage visualizations, and a full web UI rewrite — ~300 projects and fixes to date</li>"));
  // terminal usage hints never make it in
  assert.ok(!html.includes("For details, run"));
});

test("projects keep real links and blink NEW! on recent work", () => {
  const html = pages.projects.html;
  assert.ok(html.includes('href="https://source.tube/spaceduck/neofsn"'));
  assert.ok(html.includes('<span class="ns-blink">NEW!</span>'));
  assert.ok(html.includes("<h2>Contributions</h2>"));
});

test("contact renders a table with a mailto link", () => {
  const html = pages.contact.html;
  assert.ok(html.includes('href="mailto:bnied@spaceduck.org"'));
  assert.ok(html.includes("<b>Email</b>"));
  assert.ok(html.includes('href="https://source.tube/spaceduck"'));
});
