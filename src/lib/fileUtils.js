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

/** Dependencies to add based on styling option */
export const STYLING_DEPENDENCIES = {
  "Plain CSS": { dependencies: {}, devDependencies: {} },
  "SCSS/SASS": { dependencies: {}, devDependencies: { sass: "^1.97.3" } },
  "styled-components": {
    dependencies: { "styled-components": "^6.3.8" },
    devDependencies: {},
  },
  "Tailwind CSS": {
    dependencies: {},
    devDependencies: {
      tailwindcss: "^3.4.19",
      postcss: "^8.5.6",
      autoprefixer: "^10.4.21",
    },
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
 */
export function copyDirectory(
  source,
  destination,
  projectName,
  dryRun = false,
  stylingTool = null,
) {
  console.log(chalk.cyan(`Traversing directory: ${source}`));
  console.log(
    chalk.green(
      `Starting copyDirectory with source: ${source}, destination: ${destination}`,
    ),
  );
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

    console.log(
      chalk.cyan(
        `Preparing to copy: ${sourcePath} -> ${destinationPath} (Renaming 'projectName' if applicable)`,
      ),
    );

    // Skip copying node_modules
    if (entry.name === "node_modules") {
      console.log(chalk.yellow(`Skipping node_modules: ${sourcePath}`));
      continue;
    }

    // Skip Tailwind config files if not using Tailwind CSS
    if (
      TAILWIND_CONFIG_FILES.includes(entry.name) &&
      stylingTool !== "Tailwind CSS"
    ) {
      console.log(
        chalk.yellow(
          `Skipping ${entry.name} (Tailwind not selected): ${sourcePath}`,
        ),
      );
      continue;
    }

    // Skip MockComponent folders that don't match the selected styling tool
    if (
      ALL_MOCK_COMPONENTS.includes(entry.name) &&
      entry.name !== selectedComponent
    ) {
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
      continue;
    }

    // Added logic to handle Index.tsx specifically
    if (entry.name === "Index.tsx" && stylingTool) {
      console.log(
        chalk.yellow(`Modifying Index.tsx for styling tool: ${stylingTool}`),
      );
      const content = fs.readFileSync(sourcePath, "utf-8");
      const modifiedContent =
        COMPONENT_IMPORTS[stylingTool](projectName) +
        "\n\n" +
        `const Index = () => {
  return (
    <>
      {/* Example: ${stylingTool} approach */}
      ${COMPONENT_USAGE[stylingTool]}
    </>
  );
};

export default Index;`;
      fs.writeFileSync(destinationPath, modifiedContent);
      console.log(
        chalk.green(
          `➡️ Modified and copied Index.tsx: ${sourcePath} -> ${destinationPath}`,
        ),
      );
    } else {
      if (dryRun) {
        console.log(
          chalk.gray(
            `[DRY RUN] Would copy: ${sourcePath} -> ${destinationPath}`,
          ),
        );
      } else {
        if (entry.isDirectory()) {
          copyDirectory(
            sourcePath,
            destinationPath,
            projectName,
            dryRun,
            stylingTool,
          );
        } else {
          // Copy files
          fs.copyFileSync(sourcePath, destinationPath);
          console.log(
            chalk.green(`➡️ Copied file: ${sourcePath} -> ${destinationPath}`),
          );
        }
      }
    }
  }
}

/**
 * Replace placeholders in all files within a directory
 * @param {string} directory - Directory path
 * @param {object} replacements - Key-value pairs for replacements
 * @param {boolean} dryRun - Whether to perform a dry run
 */
export function replacePlaceholders(directory, replacements, dryRun = false) {
  if (dryRun) {
    console.log(
      chalk.gray(`[DRY RUN] Would replace placeholders in: ${directory}`),
    );
    return;
  }

  console.log(chalk.blue(`Replacements object:`, replacements)); // Log replacements object
  console.log(chalk.blue(`Traversing directory: ${directory}`));
  const entries = fs.readdirSync(directory, { withFileTypes: true });

  for (const entry of entries) {
    const entryPath = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      replacePlaceholders(entryPath, replacements, dryRun);
    } else {
      let content = fs.readFileSync(entryPath, "utf-8");
      console.log(chalk.yellow(`Processing file: ${entryPath}`));
      console.log(
        chalk.gray(`Content before replacement in ${entryPath}:
${content}`),
      );
      for (const [placeholder, value] of Object.entries(replacements)) {
        const regex = new RegExp(`{{${placeholder}}}`, "g");
        if (regex.test(content)) {
          console.log(
            chalk.green(
              `Replacing placeholder {{${placeholder}}} with value: ${value}`,
            ),
          );
        }
        content = content.replace(regex, value);
      }
      console.log(
        chalk.gray(`Content after replacement in ${entryPath}:
${content}`),
      );
      fs.writeFileSync(entryPath, content);
      console.log(chalk.blue(`🔄 Replaced placeholders in: ${entryPath}`));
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
 * Add styling-specific dependencies to package.json
 * @param {string} destinationDir - Destination directory
 * @param {string} stylingTool - Selected styling tool option
 */
export function addStylingDependencies(destinationDir, stylingTool) {
  const packageJsonPath = path.join(destinationDir, "package.json");

  if (!fs.existsSync(packageJsonPath)) {
    console.error(chalk.red("Error: package.json not found."));
    return;
  }

  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf-8"));
  const stylingDeps = STYLING_DEPENDENCIES[stylingTool];

  if (!stylingDeps) {
    return;
  }

  // Add dependencies
  if (Object.keys(stylingDeps.dependencies).length > 0) {
    packageJson.dependencies = {
      ...packageJson.dependencies,
      ...stylingDeps.dependencies,
    };
    // Sort dependencies alphabetically
    packageJson.dependencies = Object.fromEntries(
      Object.entries(packageJson.dependencies).sort(([a], [b]) =>
        a.localeCompare(b),
      ),
    );
  }

  // Add devDependencies
  if (Object.keys(stylingDeps.devDependencies).length > 0) {
    packageJson.devDependencies = {
      ...packageJson.devDependencies,
      ...stylingDeps.devDependencies,
    };
    // Sort devDependencies alphabetically
    packageJson.devDependencies = Object.fromEntries(
      Object.entries(packageJson.devDependencies).sort(([a], [b]) =>
        a.localeCompare(b),
      ),
    );
  }

  fs.writeFileSync(
    packageJsonPath,
    JSON.stringify(packageJson, null, 2) + "\n",
  );

  const addedDeps = [
    ...Object.keys(stylingDeps.dependencies),
    ...Object.keys(stylingDeps.devDependencies),
  ];

  if (addedDeps.length > 0) {
    console.log(
      chalk.green(`📦 Added styling dependencies: ${addedDeps.join(", ")}`),
    );
  }
}
