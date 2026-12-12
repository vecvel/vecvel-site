"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  HiOutlineArrowRightOnRectangle,
  HiOutlineBars3,
  HiOutlineChevronDown,
  HiOutlineCog6Tooth,
  HiOutlineDocumentText,
  HiOutlineEnvelope,
  HiOutlineHome,
  HiOutlineShieldCheck,
  HiOutlineSquare3Stack3D,
  HiOutlineXMark,
} from "react-icons/hi2";
import { useCanvasScrollReset } from "@/components/common/use-canvas-scroll-reset";
import {
  ADMIN_BASE_PATH,
  ADMIN_NAV_GROUPS,
  type AdminNavGroup,
} from "@/lib/admin-constants";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, React.ElementType> = {
  HiOutlineHome,
  HiOutlineSquare3Stack3D,
  HiOutlineDocumentText,
  HiOutlineCog6Tooth,
  HiOutlineEnvelope,
  HiOutlineShieldCheck,
};

function NavLinkItem({
  href,
  label,
  iconName,
  isActive,
  badge,
}: {
  href: string;
  label: string;
  iconName: string;
  isActive: boolean;
  badge?: number;
}) {
  const Icon = ICON_MAP[iconName] || HiOutlineSquare3Stack3D;

  return (
    <Link
      href={href}
      className={cn(
        "group flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm font-medium transition-all duration-200",
        isActive
          ? "bg-sidebar-accent text-foreground font-semibold"
          : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
      )}
    >
      <span
        className={cn(
          "relative flex h-5 w-5 items-center justify-center transition-colors duration-200",
          isActive
            ? "text-primary"
            : "text-muted-foreground group-hover:text-foreground",
        )}
      >
        <Icon className="h-5 w-5" />
      </span>
      <span className="flex-1">{label}</span>
      {badge !== undefined && badge > 0 ? (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[11px] font-semibold leading-none text-white shadow-xs">
          {badge > 99 ? "99+" : badge}
        </span>
      ) : isActive ? (
        <span className="h-1.5 w-1.5 rounded-full bg-primary" />
      ) : null}
    </Link>
  );
}

