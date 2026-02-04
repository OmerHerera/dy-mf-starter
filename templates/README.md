# DY Admin Shell (Module Federation Host)

A React-based shell application that serves as the **host** in a Module Federation architecture. This application dynamically loads remote micro-frontends at runtime, providing a seamless integration layer for distributed frontend modules.

## 🏗️ Architecture Overview

This project implements the **Module Federation** pattern using `@module-federation/vite`. It acts as a **shell/host** application that:

- Provides the main application layout (sidebar, header, routing)
- Dynamically loads remote micro-frontend modules at runtime
- Handles failures gracefully when remote modules are unavailable
- Shares common dependencies (React, React-DOM) to avoid duplication

```
┌─────────────────────────────────────────────────────────────┐
│                    Shell Application (Host)                  │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │   Sidebar   │  │   Header    │  │    Router/Layout    │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
│                                                              │
│  ┌─────────────────────────────────────────────────────────┐│
│  │                    Content Area                         ││
│  │  ┌─────────────────────────────────────────────────┐   ││
│  │  │     Remote Module (mfeExpWeb/CampaignsPage)     │   ││
│  │  │        Loaded via Module Federation              │   ││
│  │  └─────────────────────────────────────────────────┘   ││
│  └─────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
              ┌───────────────────────────────┐
              │   Remote MFE (mfeExpWeb)      │
              │   http://localhost:8080       │
              │   Exposes: CampaignsPage      │
              └───────────────────────────────┘
```

## 📁 Project Structure

```
dy-mf-adm-shell-dummy/
├── public/
│   └── robots.txt                    # SEO robots configuration
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx         # Main layout wrapper
│   │   │   ├── AppSidebar.tsx        # Navigation sidebar
│   │   │   └── TopHeader.tsx         # Top navigation header
│   │   ├── NavLink.tsx               # Enhanced NavLink component
│   │   └── RemoteModuleErrorBoundary.tsx  # ⭐ Error boundary for remote modules
│   ├── hooks/
│   │   └── use-mobile.tsx            # Mobile detection hook
│   ├── lib/
│   │   └── utils.ts                  # Utility functions (cn, etc.)
│   ├── pages/
│   │   ├── Index.tsx                 # Home page (loads remote CampaignsPage)
│   │   ├── Audiences.tsx             # Audiences page
│   │   └── NotFound.tsx              # 404 page
│   ├── styles/
│   │   ├── layout.css                # Layout-specific styles
│   │   └── pages.css                 # Page-specific styles
│   ├── test/
│   │   ├── setup.ts                  # Vitest setup
│   │   └── example.test.ts           # Example test file
│   ├── types/                        # TypeScript type definitions
│   ├── utils/
│   │   └── safeLazyLoad.tsx          # ⭐ Safe lazy loading with retries
│   ├── App.tsx                       # Main App component with routing
│   ├── App.css                       # App-level styles
│   ├── main.tsx                      # Application entry point
│   ├── index.css                     # Global styles
│   └── vite-env.d.ts                 # Vite type definitions
├── vite.config.ts                    # ⭐ Vite + Module Federation config
├── vitest.config.ts                  # Vitest test configuration
├── tsconfig.json                     # TypeScript configuration
├── package.json                      # Dependencies and scripts
└── eslint.config.js                  # ESLint configuration
```

## 🚀 Requirements

- **Node.js**: >= 18.x
- **npm**: >= 9.x (or yarn/pnpm)
- **Remote MFE**: The remote micro-frontend (`mfeExpWeb`) should be running on `http://localhost:8080`

## 📦 Tech Stack

| Technology                  | Purpose                   |
| --------------------------- | ------------------------- |
| **React 18**                | UI library                |
| **TypeScript**              | Type safety               |
| **Vite**                    | Build tool and dev server |
| **@module-federation/vite** | Module Federation plugin  |
| **React Router DOM v6**     | Client-side routing       |
| **TanStack React Query**    | Server state management   |
| **Lucide React**            | Icon library              |
| **Vitest**                  | Unit testing framework    |
| **Testing Library**         | React component testing   |

