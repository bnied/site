import { loadData } from "./data.js";
import { initInput } from "./input.js";
import { initNoise } from "./effects.js";
import { startAfterData } from "./boot.js";
import { runCommand } from "./commands.js";

initInput(runCommand);
initNoise();
startAfterData(loadData);
