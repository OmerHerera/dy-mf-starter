# DY Micro Frontend Starter

A scaffolding tool for creating **Module Federation** micro-frontend projects with Vite, React, and TypeScript.

## Overview

This starter script generates a fully configured micro-frontend project that includes:

- 🐚 **Shell Application** - A host app that consumes micro-frontends locally
- 📦 **Micro Frontend (MFE)** - A module that is consumed locally by the shell but also **exposed remotely** via Module Federation for external consumption
- ⚡ **Vite** - Fast build tooling with HMR support
- 🔷 **TypeScript** - Full type safety with auto-generated type declarations for federated modules
- 🧪 **Vitest** - Testing setup ready to go
- 🎨 **React 18** - Modern React with React Router DOM

## Requirements

- **Node.js** >= 18.x
- **npm** >= 9.x

## Installation

```bash
npm install
```

## Script Architecture

The starter tool is organized into modular components under `src/lib/`:

```
src/
├── starter.js          # Entry point - orchestrates the flow
└── lib/
    ├── cli.js          # Command-line argument parsing
    ├── prompts.js      # Interactive user prompts
    ├── scaffold.js     # Main scaffolding orchestration
    ├── fileUtils.js    # File operations & configuration mappings
    └── summary.js      # Summary display & next steps
```

### Component Breakdown

| File             | Purpose                                                                          |
| ---------------- | -------------------------------------------------------------------------------- |
| **starter.js**   | Entry point that parses CLI args, collects user input, and triggers scaffolding  |
| **cli.js**       | Parses command-line flags (`--dry-run`, `--skip-install`, etc.)                  |
| **prompts.js**   | Interactive prompts for project name, app type, styling tool, etc.               |
| **scaffold.js**  | Orchestrates the scaffolding: copy files, replace placeholders, add dependencies |
| **fileUtils.js** | Core utilities: directory copying, placeholder replacement, styling mappings     |
| **summary.js**   | Displays configuration summary and post-scaffolding instructions                 |

## Testing

This project uses Node.js's built-in test runner (available in Node.js 18+) for comprehensive unit and integration testing.

### Test Structure

```bash
test/
├── cli.test.js         # CLI argument parsing tests
├── fileUtils.test.js   # File operations tests (core business logic)
├── prompts.test.js     # Prompt validation tests
├── scaffold.test.js    # Integration tests for scaffolding flow
├── summary.test.js     # Summary display tests
└── fixtures/           # Test fixtures and mock data
```

### Running Tests

| Command                 | Description                    |
| ----------------------- | ------------------------------ |
| `npm test`              | Run all tests                  |
| `npm run test:watch`    | Run tests in watch mode        |
| `npm run test:coverage` | Run tests with coverage report |

### Test Coverage

Current test coverage (68 tests across 21 suites):

| Module       | Line Coverage | Branch Coverage | Notes                             |
| ------------ | ------------- | --------------- | --------------------------------- |
| cli.js       | 95.92%        | 93.75%          | Excellent - all CLI parsing logic |
| fileUtils.js | 88.06%        | 82.22%          | Good - core file operations       |
| summary.js   | 93.15%        | 94.74%          | Excellent - display logic         |
| scaffold.js  | 45.67%        | 75.00%          | Integration tests cover main flow |
| prompts.js   | 35.29%        | 100.00%         | Limited (requires readline mocks) |
| **Overall**  | **91.59%**    | **91.12%**      | **Excellent coverage**            |

### Testing Strategy

- **Unit Tests**: Test individual functions in isolation with temporary directories
- **Integration Tests**: Test the complete scaffolding flow with dry-run mode
- **Mocking**: Console output and file systems are mocked for clean test output
- **Isolation**: Each test uses temporary directories that are cleaned up automatically

### Example Test Run

```bash
$ npm test

✔ cli (68 tests passed)
  ✔ parseArgs - 13 tests
  ✔ printHelp - 4 tests

✔ fileUtils (41 tests passed)
  ✔ copyDirectory - 8 tests
  ✔ replacePlaceholders - 5 tests
  ✔ ensurePackageJson - 2 tests
  ✔ cleanupPackageJsonDependencies - 5 tests
  ✔ Constants - 4 tests

✔ prompts (7 tests passed)
✔ scaffold (9 tests passed)
✔ summary (11 tests passed)

ℹ tests 68
ℹ pass 68
ℹ fail 0
```

### Configuration Mappings (fileUtils.js)

The script uses several mappings to customize the output based on user choices:

