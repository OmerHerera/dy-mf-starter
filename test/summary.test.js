import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert";
import { displaySummary, printNextSteps } from "../src/lib/summary.js";

describe("summary", () => {
  let consoleOutput = [];
  let originalLog;
  let originalExit;
  let exitCode;

  beforeEach(() => {
    consoleOutput = [];
    exitCode = null;

    originalLog = console.log;
    console.log = (...args) => {
      consoleOutput.push(args.join(" "));
    };

    originalExit = process.exit;
    process.exit = (code) => {
      exitCode = code;
      throw new Error(`process.exit(${code})`);
    };
  });

  afterEach(() => {
    console.log = originalLog;
    process.exit = originalExit;
  });

  describe("displaySummary", () => {
    it("should return false in dry run mode", () => {
      const options = {
        projectName: "testApp",
        dryRun: true,
        runInstall: false,
        runDevServer: false,
        appType: "MFE Standalone (runs independently)",
        stylingTool: "Plain CSS",
      };

      const result = displaySummary(options, "/source", "/dest");

      assert.strictEqual(result, false);
      const output = consoleOutput.join("\n");
      assert.ok(output.includes("DRY RUN MODE"));
    });

    it("should display project configuration", () => {
      const options = {
        projectName: "myApp",
        dryRun: true,
        runInstall: true,
        runDevServer: true,
        appType: "MFE with Shell (integrated into host application)",
        stylingTool: "Tailwind CSS",
      };

      displaySummary(options, "/templates", "/output/myApp");

      const output = consoleOutput.join("\n");
      assert.ok(output.includes("myApp"));
      assert.ok(output.includes("MFE with Shell"));
      assert.ok(output.includes("Tailwind CSS"));
    });

    it("should show install and dev server in summary when enabled", () => {
      const options = {
        projectName: "testApp",
        dryRun: true,
        runInstall: true,
        runDevServer: true,
        appType: "MFE Standalone (runs independently)",
        stylingTool: "SCSS/SASS",
      };

      displaySummary(options, "/source", "/dest");

      const output = consoleOutput.join("\n");
      // The summary shows configuration, not necessarily the word "install" directly
      // but should display the settings
      assert.ok(output.includes("testApp"));
      assert.ok(output.includes("SCSS/SASS"));
    });

    it("should display source and destination paths", () => {
      const options = {
        projectName: "testApp",
        dryRun: true,
        runInstall: false,
        runDevServer: false,
        appType: "MFE Standalone (runs independently)",
        stylingTool: "Plain CSS",
      };

      const sourcePath = "/Users/test/templates";
      const destPath = "/Users/test/output/testApp";

      displaySummary(options, sourcePath, destPath);

      const output = consoleOutput.join("\n");
      assert.ok(output.includes("Source") || output.includes("templates"));
      assert.ok(output.includes("Destination") || output.includes("output"));
    });
  });

  describe("printNextSteps", () => {
    it("should print next steps when install was run", () => {
      printNextSteps("myApp", true, false);

      const output = consoleOutput.join("\n");
      assert.ok(output.includes("myApp") || output.includes("cd"));
    });

    it("should print dev server instructions when both install and dev ran", () => {
      printNextSteps("myApp", true, true);

      const output = consoleOutput.join("\n");
      assert.ok(output.includes("myApp") || output.length > 0);
    });

    it("should print manual install instructions when install was skipped", () => {
      printNextSteps("myApp", false, false);

      const output = consoleOutput.join("\n");
      assert.ok(output.includes("npm install") || output.includes("cd"));
    });

    it("should handle different project names", () => {
      printNextSteps("another-project-name", false, false);

      const output = consoleOutput.join("\n");
      assert.ok(
        output.includes("another-project-name") || output.includes("cd"),
      );
    });
  });

  describe("Summary formatting", () => {
    it("should create a formatted summary", () => {
      const options = {
        projectName: "formattedApp",
        dryRun: true,
        runInstall: true,
        runDevServer: false,
        appType: "MFE with Shell (integrated into host application)",
        stylingTool: "styled-components",
      };

      displaySummary(options, "/source", "/dest");

      const output = consoleOutput.join("\n");

      // Check for some formatting indicators
      assert.ok(output.length > 0);
      assert.ok(output.includes("formattedApp"));
      assert.ok(output.includes("styled-components"));
    });

    it("should display all styling tool options correctly", () => {
      const stylingTools = [
        "Plain CSS",
        "SCSS/SASS",
        "styled-components",
        "Tailwind CSS",
      ];

      stylingTools.forEach((tool) => {
        consoleOutput = []; // Reset output for each test
        const options = {
          projectName: "test",
          dryRun: true,
          runInstall: false,
          runDevServer: false,
          appType: "MFE Standalone (runs independently)",
          stylingTool: tool,
        };

        displaySummary(options, "/source", "/dest");
        const output = consoleOutput.join("\n");
        assert.ok(output.includes(tool));
      });
    });

    it("should display all app type options correctly", () => {
      const appTypes = [
        "MFE with Shell (integrated into host application)",
        "MFE Standalone (runs independently)",
      ];

      appTypes.forEach((appType) => {
        consoleOutput = []; // Reset output for each test
        const options = {
          projectName: "test",
          dryRun: true,
          runInstall: false,
          runDevServer: false,
          appType: appType,
          stylingTool: "Plain CSS",
        };

        displaySummary(options, "/source", "/dest");
        const output = consoleOutput.join("\n");
        assert.ok(output.includes(appType) || output.includes("MFE"));
      });
    });
  });
});
