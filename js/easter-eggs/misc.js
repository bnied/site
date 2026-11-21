// Small easter eggs grouped into one file. Each is self-contained and
// short enough not to warrant a dedicated module.

import { output } from "../dom.js";
import { addLine, escapeHTML, pad, scrollToBottom } from "../render.js";
import { state } from "../state.js";
import { cowsayText } from "../cowsay.js";
import { resumeText } from "../textsources.js";
import { highlightLiteral } from "../highlight.js";
import { resumePdf } from "../resumepdf.js";

export const RESUME_FILENAME = "Benjamin-Nied-Resume.pdf";

export function buildResume() {
  return resumeText(state.sections, state.experienceDetail, state.EXP_KEYS, new Date());
}

export function runResume() {
  const pdf = resumePdf(
    state.sections, state.experienceDetail, state.EXP_KEYS,
    new Date().toISOString().slice(0, 10)
  );
  const bytes = Uint8Array.from(pdf, ch => ch.charCodeAt(0) & 0xff);
  const blob = new Blob([bytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = RESUME_FILENAME;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  addLine("  Typesetting resume from live site data...", "line-system", true);
  addLine(`  Saved '${RESUME_FILENAME}' (${blob.size} bytes)`, "line-ok", true);
  addLine("  (plain-text version: cat resume.txt)", "line-comment", true);
  addLine("", null, false);
}

export function runNeofetch() {
  const uptimeMs = Date.now() - state.pageLoadTime;
  const uptimeMin = Math.floor(uptimeMs / 60000);
  const uptimeHr = Math.floor(uptimeMin / 60);
  const upStr = uptimeHr > 0 ? `${uptimeHr} hours, ${uptimeMin % 60} mins` : `${uptimeMin} mins`;
  const theme = document.documentElement.getAttribute("data-theme") || "green";

  const artW = 24;
  const ascii = (state.DATA.neofetch || []).map(l => l.padEnd(artW));

  const info = (state.DATA.neofetchInfo || []).map(item => ({ ...item }));
  info.push({ label: "Uptime", value: upStr });
  info.push({ label: "Theme", value: theme });
  info.push({ label: "Locale", value: navigator.language || "en-US" });

  const maxLines = Math.max(ascii.length, info.length);
  for (let i = 0; i < maxLines; i++) {
    const artPart = i < ascii.length ? ascii[i] : " ".repeat(23);
    let infoPart = "";
    if (i < info.length) {
      const item = info[i];
      if (item.cls === "line-heading") {
        infoPart = `<span class="line-accent">${escapeHTML(item.label)}</span><span class="line-heading">${escapeHTML(item.value)}</span>`;
      } else if (item.cls === "line-separator") {
        infoPart = `<span class="line-separator">${escapeHTML(item.value)}</span>`;
      } else {
        infoPart = `<span class="line-accent">${escapeHTML(item.label)}</span>: ${escapeHTML(item.value)}`;
      }
    }
    addLine(`<span class="line-ok">${escapeHTML(artPart)}</span>  ${infoPart}`, null, true);
  }
  addLine("", null, false);
}

export function runGrep(pattern) {
  if (!pattern) {
    addLine("  Usage: grep &lt;pattern&gt;", "line-highlight", true);
    addLine("", null, false);
    return;
  }

  const lowerPattern = pattern.toLowerCase();
  let matchCount = 0;

  const allSections = { ...state.sections, ...state.experienceDetail };

  for (const [name, lines] of Object.entries(allSections)) {
    const matches = [];
    lines.forEach(l => {
      const plainText = l.text.replace(/<[^>]*>/g, "");
      if (plainText.toLowerCase().includes(lowerPattern)) {
        matches.push(plainText);
      }
    });

    if (matches.length > 0) {
      addLine(`  <span class="line-accent">${escapeHTML(name)}:</span>`, null, true);
      matches.forEach(m => {
        addLine(`    ${highlightLiteral(m, pattern, escapeHTML)}`, null, true);
      });
      matchCount += matches.length;
      addLine("", null, false);
    }
  }

  if (matchCount === 0) {
    addLine(`  No matches found for '${escapeHTML(pattern)}'`, "line-comment", true);
    addLine("", null, false);
  } else {
    addLine(`  ${matchCount} match${matchCount === 1 ? "" : "es"} found`, "line-comment", true);
    addLine("", null, false);
  }
}

export function runDockerPs() {
  const containers = state.DATA.docker || [];

  addLine(`  <span class="line-comment">CONTAINER ID   IMAGE                    STATUS          PORTS                      NAMES</span>`, null, true);
  containers.forEach(c => {
    // Padded before escaping so the columns align on the visible characters;
    // escaping after keeps markup out of the line either way. The ?? "" is for
    // a field the data forgot: undefined would print as itself, mid-table.
    addLine(`  ${escapeHTML(c.id ?? "")}   ${escapeHTML(pad(c.image ?? "", 24, true))} ${escapeHTML(pad(c.status ?? "", 15, true))} ${escapeHTML(pad(c.ports ?? "", 26, true))} ${escapeHTML(c.name ?? "")}`, null, true);
  });
  addLine("", null, false);
}

export function runKubectlPods() {
  const pods = state.DATA.kubectl || [];

  addLine(`  <span class="line-comment">NAME                            READY   STATUS      RESTARTS   AGE</span>`, null, true);
  pods.forEach(p => {
    const statusCls = p.status === "Running" ? "line-ok" : "line-comment";
    const line = `  ${escapeHTML(pad(p.name ?? "", 31, true))} ${escapeHTML(pad(p.ready ?? "", 7, true))} <span class="${statusCls}">${escapeHTML(pad(p.status ?? "", 11, true))}</span> ${escapeHTML(pad(p.restarts ?? "", 10, true))} ${escapeHTML(p.age ?? "")}`;
    addLine(line, null, true);
  });
  addLine("", null, false);
}

export function runGitLog() {
  const commits = state.DATA.gitlog || [];

  commits.forEach(c => {
    addLine(`  <span class="line-highlight">${escapeHTML(c.hash ?? "")}</span> - ${escapeHTML(c.msg ?? "")}`, null, true);
    addLine(`  <span class="line-comment">  ${escapeHTML(c.author ?? "")}, ${escapeHTML(c.date ?? "")}</span>`, null, true);
    addLine("", null, false);
  });
}

export function showCatPicture() {
  const pictures = state.DATA.catPictures || [];
  if (pictures.length === 0) {
    addLine("  cat: no pictures available", "line-highlight", true);
    return;
  }
  const src = pictures[Math.floor(Math.random() * pictures.length)];

  // Built through DOM properties rather than a markup string: `src` is data,
  // and assigning it to img.src can never escape an attribute the way an
  // interpolated template literal could.
  const container = document.createElement("div");
  container.className = "line cat-picture";
  const frame = document.createElement("div");
  frame.className = "cat-frame";
  const img = document.createElement("img");
  img.setAttribute("src", src); // an attribute value, never markup
  img.alt = "a cat";
  img.className = "cat-img";
  img.loading = "lazy";
  frame.appendChild(img);
  container.appendChild(frame);
  output.appendChild(container);
  scrollToBottom();

  img.addEventListener("load", scrollToBottom);
}

export function runCowsay(message) {
  cowsayText(message).forEach(l => addLine(escapeHTML(l), "line-accent", true));
  addLine("", null, false);
}
