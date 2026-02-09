import fs from "fs";
import path from "path";
import chalk from "chalk";

/** Map styling tool options to their corresponding MockComponent folder */
export const STYLING_TO_COMPONENT = {
  "Plain CSS": "MockComponentCSS",
  "SCSS/SASS": "MockComponentSCSS",
  "styled-components": "MockComponentStyled",
  "Tailwind CSS": "MockComponentTailwind",
};

/** Component import statements for each styling option */
export const COMPONENT_IMPORTS = {
  "Plain CSS": (projectName) =>
    `import MockComponentCSS from "@/${projectName}/components/MockComponentCSS/MockComponentCSS";`,
  "SCSS/SASS": (projectName) =>
    `import MockComponentSCSS from "@/${projectName}/components/MockComponentSCSS/MockComponentSCSS";`,
  "styled-components": (projectName) =>
    `import MockComponentStyled from "@/${projectName}/components/MockComponentStyled/MockComponentStyled";`,
  "Tailwind CSS": (projectName) =>
    `import MockComponentTailwind from "@/${projectName}/components/MockComponentTailwind/MockComponentTailwind";`,
};

/** Component JSX usage for each styling option */
export const COMPONENT_USAGE = {
  "Plain CSS": `{/* Example: Plain CSS approach */}
      <MockComponentCSS />`,
  "SCSS/SASS": `{/* Example: SCSS/SASS approach */}
      <MockComponentSCSS />`,
  "styled-components": `{/* Example: styled-components approach */}
      <MockComponentStyled />`,
  "Tailwind CSS": `{/* Example: Tailwind CSS approach */}
      <MockComponentTailwind />`,
};

/** Dependencies to REMOVE based on styling option */
export const DEPENDENCIES_TO_REMOVE = {
  "Plain CSS": {
    dependencies: ["styled-components"],
    devDependencies: ["postcss", "sass", "tailwindcss"],
  },
  "SCSS/SASS": {
    dependencies: ["styled-components"],
    devDependencies: ["postcss", "tailwindcss"],
  },
  "styled-components": {
    dependencies: [],
    devDependencies: ["postcss", "sass", "tailwindcss"],
  },
  "Tailwind CSS": {
    dependencies: ["styled-components"],
    devDependencies: ["sass"],
  },
};

/** Config files only needed for specific styling options */
const TAILWIND_CONFIG_FILES = ["tailwind.config.js", "postcss.config.js"];

/** All MockComponent folder names */
const ALL_MOCK_COMPONENTS = Object.values(STYLING_TO_COMPONENT);

/** Main script tag based on app type */
export const APP_TYPE_SCRIPTS = {
  "MFE with Shell (integrated into host application)": `<script type="module" src="./src/AppShell/main.tsx"></script>`,
  "MFE Standalone (runs independently)": (projectName) =>
    `<script type="module" src="./src/${projectName}/main.tsx"></script>`,
};

/**
 * Copy directory recursively
 * @param {string} source - Source directory path
 * @param {string} destination - Destination directory path
 * @param {string} projectName - Project name for folder renaming
 * @param {boolean} dryRun - Whether to perform a dry run
 * @param {string} stylingTool - Selected styling tool option
 * @param {boolean} verbose - Whether to show verbose logging
 */
export function copyDirectory(
  source,
  destination,
  projectName,
  dryRun = false,
  stylingTool = null,
  verbose = false,
) {
  if (!dryRun) {
    if (!fs.existsSync(destination)) {
      fs.mkdirSync(destination, { recursive: true });
    }
  }

  const entries = fs.readdirSync(source, { withFileTypes: true });
  const selectedComponent = stylingTool
    ? STYLING_TO_COMPONENT[stylingTool]
    : null;

  for (const entry of entries) {
    const sourcePath = path.join(source, entry.name);
    // Preserve original folder structure
    const destName = entry.name === "projectName" ? projectName : entry.name;
    const destinationPath = path.join(destination, destName);

    // Skip copying node_modules
    if (entry.name === "node_modules") {
      if (verbose) {
        console.log(chalk.yellow(`Skipping node_modules: ${sourcePath}`));
      }
      continue;
    }

    // Skip Tailwind config files if not using Tailwind CSS
    if (
      TAILWIND_CONFIG_FILES.includes(entry.name) &&
      stylingTool !== "Tailwind CSS"
    ) {
      if (verbose) {
        console.log(
          chalk.yellow(
            `Skipping ${entry.name} (Tailwind not selected): ${sourcePath}`,
          ),
        );
      }
      continue;
    }

    // Skip MockComponent folders that don't match the selected styling tool
    if (
      ALL_MOCK_COMPONENTS.includes(entry.name) &&
      entry.name !== selectedComponent
    ) {
      if (verbose) {
        console.log(
          chalk.yellow(
            `Skipping ${entry.name} (not selected styling): ${sourcePath}`,
          ),
        );
        console.log(
          chalk.yellow(
            `Checking mock component folder: ${entry.name} (Selected: ${selectedComponent})`,
          ),
        );
      }
      continue;
    }

    if (dryRun) {
      console.log(
        chalk.gray(`[DRY RUN] Would copy: ${sourcePath} -> ${destinationPath}`),
      );
    } else {
      if (entry.isDirectory()) {
        copyDirectory(
          sourcePath,
          destinationPath,
          projectName,
          dryRun,
          stylingTool,
          verbose,
        );
      } else {
        // Copy files, stripping .template extension if present
        let finalDestinationPath = destinationPath;
        if (entry.name.endsWith(".template")) {
          finalDestinationPath = destinationPath.replace(/\.template$/, "");
          if (verbose) {
            console.log(
              chalk.cyan(
                `Processing template: ${entry.name} -> ${path.basename(finalDestinationPath)}`,
              ),
            );
          }
        }
        fs.copyFileSync(sourcePath, finalDestinationPath);
      }
    }
  }
}