## 🛠️ Getting Started

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd dy-mf-adm-shell-dummy

# Install dependencies
npm install
```

### Development

```bash
# Start the development server (runs on port 8081)
npm run dev
```

The shell application will be available at `http://localhost:8081`.

> **Important**: Make sure the remote MFE (`mfeExpWeb`) is running on `http://localhost:8080` for full functionality.

### Available Scripts

| Command              | Description                           |
| -------------------- | ------------------------------------- |
| `npm run dev`        | Start development server on port 8081 |
| `npm run build`      | Build for production                  |
| `npm run build:dev`  | Build in development mode             |
| `npm run preview`    | Preview production build              |
| `npm run lint`       | Run ESLint                            |
| `npm run test`       | Run tests once                        |
| `npm run test:watch` | Run tests in watch mode               |

## 🔗 Module Federation Configuration

The Module Federation setup is configured in `vite.config.ts`:

```typescript
federation({
  name: "dy-mf-adm-shell-dummy",
  remotes: {
    mfeExpWeb: {
      name: "mfeExpWeb",
      entry: "http://localhost:8080/remoteEntry.js",
      type: "module",
    },
  },
  shared: {
    react: { singleton: true },
    "react-dom": { singleton: true },
  },
  dts: {
    consumeTypes: {
      remoteTypesFolder: "@mf-types",
    },
  },
}),
```

### Key Configuration Points

- **`name`**: Identifier for this application in the federation
- **`remotes`**: Declares remote modules this host can consume
  - `mfeExpWeb`: Remote MFE serving components at `http://localhost:8080`
- **`shared`**: Dependencies shared between host and remotes (singletons prevent duplicate React instances)
- **`dts`**: TypeScript type consumption from remote modules

### Importing Remote Modules

Remote modules are imported dynamically:

```typescript
// Dynamic import of a remote module
const CampaignsPage = safeLazyLoad(
  () => import("mfeExpWeb/CampaignsPage"),
  "CampaignsPage",
  { retries: 2, retryDelay: 1000 },
);
```

## 🛡️ Handling Remote Module Failures

One of the critical aspects of Module Federation is **graceful degradation** when remote modules are unavailable. This project implements a robust error-handling strategy:

### 1. Safe Lazy Loading (`safeLazyLoad`)

Located in `src/utils/safeLazyLoad.tsx`, this utility provides:

- **Automatic Retries**: Configurable retry attempts with delays
- **Graceful Fallback**: Custom fallback components when all retries fail
- **Export Handling**: Supports both default and named exports

```typescript
const CampaignsPage = safeLazyLoad(
  () => import("mfeExpWeb/CampaignsPage"),
  "CampaignsPage", // Named export
  {
    retries: 2, // Retry up to 2 times
    retryDelay: 1000, // 1 second between retries
    fallback: MyFallback, // Optional custom fallback
  },
);
```

### 2. Error Boundary (`RemoteModuleErrorBoundary`)

Located in `src/components/RemoteModuleErrorBoundary.tsx`, this React Error Boundary:

- **Catches Runtime Errors**: Handles errors when remote modules fail to load or crash
- **Custom Fallback UI**: Displays user-friendly error messages
- **Error Logging**: Reports errors for monitoring (can integrate with Sentry, DataDog, etc.)
- **Retry Button**: Allows users to attempt reloading the page

```tsx
<RemoteModuleErrorBoundary
  moduleName="Campaigns"
  fallback={<DefaultRemoteFallback moduleName="Campaigns" />}
  onError={(error) => {
    // Send to error tracking service
    console.error("[Analytics] Remote module failed:", error);
  }}
>
  <Suspense fallback={<div>Loading...</div>}>
    <CampaignsPage data={campaignsData} />
  </Suspense>
</RemoteModuleErrorBoundary>
```

