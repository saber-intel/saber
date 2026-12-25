import { Link, useLocation } from "react-router-dom";
import { Briefcase, Users, Building2, LayoutDashboard } from "lucide-react";
import clsx from "clsx";

const navItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "Roles", href: "/jobs", icon: Briefcase },
  { label: "Applications", href: "/applications", icon: Users },
  { label: "Company", href: "/company", icon: Building2 },
];

export function NavigationDock() {
  const location = useLocation();
  const currentPath = location.pathname;

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-neutral-200 bg-white md:hidden">
        <div className="grid grid-cols-4">
          {navItems.map((item) => {
            const isActive =
              currentPath === item.href ||
              (item.href !== "/dashboard" && currentPath.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                to={item.href}
                className={clsx(
                  "flex flex-col items-center gap-1 py-3 text-[11px] font-medium",
                  isActive ? "text-neutral-950" : "text-neutral-400",
                )}
              >
                <Icon size={18} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <nav className="fixed left-5 top-1/2 z-40 hidden -translate-y-1/2 md:block">
        <div className="flex flex-col gap-1 rounded-2xl border border-neutral-200 bg-white p-2">
          {navItems.map((item) => {
            const isActive =
              currentPath === item.href ||
              (item.href !== "/dashboard" && currentPath.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                to={item.href}
                title={item.label}
                className={clsx(
                  "flex h-11 w-11 items-center justify-center rounded-xl",
                  isActive
                    ? "bg-neutral-950 text-white"
                    : "text-neutral-400 hover:bg-neutral-50 hover:text-neutral-950",
                )}
              >
                <Icon size={18} />
                <span className="sr-only">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
