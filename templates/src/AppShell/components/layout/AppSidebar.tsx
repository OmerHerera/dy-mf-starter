import { LayoutGrid } from "lucide-react";
import { NavLink } from "react-router-dom";
import "./../styles/layout.css";

interface NavItemProps {
  icon: React.ReactNode;
  to: string;
  colorClass?: string;
}

const NavItem = ({ icon, to, colorClass }: NavItemProps) => (
  <NavLink
    to={to}
    className={({ isActive }) => `sidebar-nav-item ${isActive ? "active" : ""}`}
    style={colorClass ? { color: colorClass } : undefined}
  >
    {icon}
  </NavLink>
);

const navItems = [{ icon: <LayoutGrid size={20} />, to: "/", id: "dashboard" }];

export function AppSidebar() {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <span>●</span>
      </div>

      {/* Navigation Items */}
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavItem key={item.id} icon={item.icon} to={item.to} />
        ))}
      </nav>
    </aside>
  );
}