/**
 * Replace placeholders in all files within a directory
 * @param {string} directory - Directory path
 * @param {object} replacements - Key-value pairs for replacements
 * @param {boolean} dryRun - Whether to perform a dry run
 * @param {boolean} verbose - Whether to show verbose logging
 */
export function replacePlaceholders(
  directory,
  replacements,
  dryRun = false,
  verbose = false,
) {
  if (dryRun) {
    console.log(
      chalk.gray(`[DRY RUN] Would replace placeholders in: ${directory}`),
    );
    return;
  }

  const entries = fs.readdirSync(directory, { withFileTypes: true });

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      replacePlaceholders(entryPath, replacements, dryRun, verbose);
    } else {
      let content = fs.readFileSync(entryPath, "utf-8");
      for (const [placeholder, value] of Object.entries(replacements)) {
        const regex = new RegExp(`{{${placeholder}}}`, "g");
        content = content.replace(regex, value);
      }
      fs.writeFileSync(entryPath, content);
    }
  }
}

/**
 * Ensure package.json exists in destination
 * @param {string} destinationDir - Destination directory
 * @param {string} sourceDir - Source directory
 */
export function ensurePackageJson(destinationDir, sourceDir) {
  const packageJsonPath = path.join(destinationDir, "package.json");

  if (!fs.existsSync(packageJsonPath)) {
    console.error(
      chalk.red("Error: package.json is missing in the scaffolded project."),
    );
    console.log("Checking if package.json exists in the source directory...");

    const sourcePackageJson = path.join(sourceDir, "package.json");
    if (fs.existsSync(sourcePackageJson)) {
      console.log("package.json found in source. Copying...");
      fs.copyFileSync(sourcePackageJson, packageJsonPath);
      console.log("package.json copied successfully.");
    } else {
      console.error(
        chalk.red(
          "🔴 package.json is missing in the source directory as well.",
        ),
      );
      process.exit(1);
    }
  }
}

/**
 * Get the templates directory path
 * @param {string} currentFileUrl - import.meta.url of the calling file
 * @returns {string} Absolute path to templates directory
 */
export function getTemplatesDir(currentFileUrl) {
  return path.resolve(
    path.dirname(new URL(currentFileUrl).pathname),
    "../templates",
  );
}

/**
 * Remove styling-specific dependencies from package.json based on selection
 * @param {string} destinationDir - Destination directory
 * @param {string} stylingTool - Selected styling tool option
 */
export function cleanupPackageJsonDependencies(destinationDir, stylingTool) {
  const packageJsonPath = path.join(destinationDir, "package.json");

  if (!fs.existsSync(packageJsonPath)) {
    console.error(chalk.red("Error: package.json not found."));
    return;
  }

  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf-8"));
  const depsToRemove = DEPENDENCIES_TO_REMOVE[stylingTool];

  if (!depsToRemove) {
    return;
  }

  const removedDeps = [];

  // Remove dependencies
  depsToRemove.dependencies.forEach((dep) => {
    if (packageJson.dependencies && packageJson.dependencies[dep]) {
      delete packageJson.dependencies[dep];
      removedDeps.push(dep);
    }
  });

  // Remove devDependencies
  depsToRemove.devDependencies.forEach((dep) => {
    if (packageJson.devDependencies && packageJson.devDependencies[dep]) {
      delete packageJson.devDependencies[dep];
      removedDeps.push(dep);
    }
  });

  fs.writeFileSync(
    packageJsonPath,
    JSON.stringify(packageJson, null, 2) + "\n",
  );

  if (removedDeps.length > 0) {
    console.log(
      chalk.yellow(
        `🗑️  Removed unused dependencies: ${removedDeps.join(", ")}`,
      ),
    );
  }
}
