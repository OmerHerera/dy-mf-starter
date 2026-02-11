import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert";
import { parseArgs, printHelp } from "../src/lib/cli.js";

describe("cli", () => {
  describe("parseArgs", () => {
    it("should parse project name from arguments", () => {
      const options = parseArgs(["myProject"]);
      assert.strictEqual(options.projectName, "myProject");
    });

    it("should set dryRun flag with --dry-run", () => {
      const options = parseArgs(["--dry-run"]);
      assert.strictEqual(options.dryRun, true);
    });

    it("should set dryRun flag with -d shorthand", () => {
      const options = parseArgs(["-d"]);
      assert.strictEqual(options.dryRun, true);
    });

    it("should set skipInstall flag with --skip-install", () => {
      const options = parseArgs(["--skip-install"]);
      assert.strictEqual(options.skipInstall, true);
    });

    it("should set skipDevServer flag with --skip-dev", () => {
      const options = parseArgs(["--skip-dev"]);
      assert.strictEqual(options.skipDevServer, true);
    });

    it("should set verbose flag with --verbose", () => {
      const options = parseArgs(["--verbose"]);
      assert.strictEqual(options.verbose, true);
    });

    it("should set verbose flag with -v shorthand", () => {
      const options = parseArgs(["-v"]);
      assert.strictEqual(options.verbose, true);
    });

    it("should parse multiple flags together", () => {
      const options = parseArgs(["myProject", "--dry-run", "--verbose"]);
      assert.strictEqual(options.projectName, "myProject");
      assert.strictEqual(options.dryRun, true);
      assert.strictEqual(options.verbose, true);
    });

    it("should parse all flags with project name", () => {
      const options = parseArgs([
        "testApp",
        "--dry-run",
        "--skip-install",
        "--skip-dev",
        "--verbose",
      ]);
      assert.strictEqual(options.projectName, "testApp");
      assert.strictEqual(options.dryRun, true);
      assert.strictEqual(options.skipInstall, true);
      assert.strictEqual(options.skipDevServer, true);
      assert.strictEqual(options.verbose, true);
    });

    it("should handle no arguments", () => {
      const options = parseArgs([]);
      assert.strictEqual(options.projectName, null);
      assert.strictEqual(options.dryRun, false);
      assert.strictEqual(options.skipInstall, false);
      assert.strictEqual(options.skipDevServer, false);
      assert.strictEqual(options.verbose, false);
    });

    it("should ignore flags starting with hyphen as project name", () => {
      const options = parseArgs(["--some-flag", "projectName"]);
      assert.strictEqual(options.projectName, "projectName");
    });

    it("should use last non-flag argument as project name", () => {
      const options = parseArgs(["--verbose", "firstProject", "secondProject"]);
      assert.strictEqual(options.projectName, "secondProject");
    });

    it("should have correct default values", () => {
      const options = parseArgs([]);
      assert.strictEqual(options.dryRun, false);
      assert.strictEqual(options.projectName, null);
      assert.strictEqual(options.skipInstall, false);
      assert.strictEqual(options.skipDevServer, false);
      assert.strictEqual(options.verbose, false);
    });
  });

  describe("printHelp", () => {
    let consoleOutput = [];
    let originalLog;

    beforeEach(() => {
      consoleOutput = [];
      originalLog = console.log;
      console.log = (...args) => {
        consoleOutput.push(args.join(" "));
      };
    });

    afterEach(() => {
      console.log = originalLog;
    });

    it("should print help message", () => {
      printHelp();

      const output = consoleOutput.join("\n");
      assert.ok(output.includes("DY MF Starter"));
      assert.ok(output.includes("Usage"));
    });

    it("should include all command line options", () => {
      printHelp();

      const output = consoleOutput.join("\n");
      assert.ok(output.includes("--dry-run"));
      assert.ok(output.includes("-d"));
      assert.ok(output.includes("--skip-install"));
      assert.ok(output.includes("--skip-dev"));
      assert.ok(output.includes("--verbose"));
      assert.ok(output.includes("-v"));
      assert.ok(output.includes("--help"));
      assert.ok(output.includes("-h"));
    });

    it("should show usage example", () => {
      printHelp();

      const output = consoleOutput.join("\n");
      assert.ok(output.includes("npx dy-mf-starter"));
      assert.ok(output.includes("[project-name]"));
      assert.ok(output.includes("[options]"));
    });

    it("should describe each option", () => {
      printHelp();

      const output = consoleOutput.join("\n");
      assert.ok(output.includes("Show what would be done without executing"));
      assert.ok(output.includes("Skip npm install step"));
      assert.ok(output.includes("Skip starting the dev server"));
      assert.ok(output.includes("Show detailed logging"));
      assert.ok(output.includes("Show this help message"));
    });
  });
});
