import React, { Component, ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  moduleName?: string;
  onError?: (error: Error) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Error Boundary specifically for handling Module Federation remote failures.
 * Catches errors when remote modules fail to load (404, network errors, etc.)
 */
export class RemoteModuleErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error(
      `[Module Federation] Failed to load remote module${this.props.moduleName ? `: ${this.props.moduleName}` : ""}`,
      error,
      errorInfo,
    );
    this.props.onError?.(error);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="remote-module-error">
          <div className="p-6 border border-red-200 rounded-lg bg-red-50">
            <h3 className="text-lg font-semibold text-red-800 mb-2">
              Module Unavailable
            </h3>
            <p className="text-red-600 text-sm">
              {this.props.moduleName
                ? `The "${this.props.moduleName}" module could not be loaded.`
                : "A remote module could not be loaded."}
            </p>
            <p className="text-red-500 text-xs mt-2">
              This feature is temporarily unavailable. Please try again later.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
            >
              Retry
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default RemoteModuleErrorBoundary;
