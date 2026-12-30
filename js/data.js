// Data loader. Fetches JSON assets in parallel, resolves SEP placeholders,
// and populates state.js. Called once from main.js before boot.

import { state } from "./state.js";

export const SEP      = "══════════════════════════════════════════════════════════════";
export const SEP_THIN = "──────────────────────────────────────────────────────────────";

export function resolveSEP(lines) {
  return lines.map(l => ({
    ...l,
    text: l.text === "SEP" ? SEP : l.text === "SEP_THIN" ? SEP_THIN : l.text,
  }));
}

async function fetchJSON(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Failed to load ${path}: HTTP ${response.status}`);
  }
  return response.json();
}

export async function loadData() {
  const [sectionsData, expData, helpData, fortunesData, asciiData, eggsData, figletFont] = await Promise.all([
    fetchJSON("data/sections.json"),
    fetchJSON("data/experience.json"),
    fetchJSON("data/help.json"),
    fetchJSON("data/fortunes.json"),
    fetchJSON("data/ascii.json"),
    fetchJSON("data/easter-eggs.json"),
    fetchJSON("data/figlet-font.json"),
  ]);

  state.sections = {};
  for (const [k, v] of Object.entries(sectionsData)) {
    state.sections[k] = resolveSEP(v);
  }

  state.experienceDetail = {};
  for (const [k, v] of Object.entries(expData)) {
    state.experienceDetail[k] = resolveSEP(v);
  }

  state.helpText = resolveSEP(helpData);
  state.FORTUNES = fortunesData;
  state.ASCII_NAME = asciiData.name;
  state.DATA = { ...asciiData, ...eggsData, figletFont };

  state.EXP_KEYS = Object.keys(state.experienceDetail);
  state.COMMANDS = [
    ...BASE_COMMANDS,
    ...state.EXP_KEYS.map(k => "experience " + k),
    ...state.THEME_NAMES.map(t => "theme " + t),
  ];
  state.REAL_COMMANDS = REAL_COMMANDS;
}

// Everything Tab completes, decoys included, minus the entries derived at load
// time from the data (experience roles, theme names). Exported so tests can
// check it against data/help.json without running loadData().
export const BASE_COMMANDS = [
  "about", "skills", "experience", "projects", "education", "contact",
  "all", "clear", "help", "theme", "crt", "figlet", "lolcat",
  "cat", "echo", "fortune", "cowsay", "neofetch", "ls", "uname", "whoami",
  "pwd", "hostname", "date", "uptime", "history", "doom", "btop", "top",
  "htop", "sl", "cmatrix", "traceroute", "ping", "grep", "man", "ssh",
  "curl", "make", "wget", "reboot", "shutdown", "poweroff", "halt", "exit",
  "logout", "vim", "vi", "emacs", "nano", "sudo", "su", "cd", "rm", "docker",
  "kubectl", "git", "alias", "ps", "free", "df", "yes", "who", "kill",
  "killall", "passwd", "chmod", "chown", "telnet", "dmesg", "resume",
  "startx", "xinit", "twm", "netscape", "xeyes", "xclock",
];

// The documented surface, used only for "did you mean?" on an unknown command.
// Deliberately excludes the easter-egg decoys above: those are meant to be
// stumbled into, and offering `su` for a typo is just noise.
export const REAL_COMMANDS = [
  "about", "skills", "experience", "projects", "education", "contact",
  "resume", "help", "clear", "all", "theme", "crt",
  "figlet", "lolcat", "cowsay", "fortune", "neofetch", "cat", "echo",
];