function Sidebar({
  pathname,
  handleLogout,
  unreadCount,
}: {
  pathname: string;
  handleLogout: () => void;
  unreadCount: number;
}) {
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    () => {
      const expanded: Record<string, boolean> = {};
      for (const group of ADMIN_NAV_GROUPS) {
        if (
          group.links.some(
            (link) =>
              pathname === link.href ||
              (link.href !== ADMIN_BASE_PATH &&
                pathname.startsWith(link.href + "/")),
          )
        ) {
          expanded[group.label] = true;
        }
      }
      if (Object.keys(expanded).length === 0) {
        for (const g of ADMIN_NAV_GROUPS) expanded[g.label] = true;
      }
      return expanded;
    },
  );

  function toggleGroup(label: string) {
    setExpandedGroups((prev) => ({ ...prev, [label]: !prev[label] }));
  }

  function isActive(href: string): boolean {
    if (href === ADMIN_BASE_PATH) return pathname === ADMIN_BASE_PATH;
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-72 flex-col">
      <div className="flex shrink-0 items-center gap-3 px-5 py-4">
        <div className="tone-card hero-tone flex h-9 w-9 items-center justify-center rounded-lg shrink-0">
          <Image
            src="/logo.png"
            alt="Vecvel Logo"
            width={36}
            height={36}
            className="h-7 w-7 object-contain"
            priority
          />
        </div>
        <div className="min-w-0">
          <h1 className="truncate text-base font-extrabold text-foreground">
            Vecvel Admin
          </h1>
          <p className="truncate text-[11px] font-medium text-muted-foreground">
            CMS Dashboard
          </p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-3">
        {ADMIN_NAV_GROUPS.map((group) => {
          const hasActive = group.links.some((link) => isActive(link.href));
          const isExpanded = expandedGroups[group.label] ?? hasActive;

          return (
            <div key={group.label} className="mb-1">
              <button
                type="button"
                onClick={() => toggleGroup(group.label)}
                className="flex w-full items-center justify-between rounded px-3 py-1.5 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors"
              >
                <span>{group.label}</span>
                <HiOutlineChevronDown
                  className={cn(
                    "h-3 w-3 transition-transform duration-200",
                    isExpanded && "rotate-180",
                  )}
                />
              </button>

              <div
                className={cn(
                  "overflow-hidden transition-all duration-200",
                  isExpanded
                    ? "mt-1 max-h-96 opacity-100"
                    : "max-h-0 opacity-0",
                )}
              >
                <div className="space-y-1 pl-1">
                  {group.links.map((link) => (
                    <NavLinkItem
                      key={link.href}
                      href={link.href}
                      label={link.label}
                      iconName={link.icon}
                      isActive={isActive(link.href)}
                      badge={
                        link.badgeKey === "unreadMessages"
                          ? unreadCount
                          : undefined
                      }
                    />
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </nav>

      <div className="shrink-0 p-3 space-y-1">
        <Link
          href="/"
          target="_blank"
          className="flex w-full items-center gap-3 rounded px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
        >
          <span>↗ Open Live Website</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 transition-all duration-200"
        >
          <HiOutlineArrowRightOnRectangle className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}

function MobileSidebar({
  pathname,
  handleLogout,
  unreadCount,
}: {
  pathname: string;
  handleLogout: () => void;
  unreadCount: number;
}) {
  const [open, setOpen] = useState(false);

  function isActive(href: string): boolean {
    if (href === ADMIN_BASE_PATH) return pathname === ADMIN_BASE_PATH;
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xl md:hidden"
        aria-label="Open menu"
      >
        <HiOutlineBars3 className="h-6 w-6" />
      </button>

      <div
        className={cn(
          "fixed inset-0 z-50 md:hidden transition-all duration-300 ease-in-out",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        {/* biome-ignore lint/a11y/useKeyWithClickEvents: backdrop; the drawer has its own close button */}
        {/* biome-ignore lint/a11y/noStaticElementInteractions: backdrop; the drawer has its own close button */}
        <div
          className={cn(
            "absolute inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-300",
            open ? "opacity-100" : "opacity-0",
          )}
          onClick={() => setOpen(false)}
        />
        <div
          className={cn(
            "frame-surface absolute inset-y-0 left-0 w-72 shadow-2xl transition-all duration-300 ease-out",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="tone-card hero-tone flex h-9 w-9 items-center justify-center rounded-lg shrink-0">
                  <Image
                    src="/logo.png"
                    alt="Vecvel Logo"
                    width={36}
                    height={36}
                    className="h-7 w-7 object-contain"
                    priority
                  />
                </div>
                <div>
                  <h1 className="text-base font-extrabold text-foreground">
                    Vecvel Admin
                  </h1>
                  <p className="text-[11px] font-medium text-muted-foreground">
                    CMS Dashboard
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded text-muted-foreground hover:bg-accent"
                aria-label="Close menu"
              >
                <HiOutlineXMark className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-4 space-y-3">
              {ADMIN_NAV_GROUPS.map((group) => (
                <div key={group.label} className="mb-2">
                  <p className="px-3 py-1 text-xs font-bold text-muted-foreground">
                    {group.label}
                  </p>
                  <div className="space-y-0.5 pl-1">
                    {group.links.map((link) => {
                      const Icon =
                        ICON_MAP[link.icon] || HiOutlineSquare3Stack3D;
                      const active = isActive(link.href);
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setOpen(false)}
                          className={cn(
                            "relative flex items-center gap-3 rounded px-3 py-2.5 text-sm font-medium transition-all duration-200",
                            active
                              ? "bg-sidebar-accent text-foreground font-semibold"
                              : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-5 w-5 items-center justify-center",
                              active && "text-primary",
                            )}
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="flex-1">{link.label}</span>
                          {link.badgeKey === "unreadMessages" &&
                            unreadCount > 0 && (
                              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1.5 text-[11px] font-medium leading-none text-white shadow-xs">
                                {unreadCount > 99 ? "99+" : unreadCount}
                              </span>
                            )}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="shrink-0 p-3 space-y-1">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  handleLogout();
                }}
                className="flex w-full items-center gap-3 rounded px-3 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/10 transition-all duration-200"
              >
                <HiOutlineArrowRightOnRectangle className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const isLoginPage = pathname === `${ADMIN_BASE_PATH}/login`;
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(!isLoginPage);
  const [unreadCount, setUnreadCount] = useState(0);
  const mainRef = useRef<HTMLElement>(null);
  useCanvasScrollReset(mainRef);

  const fetchUnread = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/contact-messages/unread-count");
      if (res.ok) {
        const data = await res.json();
        setUnreadCount(data.count ?? 0);
      }
    } catch {
      // silently fail
    }
  }, []);

  useEffect(() => {
    if (isLoginPage || !isAuthenticated) return;
    fetchUnread();
    const interval = setInterval(fetchUnread, 10000);

    const onUpdate = () => fetchUnread();
    window.addEventListener("contact-messages-updated", onUpdate);
    window.addEventListener("focus", onUpdate);

    return () => {
      clearInterval(interval);
      window.removeEventListener("contact-messages-updated", onUpdate);
      window.removeEventListener("focus", onUpdate);
    };
  }, [fetchUnread, isLoginPage, isAuthenticated]);

  useEffect(() => {
    if (isLoginPage) return;

    async function checkAuth() {
      try {
        const response = await fetch("/api/admin/check-auth");
        if (response.ok) {
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
          router.push(`${ADMIN_BASE_PATH}/login`);
        }
      } catch {
        setIsAuthenticated(false);
        router.push(`${ADMIN_BASE_PATH}/login`);
      } finally {
        setIsLoading(false);
      }
    }

    checkAuth();
  }, [router, isLoginPage]);

  async function handleLogout() {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.push(`${ADMIN_BASE_PATH}/login`);
    } catch (error) {
      console.error("Logout error:", error);
    }
  }

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (isLoading) {
    return (
      <div className="frame-surface flex items-center justify-center min-h-dvh">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="mt-4 text-sm text-muted-foreground">
            Authenticating Vecvel Admin...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    // Same shell as the public site: a frosted copper frame around a rounded
    // canvas that scrolls on its own from md up.
    <div className="frame-surface min-h-dvh text-foreground md:h-dvh md:overflow-hidden md:py-2 md:pr-2 md:pl-72">
      <div className="hidden md:block">
        <Sidebar
          pathname={pathname}
          handleLogout={handleLogout}
          unreadCount={unreadCount}
        />
      </div>

      <MobileSidebar
        pathname={pathname}
        handleLogout={handleLogout}
        unreadCount={unreadCount}
      />

      <main
        ref={mainRef}
        className="min-h-dvh bg-background md:h-full md:min-h-0 md:overflow-y-auto md:rounded-xl"
      >
        {children}
      </main>
    </div>
  );
}
