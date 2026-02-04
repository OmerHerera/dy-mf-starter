import { AppLayout } from "@/components/layout/AppLayout";
import { Suspense } from "react";
import { RemoteModuleErrorBoundary } from "@/components/RemoteModuleErrorBoundary";
import { safeLazyLoad, DefaultRemoteFallback } from "@/utils/safeLazyLoad";

const IndexPage = safeLazyLoad(
  // @ts-ignore
  () => import("dy-fe-dummy/IndexPage"),
  "IndexPage", // Named export from the remote
  {
    retries: 2,
    retryDelay: 1000,
    // Optional: provide an inline fallback component
    // fallback: () => <div>Campaigns feature unavailable</div>,
  },
);

// --------------------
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
          <IndexPage />
        </Suspense>
      </RemoteModuleErrorBoundary>
    </AppLayout>
  );
};

export default Index;
