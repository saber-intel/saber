import { useAuth } from "../context/AuthContext";
import { Link } from "react-router-dom";
import clsx from "clsx";
import { LogOut, User as UserIcon, ChevronDown, Settings } from "lucide-react";
import { useState } from "react";
import { NavigationDock } from "./NavigationDock";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  if (!user) return <>{children}</>;

  return (
    <div className="min-h-screen bg-white text-neutral-950">
      <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8 md:pl-24">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <img src="/saber-logo.png" alt="" className="h-7 w-7 object-contain" />
            <span className="text-base font-semibold tracking-tight">Saber</span>
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2"
            >
              <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-neutral-950 text-xs font-medium text-white">
                {user.photo_url ? (
                  <img src={user.photo_url} className="h-full w-full object-cover" alt="" />
                ) : (
                  user.name.charAt(0)
                )}
              </div>
              <ChevronDown
                size={14}
                className={clsx(
                  "text-neutral-400 transition-transform",
                  userMenuOpen && "rotate-180",
                )}
              />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 mt-3 w-56 rounded-xl border border-neutral-200 bg-white py-2 shadow-sm">
                <div className="border-b border-neutral-100 px-4 py-3">
                  <p className="text-sm font-medium text-neutral-950">{user.name}</p>
                  <p className="truncate text-xs text-neutral-500">{user.email}</p>
                </div>
                <Link
                  to="/company"
                  className="flex items-center gap-2 px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-50 hover:text-neutral-950"
                  onClick={() => setUserMenuOpen(false)}
                >
                  <UserIcon size={15} />
                  Company
                </Link>
                {user.role === "admin" && (
                  <Link
                    to="/admin/settings"
                    className="flex items-center gap-2 px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-50 hover:text-neutral-950"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    <Settings size={15} />
                    Settings
                  </Link>
                )}
                <button
                  type="button"
                  onClick={logout}
                  className="flex w-full items-center gap-2 px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-50 hover:text-neutral-950"
                >
                  <LogOut size={15} />
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8 pb-24 sm:px-8 md:pl-24 md:pb-10">
        {children}
      </main>

      <NavigationDock />
    </div>
  );
}