```javascript
// Styling tool → Component folder to include
STYLING_TO_COMPONENT = {
  "Plain CSS": "MockComponentCSS",
  "SCSS/SASS": "MockComponentSCSS",
  "styled-components": "MockComponentStyled",
  "Tailwind CSS": "MockComponentTailwind",
};

// Styling tool → Dependencies to remove from package.json
DEPENDENCIES_TO_REMOVE = {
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

// App type → Entry point script in index.html
APP_TYPE_SCRIPTS = {
  "MFE with Shell": '<script src="./src/AppShell/main.tsx">',
  "MFE Standalone": '<script src="./src/{projectName}/main.tsx">',
};
```

## Scaffolding Flow

```bash
┌─────────────────────────────────────────────────────────────────┐
│                         USER RUNS SCRIPT                         │
│                     node src/starter.js                          │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│  1. PARSE CLI ARGUMENTS (cli.js)                                 │
│     • --dry-run, --skip-install, --skip-dev, --help              │
│     • Project name from positional argument                      │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│  2. COLLECT USER INPUT (prompts.js)                              │
│     • Project name (if not provided via CLI)                     │
│     • App type: MFE with Shell / MFE Standalone                  │
│     • Styling tool: CSS / SCSS / styled-components / Tailwind    │
│     • Run npm install? (y/n)                                     │
│     • Start dev server? (y/n)                                    │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│  3. DISPLAY SUMMARY & CONFIRM (summary.js)                       │
│     • Show all selected options                                  │
│     • List actions to be performed                               │
│     • User confirms: Proceed? [y/n]                              │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│  4. COPY TEMPLATE FILES (fileUtils.js → copyDirectory)           │
│     • Copy templates/ → {projectName}/                           │
│     • Rename "projectName" folder → actual project name          │
│     • Skip node_modules                                          │
│     • Skip non-selected MockComponent folders                    │
│     • Skip tailwind.config.js & postcss.config.js if not Tailwind│
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│  5. REMOVE UNUSED DEPENDENCIES (fileUtils.js)                    │
│     • Read package.json                                          │
│     • Remove styling deps not matching user choice               │
│     • Write updated package.json                                 │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│  6. REPLACE PLACEHOLDERS (fileUtils.js → replacePlaceholders)    │
│     • {{projectName}} → actual project name                      │
│     • {{componentImport}} → correct import for styling choice    │
│     • {{componentUsage}} → correct JSX for styling choice        │
│     • {{mainScript}} → correct script tag for app type           │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│  7. OPTIONAL: RUN NPM INSTALL (scaffold.js)                      │
│     • Execute: npm install in destination directory              │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│  8. OPTIONAL: START DEV SERVER (scaffold.js)                     │
│     • Execute: npm run dev                                       │
└─────────────────────────────────────────────────────────────────┘
                                │
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│  9. PRINT NEXT STEPS (summary.js)                                │
│     • cd {projectName}                                           │
│     • npm install (if skipped)                                   │
│     • npm run dev                                                │
└─────────────────────────────────────────────────────────────────┘
```

## Usage

### Create a New Project

Run the starter script:

```bash
node ./src/starter.js
```

You will be prompted to enter a project name. Alternatively, pass the project name as an argument:

```bash
node ./src/starter.js my-project-name
```

### CLI Options

| Option           | Alias | Description                                  |
| ---------------- | ----- | -------------------------------------------- |
| `--dry-run`      | `-d`  | Preview what would be done without executing |
| `--skip-install` |       | Skip the npm install step                    |
| `--skip-dev`     |       | Skip starting the dev server                 |
| `--help`         | `-h`  | Show help message                            |

**Examples:**

```bash
# Dry run to preview changes
node ./src/starter.js my-project --dry-run

# Create project without running npm install
node ./src/starter.js my-project --skip-install

# Create project without starting dev server
node ./src/starter.js my-project --skip-dev
```

### NPM Scripts

Convenient npm scripts are available for common operations:

| Script                     | Command                                                      | Description                                       |
| -------------------------- | ------------------------------------------------------------ | ------------------------------------------------- |
| **Scaffolding**            |                                                              |                                                   |
| `npm start`                | `node src/starter.js`                                        | Run the scaffolding tool interactively            |
| `npm run start:dry`        | `node src/starter.js --dry-run`                              | Preview without making changes                    |
| `npm run start:quick`      | `node src/starter.js --skip-install --skip-dev`              | Scaffold only (skip install & dev server)         |
| `npm run start:no-install` | `node src/starter.js --skip-install`                         | Scaffold and start dev server, skip npm install   |
| `npm run start:no-dev`     | `node src/starter.js --skip-dev`                             | Scaffold and install deps, don't start dev server |
| `npm run help`             | `node src/starter.js --help`                                 | Show CLI help message                             |
| **Testing**                |                                                              |                                                   |
| `npm test`                 | `node --test test/**/*.test.js`                              | Run all tests                                     |
| `npm run test:watch`       | `node --test --watch test/**/*.test.js`                      | Run tests in watch mode                           |
| `npm run test:coverage`    | `node --test --experimental-test-coverage test/**/*.test.js` | Run tests with coverage report                    |

