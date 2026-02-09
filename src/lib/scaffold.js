import path from "path";
import { execSync } from "child_process";
import chalk from "chalk";
import { displaySummary, printNextSteps } from "./summary.js";
import {
  copyDirectory,
  replacePlaceholders,
  ensurePackageJson,
  getTemplatesDir,
  cleanupPackageJsonDependencies,
  COMPONENT_IMPORTS,
  COMPONENT_USAGE,
  APP_TYPE_SCRIPTS,
} from "./fileUtils.js";

/**
 * Main scaffolding function
 * @param {object} options - Project options
 * @param {string} currentFileUrl - import.meta.url for resolving paths
 */
export function scaffoldProject(options, currentFileUrl) {
  console.log(chalk.green(`Starting scaffoldProject function...`));
  const {
    projectName,
    dryRun,
    runInstall,
    runDevServer,
    stylingTool,
    appType,
  } = options;

  const sourceDir = getTemplatesDir(currentFileUrl);
  const destinationDir = path.resolve(process.cwd(), projectName);

  // Display summary and get confirmation
  const shouldProceed = displaySummary(options, sourceDir, destinationDir);

  if (!shouldProceed) {
    console.log(
      chalk.cyan("\n📋 Dry run complete. Review the above summary.\n"),
    );
    return;
  }

  console.log(chalk.cyan(`\n✏️ Scaffolding project: ${projectName}\n`));

  console.log(
    chalk.cyan(
      `Invoking copyDirectory with source: ${sourceDir}, destination: ${destinationDir}`,
    ),
  );

  console.log(
    chalk.green(
      `Calling copyDirectory with source: ${sourceDir}, destination: ${destinationDir}`,
    ),
  );

  copyDirectory(sourceDir, destinationDir, projectName, dryRun, stylingTool);

  if (!dryRun) {
    ensurePackageJson(destinationDir, sourceDir);
    cleanupPackageJsonDependencies(destinationDir, stylingTool);

    // Build replacements including styling-specific placeholders
    const mainScript =
      typeof APP_TYPE_SCRIPTS[appType] === "function"
        ? APP_TYPE_SCRIPTS[appType](projectName)
        : APP_TYPE_SCRIPTS[appType];

    const replacements = {
      projectName,
      componentImport: COMPONENT_IMPORTS[stylingTool](projectName),
      componentUsage: COMPONENT_USAGE[stylingTool],
      mainScript,
      stylingTool,
    };
    console.log(chalk.blue(`Replacements object:`, replacements));
    if (destinationDir.endsWith("MockComponentCSS.tsx")) {
      console.log(
        chalk.yellow(`Replacing placeholders in MockComponentCSS.tsx`),
      );
    }
    replacePlaceholders(destinationDir, replacements, dryRun);

    if (runInstall) {
      runNpmInstall(destinationDir);

      if (runDevServer) {
        startDevServer(destinationDir);
      }
    }

    printNextSteps(projectName, runInstall, runDevServer);
  }
}

/**
 * Run npm install in the destination directory
 * @param {string} destinationDir - Destination directory
 */
function runNpmInstall(destinationDir) {
  console.log(chalk.cyan("\n📦 Installing dependencies..."));
  try {
    console.log(chalk.cyan(`🏃🏽 Running npm install in ${destinationDir}`));
    execSync("npm install", { cwd: destinationDir, stdio: "inherit" });
    console.log(chalk.green("✅ npm install completed successfully."));
  } catch (error) {
    console.error(chalk.red("Error during npm install:"), error.message);
    process.exit(1);
  }
}

/**
 * Start the development server
 * @param {string} destinationDir - Destination directory
 */
function startDevServer(destinationDir) {
  console.log(chalk.cyan("\n🚀 Starting development server..."));
  try {
    execSync("npm run dev", { cwd: destinationDir, stdio: "inherit" });
  } catch (error) {
    console.error(chalk.red("Error starting dev server:"), error.message);
    process.exit(1);
  }
}
