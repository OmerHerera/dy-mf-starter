import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert";
import fs from "fs";
import path from "path";
import os from "os";
import {
  copyDirectory,
  replacePlaceholders,
  ensurePackageJson,
  cleanupPackageJsonDependencies,
  getTemplatesDir,
  STYLING_TO_COMPONENT,
  COMPONENT_IMPORTS,
  COMPONENT_USAGE,
  APP_TYPE_SCRIPTS,
} from "../src/lib/fileUtils.js";

describe("fileUtils", () => {
  let tempDir;
  let originalLog;
  let originalError;

  beforeEach(() => {
    // Create a temporary directory for each test
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "dy-mf-test-"));

    // Suppress console output during tests
    originalLog = console.log;
    originalError = console.error;
    console.log = () => {};
    console.error = () => {};
  });

  afterEach(() => {
    // Restore console
    console.log = originalLog;
    console.error = originalError;

    // Clean up temporary directory
    if (tempDir && fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  describe("copyDirectory", () => {
    it("should copy directory recursively", () => {
      const sourceDir = path.join(tempDir, "source");
      const destDir = path.join(tempDir, "dest");

      // Create source structure
      fs.mkdirSync(path.join(sourceDir, "subdir"), { recursive: true });
      fs.writeFileSync(path.join(sourceDir, "file1.txt"), "content1");
      fs.writeFileSync(path.join(sourceDir, "subdir", "file2.txt"), "content2");

      copyDirectory(
        sourceDir,
        destDir,
        "testProject",
        false,
        "Plain CSS",
        false,
      );

      // Verify files were copied
      assert.ok(fs.existsSync(destDir));
      assert.ok(fs.existsSync(path.join(destDir, "file1.txt")));
      assert.ok(fs.existsSync(path.join(destDir, "subdir", "file2.txt")));
      assert.strictEqual(
        fs.readFileSync(path.join(destDir, "file1.txt"), "utf-8"),
        "content1",
      );
    });

    it("should rename projectName folder to actual project name", () => {
      const sourceDir = path.join(tempDir, "source");
      const destDir = path.join(tempDir, "dest");

      // Create source with projectName folder
      fs.mkdirSync(path.join(sourceDir, "projectName"), { recursive: true });
      fs.writeFileSync(
        path.join(sourceDir, "projectName", "index.js"),
        "content",
      );

      copyDirectory(sourceDir, destDir, "myApp", false, "Plain CSS", false);

      // Verify projectName was renamed to myApp
      assert.ok(fs.existsSync(path.join(destDir, "myApp")));
      assert.ok(fs.existsSync(path.join(destDir, "myApp", "index.js")));
      assert.ok(!fs.existsSync(path.join(destDir, "projectName")));
    });

    it("should strip .template extension from files", () => {
      const sourceDir = path.join(tempDir, "source");
      const destDir = path.join(tempDir, "dest");

      fs.mkdirSync(sourceDir, { recursive: true });
      fs.writeFileSync(
        path.join(sourceDir, "Index.tsx.template"),
        "template content",
      );

      copyDirectory(
        sourceDir,
        destDir,
        "testProject",
        false,
        "Plain CSS",
        false,
      );

      // Verify .template was stripped
      assert.ok(fs.existsSync(path.join(destDir, "Index.tsx")));
      assert.ok(!fs.existsSync(path.join(destDir, "Index.tsx.template")));
      assert.strictEqual(
        fs.readFileSync(path.join(destDir, "Index.tsx"), "utf-8"),
        "template content",
      );
    });

    it("should skip node_modules directory", () => {
      const sourceDir = path.join(tempDir, "source");
      const destDir = path.join(tempDir, "dest");

      fs.mkdirSync(path.join(sourceDir, "node_modules", "package"), {
        recursive: true,
      });
      fs.writeFileSync(
        path.join(sourceDir, "node_modules", "package", "index.js"),
        "should not copy",
      );

      copyDirectory(
        sourceDir,
        destDir,
        "testProject",
        false,
        "Plain CSS",
        false,
      );

      // Verify node_modules was not copied
      assert.ok(!fs.existsSync(path.join(destDir, "node_modules")));
    });

    it("should skip tailwind config files when not using Tailwind", () => {
      const sourceDir = path.join(tempDir, "source");
      const destDir = path.join(tempDir, "dest");

      fs.mkdirSync(sourceDir, { recursive: true });
      fs.writeFileSync(path.join(sourceDir, "tailwind.config.js"), "config");
      fs.writeFileSync(path.join(sourceDir, "postcss.config.js"), "config");
      fs.writeFileSync(path.join(sourceDir, "other.js"), "other");

      copyDirectory(
        sourceDir,
        destDir,
        "testProject",
        false,
        "Plain CSS",
        false,
      );

      // Verify tailwind configs were skipped
      assert.ok(!fs.existsSync(path.join(destDir, "tailwind.config.js")));
      assert.ok(!fs.existsSync(path.join(destDir, "postcss.config.js")));
      assert.ok(fs.existsSync(path.join(destDir, "other.js")));
    });

    it("should include tailwind config files when using Tailwind CSS", () => {
      const sourceDir = path.join(tempDir, "source");
      const destDir = path.join(tempDir, "dest");

      fs.mkdirSync(sourceDir, { recursive: true });
      fs.writeFileSync(path.join(sourceDir, "tailwind.config.js"), "config");
      fs.writeFileSync(path.join(sourceDir, "postcss.config.js"), "config");

      copyDirectory(
        sourceDir,
        destDir,
        "testProject",
        false,
        "Tailwind CSS",
        false,
      );

      // Verify tailwind configs were included
      assert.ok(fs.existsSync(path.join(destDir, "tailwind.config.js")));
      assert.ok(fs.existsSync(path.join(destDir, "postcss.config.js")));
    });

    it("should only copy selected MockComponent folder", () => {
      const sourceDir = path.join(tempDir, "source");
      const destDir = path.join(tempDir, "dest");

      // Create all mock component folders
      fs.mkdirSync(path.join(sourceDir, "MockComponentCSS"), {
        recursive: true,
      });
      fs.mkdirSync(path.join(sourceDir, "MockComponentSCSS"), {
        recursive: true,
      });
      fs.mkdirSync(path.join(sourceDir, "MockComponentStyled"), {
        recursive: true,
      });
      fs.mkdirSync(path.join(sourceDir, "MockComponentTailwind"), {
        recursive: true,
      });

      copyDirectory(
        sourceDir,
        destDir,
        "testProject",
        false,
        "SCSS/SASS",
        false,
      );

      // Verify only SCSS component was copied
      assert.ok(!fs.existsSync(path.join(destDir, "MockComponentCSS")));
      assert.ok(fs.existsSync(path.join(destDir, "MockComponentSCSS")));
      assert.ok(!fs.existsSync(path.join(destDir, "MockComponentStyled")));
      assert.ok(!fs.existsSync(path.join(destDir, "MockComponentTailwind")));
    });

    it("should perform dry run without creating files", () => {
      const sourceDir = path.join(tempDir, "source");
      const destDir = path.join(tempDir, "dest");

      fs.mkdirSync(sourceDir, { recursive: true });
      fs.writeFileSync(path.join(sourceDir, "file.txt"), "content");

      copyDirectory(
        sourceDir,
        destDir,
        "testProject",
        true,
        "Plain CSS",
        false,
      );

      // Verify destination was not created
      assert.ok(!fs.existsSync(destDir));
    });
  });

  describe("replacePlaceholders", () => {
    it("should replace placeholders in files", () => {
      const dir = path.join(tempDir, "project");
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(
        path.join(dir, "test.txt"),
        "Project: {{projectName}}, Tool: {{stylingTool}}",
      );

      const replacements = {
        projectName: "myApp",
        stylingTool: "Plain CSS",
      };

      replacePlaceholders(dir, replacements, false, false);

      const content = fs.readFileSync(path.join(dir, "test.txt"), "utf-8");
      assert.strictEqual(content, "Project: myApp, Tool: Plain CSS");
    });

    it("should replace placeholders in nested directories", () => {
      const dir = path.join(tempDir, "project");
      fs.mkdirSync(path.join(dir, "subdir"), { recursive: true });
      fs.writeFileSync(
        path.join(dir, "subdir", "nested.txt"),
        "Name: {{projectName}}",
      );

      replacePlaceholders(dir, { projectName: "testApp" }, false, false);

      const content = fs.readFileSync(
        path.join(dir, "subdir", "nested.txt"),
        "utf-8",
      );
      assert.strictEqual(content, "Name: testApp");
    });

    it("should handle multiple occurrences of same placeholder", () => {
      const dir = path.join(tempDir, "project");
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(
        path.join(dir, "test.txt"),
        "{{projectName}} is {{projectName}}",
      );

      replacePlaceholders(dir, { projectName: "myApp" }, false, false);

      const content = fs.readFileSync(path.join(dir, "test.txt"), "utf-8");
      assert.strictEqual(content, "myApp is myApp");
    });

    it("should not modify files in dry run mode", () => {
      const dir = path.join(tempDir, "project");
      fs.mkdirSync(dir, { recursive: true });
      const originalContent = "{{projectName}}";
      fs.writeFileSync(path.join(dir, "test.txt"), originalContent);

      replacePlaceholders(dir, { projectName: "myApp" }, true, false);

      const content = fs.readFileSync(path.join(dir, "test.txt"), "utf-8");
      assert.strictEqual(content, originalContent);
    });

    it("should handle complex placeholder values", () => {
      const dir = path.join(tempDir, "project");
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, "test.txt"), "{{componentImport}}");

      const complexReplacement = 'import Component from "@/app/Component";';
      replacePlaceholders(
        dir,
        { componentImport: complexReplacement },
        false,
        false,
      );

      const content = fs.readFileSync(path.join(dir, "test.txt"), "utf-8");
      assert.strictEqual(content, complexReplacement);
    });
  });

  describe("ensurePackageJson", () => {
    it("should not error if package.json exists", () => {
      const destDir = path.join(tempDir, "dest");
      const sourceDir = path.join(tempDir, "source");

      fs.mkdirSync(destDir, { recursive: true });
      fs.mkdirSync(sourceDir, { recursive: true });
      fs.writeFileSync(
        path.join(destDir, "package.json"),
        JSON.stringify({ name: "test" }),
      );

      // Should not throw
      assert.doesNotThrow(() => {
        ensurePackageJson(destDir, sourceDir);
      });
    });

    it("should copy package.json from source if missing in destination", () => {
      const destDir = path.join(tempDir, "dest");
      const sourceDir = path.join(tempDir, "source");

      fs.mkdirSync(destDir, { recursive: true });
      fs.mkdirSync(sourceDir, { recursive: true });
      fs.writeFileSync(
        path.join(sourceDir, "package.json"),
        JSON.stringify({ name: "source" }),
      );

      ensurePackageJson(destDir, sourceDir);

      assert.ok(fs.existsSync(path.join(destDir, "package.json")));
      const content = JSON.parse(
        fs.readFileSync(path.join(destDir, "package.json"), "utf-8"),
      );
      assert.strictEqual(content.name, "source");
    });
  });

  describe("cleanupPackageJsonDependencies", () => {
    it("should remove styled-components for Plain CSS", () => {
      const destDir = path.join(tempDir, "dest");
      fs.mkdirSync(destDir, { recursive: true });

      const packageJson = {
        name: "test",
        dependencies: {
          react: "^18.0.0",
          "styled-components": "^6.0.0",
        },
        devDependencies: {
          vite: "^5.0.0",
          postcss: "^8.0.0",
          sass: "^1.0.0",
          tailwindcss: "^3.0.0",
        },
      };

      fs.writeFileSync(
        path.join(destDir, "package.json"),
        JSON.stringify(packageJson),
      );

      cleanupPackageJsonDependencies(destDir, "Plain CSS");

      const updated = JSON.parse(
        fs.readFileSync(path.join(destDir, "package.json"), "utf-8"),
      );

      // Should keep react, remove styled-components
      assert.ok(updated.dependencies.react);
      assert.ok(!updated.dependencies["styled-components"]);

      // Should keep vite, remove postcss, sass, tailwindcss
      assert.ok(updated.devDependencies.vite);
      assert.ok(!updated.devDependencies.postcss);
      assert.ok(!updated.devDependencies.sass);
      assert.ok(!updated.devDependencies.tailwindcss);
    });

    it("should remove correct dependencies for SCSS/SASS", () => {
      const destDir = path.join(tempDir, "dest");
      fs.mkdirSync(destDir, { recursive: true });

      const packageJson = {
        dependencies: {
          react: "^18.0.0",
          "styled-components": "^6.0.0",
        },
        devDependencies: {
          sass: "^1.0.0",
          postcss: "^8.0.0",
          tailwindcss: "^3.0.0",
        },
      };

      fs.writeFileSync(
        path.join(destDir, "package.json"),
        JSON.stringify(packageJson),
      );

      cleanupPackageJsonDependencies(destDir, "SCSS/SASS");

      const updated = JSON.parse(
        fs.readFileSync(path.join(destDir, "package.json"), "utf-8"),
      );

      // Should keep sass, remove styled-components, postcss, tailwindcss
      assert.ok(!updated.dependencies["styled-components"]);
      assert.ok(updated.devDependencies.sass);
      assert.ok(!updated.devDependencies.postcss);
      assert.ok(!updated.devDependencies.tailwindcss);
    });

    it("should keep styled-components for styled-components option", () => {
      const destDir = path.join(tempDir, "dest");
      fs.mkdirSync(destDir, { recursive: true });

      const packageJson = {
        dependencies: {
          react: "^18.0.0",
          "styled-components": "^6.0.0",
        },
        devDependencies: {
          sass: "^1.0.0",
          postcss: "^8.0.0",
          tailwindcss: "^3.0.0",
        },
      };

      fs.writeFileSync(
        path.join(destDir, "package.json"),
        JSON.stringify(packageJson),
      );

      cleanupPackageJsonDependencies(destDir, "styled-components");

      const updated = JSON.parse(
        fs.readFileSync(path.join(destDir, "package.json"), "utf-8"),
      );

      // Should keep styled-components
      assert.ok(updated.dependencies["styled-components"]);
      // Should remove sass, postcss, tailwindcss
      assert.ok(!updated.devDependencies.sass);
      assert.ok(!updated.devDependencies.postcss);
      assert.ok(!updated.devDependencies.tailwindcss);
    });

    it("should keep only Tailwind dependencies for Tailwind CSS", () => {
      const destDir = path.join(tempDir, "dest");
      fs.mkdirSync(destDir, { recursive: true });

      const packageJson = {
        dependencies: {
          react: "^18.0.0",
          "styled-components": "^6.0.0",
        },
        devDependencies: {
          postcss: "^8.0.0",
          tailwindcss: "^3.0.0",
          sass: "^1.0.0",
        },
      };

      fs.writeFileSync(
        path.join(destDir, "package.json"),
        JSON.stringify(packageJson),
      );

      cleanupPackageJsonDependencies(destDir, "Tailwind CSS");

      const updated = JSON.parse(
        fs.readFileSync(path.join(destDir, "package.json"), "utf-8"),
      );

      // Should remove styled-components and sass
      assert.ok(!updated.dependencies["styled-components"]);
      assert.ok(!updated.devDependencies.sass);
      // Should keep postcss and tailwindcss
      assert.ok(updated.devDependencies.postcss);
      assert.ok(updated.devDependencies.tailwindcss);
    });

    it("should handle missing dependencies gracefully", () => {
      const destDir = path.join(tempDir, "dest");
      fs.mkdirSync(destDir, { recursive: true });

      const packageJson = {
        name: "test",
        dependencies: {},
        devDependencies: {},
      };

      fs.writeFileSync(
        path.join(destDir, "package.json"),
        JSON.stringify(packageJson),
      );

      // Should not throw
      assert.doesNotThrow(() => {
        cleanupPackageJsonDependencies(destDir, "Plain CSS");
      });
    });
  });

  describe("getTemplatesDir", () => {
    it("should resolve templates directory path", () => {
      // Use a mock file URL
      const mockFileUrl = "file:///Users/test/project/src/lib/fileUtils.js";
      const templatesDir = getTemplatesDir(mockFileUrl);

      assert.ok(templatesDir.includes("templates"));
      assert.ok(!templatesDir.includes("undefined"));
    });
  });

  describe("Constants", () => {
    it("STYLING_TO_COMPONENT should map all styling options", () => {
      assert.strictEqual(STYLING_TO_COMPONENT["Plain CSS"], "MockComponentCSS");
      assert.strictEqual(
        STYLING_TO_COMPONENT["SCSS/SASS"],
        "MockComponentSCSS",
      );
      assert.strictEqual(
        STYLING_TO_COMPONENT["styled-components"],
        "MockComponentStyled",
      );
      assert.strictEqual(
        STYLING_TO_COMPONENT["Tailwind CSS"],
        "MockComponentTailwind",
      );
    });

    it("COMPONENT_IMPORTS should be functions or strings for all styling options", () => {
      assert.strictEqual(typeof COMPONENT_IMPORTS["Plain CSS"], "function");
      assert.strictEqual(typeof COMPONENT_IMPORTS["SCSS/SASS"], "function");
      assert.strictEqual(
        typeof COMPONENT_IMPORTS["styled-components"],
        "function",
      );
      assert.strictEqual(typeof COMPONENT_IMPORTS["Tailwind CSS"], "function");

      // Test function outputs
      assert.ok(
        COMPONENT_IMPORTS["Plain CSS"]("testApp").includes("MockComponentCSS"),
      );
    });

    it("COMPONENT_USAGE should contain JSX for all styling options", () => {
      assert.ok(COMPONENT_USAGE["Plain CSS"].includes("MockComponentCSS"));
      assert.ok(COMPONENT_USAGE["SCSS/SASS"].includes("MockComponentSCSS"));
      assert.ok(
        COMPONENT_USAGE["styled-components"].includes("MockComponentStyled"),
      );
      assert.ok(
        COMPONENT_USAGE["Tailwind CSS"].includes("MockComponentTailwind"),
      );
    });

    it("APP_TYPE_SCRIPTS should handle both app types", () => {
      const shellScript =
        APP_TYPE_SCRIPTS["MFE with Shell (integrated into host application)"];
      assert.ok(shellScript.includes("AppShell"));

      const standaloneScript =
        APP_TYPE_SCRIPTS["MFE Standalone (runs independently)"];
      assert.strictEqual(typeof standaloneScript, "function");
      assert.ok(standaloneScript("testApp").includes("testApp"));
    });
  });
});
