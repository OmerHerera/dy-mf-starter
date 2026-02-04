import { ChevronDown, HelpCircle, User, BarChart3 } from "lucide-react";
// import "../../styles/layout.css";
import "./../styles/layout.css";

export function TopHeader() {
  return (
    <header className="top-header">
      {/* Left: Workspace Selector */}
      <div className="top-header-left">
        <button className="workspace-selector">
          <span className="workspace-icon">🌐</span>
          Omer
          <ChevronDown size={16} style={{ color: "var(--muted-foreground)" }} />
        </button>
      </div>

      {/* Right: Navigation */}
      <nav className="top-header-nav">
        <button className="top-header-nav-link">Assets</button>
        <button className="top-header-nav-link">Settings</button>
        <div className="top-header-icons">
          <button className="top-header-icon-btn">
            <User size={16} />
          </button>
          <button className="top-header-icon-btn">
            <HelpCircle size={16} />
          </button>
          <button className="top-header-icon-btn">
            <BarChart3 size={16} />
          </button>
        </div>
      </nav>
    </header>
  );
}
