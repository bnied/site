// shell-ctx.js - the one place the command context is built. The main terminal
// (js/commands.js) and the xterm under X (js/easter-eggs/x11-xterm.js) run the
// same pipe engine, and this object is the whole environment that engine sees.
// Building it twice is how the two shells would silently drift apart: a field
// added for one and missed in the other means the same command prints different
// output depending on where you type it. See test/shell-ctx.test.js.

import { state } from "./state.js";
import { probeEnvironment } from "./easter-eggs/dmesg.js";
import { buildResume } from "./easter-eggs/misc.js";

export function shellCtx() {
  return {
    font: state.DATA.figletFont,
    fortunes: state.FORTUNES,
    sections: state.sections,
    now: new Date(),
    pageLoadTime: state.pageLoadTime,
    theme: document.documentElement.getAttribute("data-theme") || "green",
    locale: navigator.language || "en-US",
    neofetchAscii: state.DATA.neofetch || [],
    neofetchInfo: state.DATA.neofetchInfo || [],
    processes: state.DATA.btopProcesses || [],
    env: probeEnvironment(),
    resumeLines: buildResume(),
    helpText: state.helpText,
    experienceDetail: state.experienceDetail,
    expKeys: state.EXP_KEYS,
  };
}
