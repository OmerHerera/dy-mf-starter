import chalk from "chalk";
import readlineSync from "readline-sync";

/** Available app type options */
export const APP_TYPE_OPTIONS = [
  "MFE with Shell (integrated into host application)",
  "MFE Standalone (runs independently)",
];

/** Available styling tool options */
export const STYLING_OPTIONS = [
  "Plain CSS",
  "SCSS/SASS",
  "styled-components",
  "Tailwind CSS",
];

/**
 * Get user input for project configuration
 * @param {object} options - Initial options from CLI
 * @returns {object} Complete options with user input
 */
export function getUserInput(options) {
  console.log(chalk.cyan("\n🚀 DY MF Starter - Project Setup\n"));
  console.log(chalk.gray("─".repeat(50)));

  // Get project name if not provided
  if (!options.projectName) {
    options.projectName = readlineSync.question(
      chalk.yellow("📂 Project name: "),
    );
    if (!options.projectName) {
      console.error(chalk.red("\n❌ Project name is required."));
      process.exit(1);
    }
  }

  // Ask about app type
  console.log(chalk.yellow("\n🏗️  Select application type:"));
  const appTypeIndex = readlineSync.keyInSelect(
    APP_TYPE_OPTIONS,
    "Choose one",
    {
      cancel: false,
    },
  );
  options.appType = APP_TYPE_OPTIONS[appTypeIndex];

  // Ask about styling tool
  console.log(chalk.yellow("\n🎨 Select styling tool:"));
  const stylingIndex = readlineSync.keyInSelect(STYLING_OPTIONS, "Choose one", {
    cancel: false,
  });
  options.stylingTool = STYLING_OPTIONS[stylingIndex];

  // Ask about install and dev server
  if (!options.skipInstall) {
    options.runInstall = readlineSync.keyInYNStrict(
      chalk.yellow("📦 Run npm install after scaffolding?"),
    );
  } else {
    options.runInstall = false;
  }

  if (options.runInstall && !options.skipDevServer) {
    options.runDevServer = readlineSync.keyInYNStrict(
      chalk.yellow("🚀 Start dev server after install?"),
    );
  } else {
    options.runDevServer = false;
  }

  console.log(chalk.gray("─".repeat(50)));

  return options;
}

/**
 * Confirm action with user
 * @param {string} message - Confirmation message
 * @returns {boolean} User's response
 */
export function confirm(message) {
  return readlineSync.keyInYNStrict(chalk.yellow(message));
}