### 3. Default Fallback Component

The `DefaultRemoteFallback` component provides a styled placeholder when features are unavailable:

```tsx
import { DefaultRemoteFallback } from "@/utils/safeLazyLoad";

// Use as a fallback for unavailable modules
<DefaultRemoteFallback moduleName="Campaigns" />;
```

### Error Handling Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    Remote Module Request                     │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │  Fetch Remote   │
                    │  remoteEntry.js │
                    └─────────────────┘
                              │
                    ┌─────────┴─────────┐
                    ▼                   ▼
              ┌──────────┐        ┌──────────┐
              │ Success  │        │  Failed  │
              └──────────┘        └──────────┘
                    │                   │
                    ▼                   ▼
              ┌──────────┐    ┌─────────────────┐
              │  Render  │    │  Retry (n times)│
              │Component │    └─────────────────┘
              └──────────┘              │
                              ┌─────────┴─────────┐
                              ▼                   ▼
                        ┌──────────┐        ┌──────────┐
                        │ Success  │        │  Failed  │
                        └──────────┘        └──────────┘
                              │                   │
                              ▼                   ▼
                        ┌──────────┐    ┌─────────────────┐
                        │  Render  │    │ Render Fallback │
                        │Component │    │   Component     │
                        └──────────┘    └─────────────────┘
                                                │
                                                ▼
                                    ┌─────────────────────┐
                                    │   Error Boundary    │
                                    │   catches & logs    │
                                    └─────────────────────┘
```

## 🧪 Testing

The project uses **Vitest** with **Testing Library** for unit and component testing.

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch
```

### Test Configuration

Tests are configured in `vitest.config.ts`:

- Environment: `jsdom`
- Setup file: `src/test/setup.ts`
- Test files: `src/**/*.{test,spec}.{ts,tsx}`

## 📐 Path Aliases

The project uses TypeScript path aliases for cleaner imports:

```typescript
// Instead of:
import { something } from "../../../components/Something";

// Use:
import { something } from "@/components/Something";
```

Configured in both `tsconfig.json` and `vite.config.ts`:

```json
{
  "paths": {
    "@/*": ["./src/*"]
  }
}
```

## 🌐 Environment Configuration

| Variable       | Default               | Description             |
| -------------- | --------------------- | ----------------------- |
| Port (dev)     | 8081                  | Development server port |
| Remote MFE URL | http://localhost:8080 | Remote module entry URL |

## 🔧 Troubleshooting

### Remote Module Not Loading

1. **Check if remote is running**: Ensure `mfeExpWeb` is running on `http://localhost:8080`
2. **Verify remoteEntry.js**: Access `http://localhost:8080/remoteEntry.js` in browser
3. **Check CORS**: Ensure the remote server allows cross-origin requests
4. **Clear cache**: Try clearing browser cache and restarting dev server

### TypeScript Errors for Remote Modules

1. **Generate types**: Ensure the remote MFE generates types
2. **Check @mf-types folder**: Types should be in `@mf-types/mfeExpWeb/`
3. **Use @ts-ignore**: Temporarily ignore if types are unavailable:
   ```typescript
   // @ts-ignore
   import type { Campaign } from "mfeExpWeb/CampaignsPage";
   ```

### Build Failures

1. **Check Node version**: Ensure Node.js >= 18
2. **Clean install**: Remove `node_modules` and reinstall
3. **Check peer dependencies**: Ensure compatible versions

## 📚 Additional Resources

- [Module Federation Documentation](https://module-federation.io/)
- [@module-federation/vite](https://github.com/module-federation/vite)
- [Vite Documentation](https://vitejs.dev/)
- [React Router v6](https://reactrouter.com/)
- [TanStack Query](https://tanstack.com/query)

## 📄 License

This project is private and proprietary.
