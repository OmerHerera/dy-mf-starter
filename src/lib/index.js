// Re-export all modules for convenience
export { parseArgs, printHelp } from "./cli.js";
export {
  getUserInput,
  confirm,
  APP_TYPE_OPTIONS,
  STYLING_OPTIONS,
} from "./prompts.js";
export { displaySummary, printNextSteps } from "./summary.js";
export {
  copyDirectory,
  replacePlaceholders,
  ensurePackageJson,
  getTemplatesDir,
} from "./fileUtils.js";
export { scaffoldProject } from "./scaffold.js";
