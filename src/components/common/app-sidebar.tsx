"use client";

import {
  FileText,
  Gamepad2,
  Home,
  Info,
  LayoutGrid,
  Mail,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { type ComponentType, Suspense } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  useSidebar,
} from "@/components/ui/sidebar";
import { WEB_DOMAIN } from "@/data/constants";
import type { CatalogCounts } from "@/lib/dynamic-data";
import { PLATFORM_LIST } from "@/lib/platforms";
import { cn } from "@/lib/utils";
import {
  type AppCategory,
  CATEGORY_BASE,
  CATEGORY_LABEL,
  listPath,
} from "@/types/apps";
import TextLogo from "./text-logo";
import { ThemeToggle } from "./theme-toggle";

interface NavItem {
  title: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
  count?: number;
  /** Decides whether this item is the current page. */
  isActive: (pathname: string, params: URLSearchParams) => boolean;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const exact = (path: string) => (pathname: string) => pathname === path;
const listFilter =
  (base: string, platform?: string) =>
  (pathname: string, params: URLSearchParams) =>
    pathname === base &&
    (platform ? params.get("platform") === platform : !params.get("platform"));

/** "Apps" or "Games" group: everything, then each platform that has something published. */
function categoryGroup(
  category: AppCategory,
  counts: CatalogCounts[AppCategory],
): NavGroup | null {
  if (counts.all === 0) return null;
  const base = CATEGORY_BASE[category];
  const { title, many } = CATEGORY_LABEL[category];
  return {
    label: title,
    items: [
      {
        title: `All ${many}`,
        href: listPath(category),
        icon: category === "game" ? Gamepad2 : LayoutGrid,
        count: counts.all,
        isActive: listFilter(base),
      },
      ...PLATFORM_LIST.filter((p) => counts.platforms[p.key] > 0).map((p) => ({
        title: p.label,
        href: listPath(category, p.key),
        icon: p.icon,
        count: counts.platforms[p.key],
        isActive: listFilter(base, p.key),
      })),
    ],
  };
}

/** Sidebar groups, built from what is published. */
function buildGroups(counts: CatalogCounts): NavGroup[] {
  return [
    {
      label: "Home",
      items: [{ title: "Home", href: "/", icon: Home, isActive: exact("/") }],
    },
    categoryGroup("app", counts.app),
    categoryGroup("game", counts.game),
    {
      label: "Company",
      items: [
        {
          title: "About",
          href: "/about",
          icon: Info,
          isActive: exact("/about"),
        },
        {
          title: "Contact",
          href: "/contact",
          icon: Mail,
          isActive: exact("/contact"),
        },
      ],
    },
    {
      label: "Legal",
      items: [
        {
          title: "Privacy Policy",
          href: "/privacy",
          icon: ShieldCheck,
          isActive: exact("/privacy"),
        },
        {
          title: "Terms of Service",
          href: "/terms",
          icon: FileText,
          isActive: exact("/terms"),
        },
      ],
    },
  ].filter((group): group is NavGroup => group !== null);
}

function NavList({
  groups,
  activeFor,
}: {
  groups: NavGroup[];
  activeFor?: (item: NavItem) => boolean;
}) {
  const { isMobile, setOpenMobile } = useSidebar();
  return (
    <nav aria-label="Main" className="flex flex-col gap-4 px-3 py-3">
      {groups.map((group) => (
        <div key={group.label} className="space-y-0.5">
          <p className="px-2 pb-1 text-[11px] font-medium text-muted-foreground">
            {group.label}
          </p>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = activeFor?.(item) ?? false;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => isMobile && setOpenMobile(false)}
                    className={cn(
                      "flex h-9 items-center gap-2.5 rounded-sm px-1.5 text-sm",
                      active
                        ? "ios-pill text-foreground font-medium"
                        : "text-muted-foreground hover:bg-sidebar-accent/70 hover:text-foreground",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-xs",
                        active ? "text-primary" : "bg-sidebar-accent",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <span className="truncate">{item.title}</span>
                    {item.count !== undefined ? (
                      <span className="ml-auto text-[11px] text-muted-foreground">
                        {item.count}
                      </span>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Reads the query string, so it renders inside Suspense. */
function ActiveNavList({ groups }: { groups: NavGroup[] }) {
  const pathname = usePathname();
  const params = useSearchParams();
  return (
    <NavList
      groups={groups}
      activeFor={(item) => item.isActive(pathname, params)}
    />
  );
}

export function AppSidebar({ counts }: { counts: CatalogCounts }) {
  const groups = buildGroups(counts);
  return (
    <Sidebar collapsible="offcanvas" className="h-full">
      <SidebarHeader className="h-[calc(3.5rem+var(--safe-top))] pt-(--safe-top) flex flex-row items-center px-4">
        <TextLogo />
      </SidebarHeader>
      <SidebarContent className="scrollbar-hide h-full">
        <Suspense fallback={<NavList groups={groups} />}>
          <ActiveNavList groups={groups} />
        </Suspense>
        <SidebarFooter className="px-4 mt-auto py-3">
          <div className="flex items-center justify-between w-full">
            <div className="flex flex-col gap-1">
              <p className="text-[11px] text-muted-foreground font-medium">
                &copy; {new Date().getFullYear()} {WEB_DOMAIN}
              </p>
              <p className="text-[11px] text-muted-foreground/70 leading-tight">
                All rights reserved.
              </p>
            </div>
            <ThemeToggle />
          </div>
        </SidebarFooter>
      </SidebarContent>
    </Sidebar>
  );
}
