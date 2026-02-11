# Testing Guide

This directory contains comprehensive tests for the dy-mf-starter scaffolding tool.

## Overview

- **Testing Framework**: Node.js built-in test runner (Node 18+)
- **Test Files**: 5 test suites
- **Total Tests**: 68 tests
- **Coverage**: 91.59% line coverage, 91.12% branch coverage

## Test Files

### [cli.test.js](cli.test.js)

Tests CLI argument parsing logic.

**What it tests:**

- All flag combinations (`--dry-run`, `--skip-install`, `--skip-dev`, `--verbose`)
- Project name parsing from arguments
- Help message display
- Default values

**Coverage:** 95.92% line coverage

### [fileUtils.test.js](fileUtils.test.js) 🎯 HIGH PRIORITY

Tests core file operations - the most critical business logic.

**What it tests:**

- Directory copying with recursion
- Placeholder replacement in files
- Package.json dependency cleanup
- Template file handling (.template extension stripping)
- MockComponent folder filtering
- Tailwind config file handling
- Dry run mode

**Coverage:** 88.06% line coverage

### [prompts.test.js](prompts.test.js)

Tests prompt validation and configuration constants.

**What it tests:**

- APP_TYPE_OPTIONS structure
- STYLING_OPTIONS structure
- Input validation logic

**Coverage:** 35.29% (limited due to readline-sync dependency)

### [scaffold.test.js](scaffold.test.js) 🔗 INTEGRATION

Integration tests for the complete scaffolding flow.

**What it tests:**

- Full scaffolding process in dry-run mode
- Different styling tool combinations
- Different app type combinations
- Verbose mode output
- Skip install/dev server flags

**Coverage:** Tests main flow paths

### [summary.test.js](summary.test.js)

Tests summary display and next steps logic.

**What it tests:**

- Summary display formatting
- Configuration display
- Next steps instructions
- Command list generation

**Coverage:** 93.15% line coverage

## Running Tests

```bash
# Run all tests
npm test

# Run with watch mode (auto-rerun on file changes)
npm run test:watch

# Run with coverage report
npm run test:coverage
```

## Writing New Tests

### Test Template

```javascript
import { describe, it, beforeEach, afterEach } from "node:test";
import assert from "node:assert";
import fs from "fs";
import path from "path";
import os from "os";

describe("MyModule", () => {
  let tempDir;

  beforeEach(() => {
    // Create temp directory for test isolation
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "test-"));
  });

  afterEach(() => {
    // Clean up temp directory
    if (tempDir && fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it("should do something", () => {
    // Arrange
    const input = "test";

    // Act
    const result = myFunction(input);

    // Assert
    assert.strictEqual(result, "expected");
  });
});
```

### Best Practices

1. **Use temp directories** - Never modify real files in tests
2. **Clean up after yourself** - Use `afterEach()` to remove temp files
3. **Test isolation** - Each test should be independent
4. **Descriptive names** - Test names should clearly describe what they test
5. **Arrange-Act-Assert** - Follow the AAA pattern for clarity
6. **Mock console output** - Prevent cluttering test output

### Mocking Console Output

```javascript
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

it("should log something", () => {
  myFunction();
  const output = consoleOutput.join("\n");
  assert.ok(output.includes("expected text"));
});
```

## Coverage Goals

| Module       | Target | Current | Status |
| ------------ | ------ | ------- | ------ |
| cli.js       | 95%+   | 95.92%  | ✅     |
| fileUtils.js | 85%+   | 88.06%  | ✅     |
| summary.js   | 90%+   | 93.15%  | ✅     |
| scaffold.js  | 70%+   | 45.67%  | ⚠️     |
| prompts.js   | N/A    | 35.29%  | ⚠️     |

> **Note:** `prompts.js` has limited coverage because it relies on `readline-sync` for terminal interaction, which is difficult to test without complex mocking. The exported constants and validation logic are tested.

## Continuous Integration

These tests are designed to run in CI/CD pipelines:

```yaml
# Example GitHub Actions
- name: Run tests
  run: npm test

- name: Check coverage
  run: npm run test:coverage
```

## Debugging Tests

To debug a specific test:

```bash
# Run only cli tests
node --test test/cli.test.js

# Run with verbose output
node --test --test-reporter=spec test/cli.test.js

# Run a specific test by line number
node --test test/cli.test.js --test-name-pattern="should parse"
```

## Common Issues

### Tests hanging

- Likely due to unclosed file handles
- Make sure all `fs` operations are properly closed
- Check that temp directories are cleaned up

### Tests failing in CI but passing locally

- Check for hardcoded paths
- Ensure temp directory cleanup is working
- Verify Node.js version (requires 18+)

### Coverage below target

- Add tests for edge cases
- Test error handling paths
- Test all configuration combinations

## Contributing

When adding new features:

1. Write tests first (TDD approach)
2. Ensure new code has >80% coverage
3. Run `npm run test:coverage` before committing
4. Add test examples to this documentation
