import React, { lazy, ComponentType } from "react";

interface SafeLazyOptions {
  /** Fallback component to render if the remote module fails to load */
  fallback?: ComponentType<any>;
  /** Number of retry attempts before giving up */
  retries?: number;
  /** Delay between retries in milliseconds */
  retryDelay?: number;
}

/**
 * Creates a lazy-loaded component with built-in error handling for Module Federation.
 *
 * Features:
 * - Automatic retries on failure
 * - Graceful fallback when remote is unavailable
 * - Handles both default and named exports
 *
 * @example
 * const CampaignsPage = safeLazyLoad(
 *   () => import("mfeExpWeb/CampaignsPage"),
 *   "CampaignsPage",
 *   { fallback: FallbackComponent, retries: 3 }
 * );
 */
export function safeLazyLoad<T extends ComponentType<any>>(
  importFn: () => Promise<{ default?: T; [key: string]: any }>,
  exportName?: string,
  options: SafeLazyOptions = {},
): React.LazyExoticComponent<T> {
  const {
    fallback: FallbackComponent,
    retries = 2,
    retryDelay = 1000,
  } = options;

  const loadWithRetry = async (
    attemptsLeft: number = retries,
  ): Promise<{ default: T }> => {
    try {
      const module = await importFn();

      // Handle Module Federation's module format
      // Try named export first, then default
      const Component = exportName
        ? module[exportName] || module.default
        : module.default || Object.values(module)[0];

      if (!Component) {
        throw new Error(
          `Module loaded but component "${exportName || "default"}" not found`,
        );
      }

      return { default: Component as T };
    } catch (error) {
      if (attemptsLeft > 0) {
        console.warn(
          `[Module Federation] Retrying load... (${attemptsLeft} attempts left)`,
          error,
        );
        await new Promise((resolve) => setTimeout(resolve, retryDelay));
        return loadWithRetry(attemptsLeft - 1);
      }

      // All retries exhausted
      console.error("[Module Federation] Failed to load remote module:", error);

      // Return fallback component if provided
      if (FallbackComponent) {
        return { default: FallbackComponent as T };
      }

      // Re-throw to let Error Boundary handle it
      throw error;
    }
  };

  return lazy(loadWithRetry);
}

/**
 * Fallback component that displays when a remote module is unavailable
 */
export const DefaultRemoteFallback: React.FC<{ moduleName?: string }> = ({
  moduleName,
}) => (
  <div className="p-6 border border-amber-200 rounded-lg bg-amber-50">
    <h3 className="text-lg font-semibold text-amber-800 mb-2">
      Feature Unavailable
    </h3>
    <p className="text-amber-600 text-sm">
      {moduleName
        ? `The "${moduleName}" feature is currently unavailable.`
        : "This feature is currently unavailable."}
    </p>
    <p className="text-amber-500 text-xs mt-2">
      Please check back later or contact support if the issue persists.
    </p>
  </div>
);

export default safeLazyLoad;
