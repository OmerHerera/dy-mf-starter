import { AppLayout } from "@/AppShell/components/layout/AppLayout";
import { Suspense } from "react";
import { RemoteModuleErrorBoundary } from "@/AppShell/components/RemoteModuleErrorBoundary";
import {
  safeLazyLoad,
  DefaultRemoteFallback,
} from "@/AppShell//utils/safeLazyLoad";
import PageIndex from "./../../{{projectName}}/pages/Index";

// Best Practice: Prepare data at the page level and pass down to components
const Index = () => {
  return (
    <AppLayout>
      {/* Best Practice: Wrap remote modules in Error Boundary + Suspense */}
      <RemoteModuleErrorBoundary
        moduleName="IndexPage"
        fallback={<DefaultRemoteFallback moduleName="IndexPage" />}
        onError={(error) => {
          // Optional: Send to error tracking service (Sentry, DataDog, etc.)
          console.error("[Analytics] Remote module failed:", error);
        }}
      >
        <Suspense fallback={<div>Loading index page...</div>}>
          <PageIndex />
        </Suspense>
      </RemoteModuleErrorBoundary>
    </AppLayout>
  );
};

export default Index;
