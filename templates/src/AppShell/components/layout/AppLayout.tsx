import { AppSidebar } from "./AppSidebar";
import { TopHeader } from "./TopHeader";
import "./../styles/layout.css";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="app-layout">
      <AppSidebar />
      <div className="app-main">
        <TopHeader />
        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}