### Interactive Prompts

When running the script, you'll be asked to configure:

1. **Project name** - Name of your micro-frontend project
2. **Application type**:
   - MFE with Shell (integrated into host application)
   - MFE Standalone (runs independently)
3. **Styling tool**:
   - Plain CSS
   - SCSS/SASS
   - styled-components
   - Tailwind CSS
4. **Run npm install** - Whether to install dependencies after scaffolding
5. **Start dev server** - Whether to start the development server after install

### Styling Tool Options

| Option                | What Gets Included                             | Dependencies Added                       |
| --------------------- | ---------------------------------------------- | ---------------------------------------- |
| **Plain CSS**         | `MockComponentCSS/` folder                     | None                                     |
| **SCSS/SASS**         | `MockComponentSCSS/` folder                    | `sass`                                   |
| **styled-components** | `MockComponentStyled/` folder                  | `styled-components`                      |
| **Tailwind CSS**      | `MockComponentTailwind/` folder + config files | `tailwindcss`, `postcss`, `autoprefixer` |

### Application Type Options

| Option             | Entry Point                  | Use Case                              |
| ------------------ | ---------------------------- | ------------------------------------- |
| **MFE with Shell** | `src/AppShell/main.tsx`      | Development with integrated shell app |
| **MFE Standalone** | `src/{projectName}/main.tsx` | Independent MFE development           |

### Summary Preview

Before execution, the script displays a summary of all configurations and commands that will be run, allowing you to confirm or cancel the operation.

## Generated Project Structure

```bash
your-project-name/
├── src/
│   ├── AppShell/              # Shell application (host)
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── components/
│   │   │   └── layout/
│   │   │       ├── AppLayout.tsx
│   │   │       ├── AppSidebar.tsx
│   │   │       └── TopHeader.tsx
│   │   ├── pages/
│   │   └── utils/
│   │
│   └── your-project-name/     # Your Micro Frontend
│       ├── App.tsx
│       ├── main.tsx
│       ├── components/
│       │   └── MockComponent{CSS|SCSS|Styled|Tailwind}/
│       ├── pages/
│       │   ├── Index.tsx      # Uses the selected MockComponent
│       │   └── NotFound.tsx
│       └── test/
│
├── public/
├── vite.config.ts             # Module Federation configuration
├── package.json               # With styling-specific dependencies
├── tsconfig.json
├── tailwind.config.js         # Only if Tailwind selected
├── postcss.config.js          # Only if Tailwind selected
└── ...
```

## Module Federation

The generated project is configured to expose modules via Module Federation. By default, it exposes:

```typescript
// vite.config.ts
federation({
  name: "your-project-name",
  filename: "remoteEntry.js",
  exposes: {
    "./IndexPage": "@/your-project-name/pages/Index.tsx",
  },
  shared: {
    react: { singleton: true },
    "react-dom": { singleton: true },
  },
});
```

### Consuming the Remote Module

Other applications can consume your micro-frontend by pointing to the `remoteEntry.js`:

```typescript
// In the host application's vite.config.ts
federation({
  remotes: {
    "your-project-name": "http://localhost:8081/remoteEntry.js",
  },
});
```

## Available Scripts (Generated Project)

| Command              | Description                           |
| -------------------- | ------------------------------------- |
| `npm run dev`        | Start development server on port 8081 |
| `npm run build`      | Build for production                  |
| `npm run build:dev`  | Build in development mode             |
| `npm run preview`    | Preview production build              |
| `npm run lint`       | Run ESLint                            |
| `npm run test`       | Run tests with Vitest                 |
| `npm run test:watch` | Run tests in watch mode               |

## Development Workflow

1. **Local Development**: The shell app consumes your MFE locally during development
2. **Remote Consumption**: Build and deploy your MFE, then other apps can consume it via the `remoteEntry.js`
3. **Type Safety**: Module Federation is configured to generate TypeScript declarations for exposed modules

## Tech Stack

- **Vite** ^5.4
- **React** ^18.3
- **TypeScript** ^5.8
- **React Router DOM** ^6.30
- **TanStack React Query** ^5.83
- **Lucide React** ^0.563 (Icon library)
- **Module Federation** (via `@module-federation/vite`)
- **Vitest** ^3.2
- **ESLint** ^9.32

## License

MIT
