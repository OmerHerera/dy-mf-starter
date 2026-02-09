import chalk from "chalk";

/**
 * Parse command line arguments
 * @param {string[]} args - Command line arguments
 * @returns {object} Parsed options
 */
export function parseArgs(args) {
  const options = {
    dryRun: false,
    projectName: null,
    skipInstall: false,
    skipDevServer: false,
    verbose: false,
  };

  for (const arg of args) {
    if (arg === "--dry-run" || arg === "-d") {
      options.dryRun = true;
    } else if (arg === "--skip-install") {
      options.skipInstall = true;
    } else if (arg === "--skip-dev") {
      options.skipDevServer = true;
    } else if (arg === "--verbose" || arg === "-v") {
      options.verbose = true;
    } else if (arg === "--help" || arg === "-h") {
      printHelp();
      process.exit(0);
    } else if (!arg.startsWith("-")) {
      options.projectName = arg;
    }
  }

  return options;
}

/**
 * Print help message
 */
export function printHelp() {
  console.log(chalk.cyan("\n📚 DY MF Starter - Usage:\n"));
  console.log("  npx dy-mf-starter [project-name] [options]\n");
  console.log(chalk.yellow("Options:"));
  console.log("  --dry-run, -d     Show what would be done without executing");
  console.log("  --skip-install    Skip npm install step");
  console.log("  --skip-dev        Skip starting the dev server");
  console.log("  --verbose, -v     Show detailed logging");
  console.log("  --help, -h        Show this help message\n");
}
