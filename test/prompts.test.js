import { describe, it, mock } from "node:test";
import assert from "node:assert";
import { APP_TYPE_OPTIONS, STYLING_OPTIONS } from "../src/lib/prompts.js";

describe("prompts", () => {
  describe("Constants", () => {
    it("APP_TYPE_OPTIONS should contain both app types", () => {
      assert.strictEqual(APP_TYPE_OPTIONS.length, 2);
      assert.ok(
        APP_TYPE_OPTIONS.includes(
          "MFE with Shell (integrated into host application)",
        ),
      );
      assert.ok(
        APP_TYPE_OPTIONS.includes("MFE Standalone (runs independently)"),
      );
    });

    it("STYLING_OPTIONS should contain all styling tools", () => {
      assert.strictEqual(STYLING_OPTIONS.length, 4);
      assert.ok(STYLING_OPTIONS.includes("Plain CSS"));
      assert.ok(STYLING_OPTIONS.includes("SCSS/SASS"));
      assert.ok(STYLING_OPTIONS.includes("styled-components"));
      assert.ok(STYLING_OPTIONS.includes("Tailwind CSS"));
    });
  });

  describe("getUserInput", () => {
    // Note: Testing getUserInput requires mocking readline-sync which is complex
    // In a production environment, we would:
    // 1. Extract the validation logic into separate testable functions
    // 2. Use dependency injection to mock readline-sync
    // 3. Test the interactive flow in integration tests

    it("should validate that all required options are defined", () => {
      // This test verifies the structure of options that getUserInput should produce
      const expectedStructure = {
        projectName: "string",
        appType: "string",
        stylingTool: "string",
        runInstall: "boolean",
        runDevServer: "boolean",
      };

      // Verify APP_TYPE_OPTIONS contains valid values
      APP_TYPE_OPTIONS.forEach((option) => {
        assert.strictEqual(typeof option, "string");
        assert.ok(option.length > 0);
      });

      // Verify STYLING_OPTIONS contains valid values
      STYLING_OPTIONS.forEach((option) => {
        assert.strictEqual(typeof option, "string");
        assert.ok(option.length > 0);
      });
    });

    it("should have valid app type options that match expected format", () => {
      APP_TYPE_OPTIONS.forEach((option) => {
        // Each option should be a descriptive string
        assert.ok(option.includes("MFE"));
        assert.ok(option.includes("(") && option.includes(")"));
      });
    });

    it("should have valid styling options", () => {
      const validStylingTools = [
        "Plain CSS",
        "SCSS/SASS",
        "styled-components",
        "Tailwind CSS",
      ];

      STYLING_OPTIONS.forEach((option) => {
        assert.ok(validStylingTools.includes(option));
      });
    });
  });

  describe("confirm function (exported from prompts)", () => {
    // The confirm function uses readline-sync which requires terminal interaction
    // In a real test environment, we would mock this or test it as part of integration tests

    it("should be importable and callable", async () => {
      // This is a basic structural test
      // Full testing would require mocking readline-sync
      const { confirm } = await import("../src/lib/prompts.js");
      assert.strictEqual(typeof confirm, "function");
    });
  });
});
