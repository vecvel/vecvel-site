export const ADMIN_BASE_PATH = "/protected_vecvel/admin";

export interface AdminNavLink {
  href: string;
  label: string;
  badgeKey?: "unreadMessages" | "totalApps";
}

export interface AdminNavGroup {
  label: string;
  links: {
    href: string;
    label: string;
    icon: string;
    badgeKey?: "unreadMessages" | "totalApps";
  }[];
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
  {
    label: "Main",
    links: [
      { href: ADMIN_BASE_PATH, label: "Dashboard", icon: "HiOutlineHome" },
      {
        href: `${ADMIN_BASE_PATH}/apps`,
        label: "Apps & Games",
        icon: "HiOutlineSquare3Stack3D",
      },
      {
        href: `${ADMIN_BASE_PATH}/pages`,
        label: "Pages CMS",
        icon: "HiOutlineDocumentText",
      },
      {
        href: `${ADMIN_BASE_PATH}/site-settings`,
        label: "Site Settings",
        icon: "HiOutlineCog6Tooth",
      },
    ],
  },
  {
    label: "Communications",
    links: [
      {
        href: `${ADMIN_BASE_PATH}/contact-messages`,
        label: "Contact Messages",
        icon: "HiOutlineEnvelope",
        badgeKey: "unreadMessages",
      },
    ],
  },
  {
    label: "System",
    links: [
      {
        href: `${ADMIN_BASE_PATH}/settings`,
        label: "Security & Auth",
        icon: "HiOutlineShieldCheck",
      },
    ],
  },
];
