"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";

type AppShellProps = {
  children: ReactNode;
};

type UserInfo = {
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
};

const navItems = [
  { href: "/dashboard", label: "Dashboard", iconClass: "fa-solid fa-table-columns" },
  { href: "/students", label: "Students", iconClass: "fa-solid fa-users" },
  { href: "/presentation", label: "Presentation", iconClass: "fa-solid fa-display" },
  { href: "/program-flow", label: "Program Flow", iconClass: "fa-solid fa-project-diagram" },
];

export default function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isSidebarMinimized, setIsSidebarMinimized] = useState(false);
  const [user, setUser] = useState<UserInfo | null>(null);
  const noShellRoutes = ["/login"];
  const shouldHideShell = noShellRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  // Dashboard is now scrollable — no scroll-lock needed
  useEffect(() => {
    document.body.classList.remove("dashboard-no-page-scroll");
    document.documentElement.classList.remove("dashboard-no-page-scroll");
  }, [pathname]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("user");
      if (stored) setUser(JSON.parse(stored));
    } catch {
      /* ignore */
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  const displayName = user
    ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || user.email || "User"
    : "User Name";

  const initials = user?.firstName
    ? (user.firstName[0] ?? "") + (user.lastName?.[0] ?? "")
    : "U";

  if (shouldHideShell) {
    return <>{children}</>;
  }

  return (
    <div className="dashboard-root">
      <header className="top-header">
        <button
          className="header-hamburger"
          onClick={() => setIsSidebarMinimized((prev) => !prev)}
          aria-label={isSidebarMinimized ? "Expand sidebar" : "Collapse sidebar"}
          type="button"
        >
          <i className="fa-solid fa-bars" aria-hidden />
        </button>

        <div className="header-brand">
          <div className="brand-icon" aria-hidden>
            <i className="fa-solid fa-graduation-cap" />
          </div>
          <div>
            <p className="brand-title">GC - GMS</p>
            <p className="brand-subtitle">Graduation Committee System</p>
          </div>
        </div>

        <div className="header-user-area">
          <div className="header-user-btn">
            <div className="header-user-avatar" aria-hidden>
              {initials}
            </div>
            <span className="header-user-name">{displayName}</span>
            <i className="fa-solid fa-chevron-down header-user-caret" aria-hidden />
          </div>
          <button
            className="header-logout-btn"
            onClick={handleLogout}
            aria-label="Log out"
            type="button"
          >
            <i className="fa-solid fa-right-from-bracket" aria-hidden />
          </button>
        </div>
      </header>

      <div className={`dashboard-shell ${isSidebarMinimized ? "sidebar-minimized" : ""}`.trim()}>
        <aside className="sidebar">
          {/* User profile section */}
          <div className="sidebar-profile">
            <div className="sidebar-avatar" aria-hidden>
              {initials}
            </div>
            {!isSidebarMinimized && (
              <p className="sidebar-username">GC &ndash; GMS</p>
            )}
          </div>

          <div className="sidebar-divider" />

          <nav className="nav-menu" aria-label="Dashboard Navigation">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  className={`nav-item ${active ? "active" : ""}`.trim()}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                >
                  <span className="nav-icon" aria-hidden>
                    <i className={item.iconClass} />
                  </span>
                  <span className="nav-label">{item.label}</span>
                  {active && (
                    <span className="nav-arrow" aria-hidden>
                      <i className="fa-solid fa-angle-right" />
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </aside>

        {children}
      </div>
    </div>
  );
}