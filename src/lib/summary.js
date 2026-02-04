import chalk from "chalk";
import { confirm } from "./prompts.js";

/**
 * Display summary of actions to be performed
 * @param {object} options - Project options
 * @param {string} sourceDir - Source directory path
 * @param {string} destinationDir - Destination directory path
 * @returns {boolean} Whether to proceed with the operation
 */
export function displaySummary(options, sourceDir, destinationDir) {
  const commands = buildCommandsList(options, destinationDir);

  printHeader();
  printConfiguration(options, sourceDir, destinationDir);
  printActions(options, commands);
  printFooter();

  if (options.dryRun) {
    console.log(chalk.yellow("\n⚠️  DRY RUN MODE - No changes will be made\n"));
    return false;
  }

  // Confirm before proceeding
  const proceed = confirm("\n✅ Proceed with these settings?");

  if (!proceed) {
    console.log(chalk.yellow("\n🚫 Operation cancelled by user.\n"));
    process.exit(0);
  }

  return true;
}

/**
 * Build list of commands to run
 */
function buildCommandsList(options, destinationDir) {
  const commands = [];

  if (options.runInstall) {
    commands.push(`cd ${destinationDir} && npm install`);
  }
  if (options.runDevServer) {
    commands.push(`cd ${destinationDir} && npm run dev`);
  }

  return commands;
}

/**
 * Print summary header
 */
function printHeader() {
  console.log(chalk.cyan("\n📋 Summary\n"));
  console.log(chalk.gray("═".repeat(50)));
}

/**
 * Print configuration section
 */
function printConfiguration(options, sourceDir, destinationDir) {
  console.log(chalk.white("\n📁 Configuration:"));
  console.log(
    chalk.gray("  ├─ ") +
      chalk.white("Project name: ") +
      chalk.green(options.projectName),
  );
  console.log(
    chalk.gray("  ├─ ") + chalk.white("Source: ") + chalk.gray(sourceDir),
  );
  console.log(
    chalk.gray("  ├─ ") +
      chalk.white("Destination: ") +
      chalk.green(destinationDir),
  );
  console.log(
    chalk.gray("  ├─ ") +
      chalk.white("App type: ") +
      chalk.cyan(options.appType),
  );
  console.log(
    chalk.gray("  ├─ ") +
      chalk.white("Styling tool: ") +
      chalk.magenta(options.stylingTool),
  );
  console.log(
    chalk.gray("  ├─ ") +
      chalk.white("Run npm install: ") +
      (options.runInstall ? chalk.green("Yes") : chalk.yellow("No")),
  );
  console.log(
    chalk.gray("  └─ ") +
      chalk.white("Start dev server: ") +
      (options.runDevServer ? chalk.green("Yes") : chalk.yellow("No")),
  );
}

/**
 * Print actions section
 */
function printActions(options, commands) {
  console.log(chalk.white("\n🔧 Actions to perform:"));
  console.log(
    chalk.gray("  1. ") +
      chalk.white(`Copy template files to ${options.projectName}/`),
  );
  console.log(
    chalk.gray("  2. ") +
      chalk.white(
        `Replace {{projectName}} placeholders with "${options.projectName}"`,
      ),
  );

  if (commands.length > 0) {
    console.log(chalk.white("\n💻 Commands to run:"));
    commands.forEach((cmd, i) => {
      console.log(chalk.gray(`  ${i + 3}. `) + chalk.cyan(cmd));
    });
  }
}

/**
 * Print summary footer
 */
function printFooter() {
  console.log(chalk.gray("\n" + "═".repeat(50)));
}

/**
 * Print next steps after scaffolding
 */
export function printNextSteps(projectName, runInstall, runDevServer) {
  console.log(chalk.green(`\n✅ Project ${projectName} is ready!\n`));

  if (!runInstall) {
    console.log(chalk.cyan("Next steps:"));
    console.log(chalk.gray(`  cd ${projectName}`));
    console.log(chalk.gray("  npm install"));
    console.log(chalk.gray("  npm run dev\n"));
  } else if (!runDevServer) {
    console.log(chalk.cyan("Next steps:"));
    console.log(chalk.gray(`  cd ${projectName}`));
    console.log(chalk.gray("  npm run dev\n"));
  }
}
