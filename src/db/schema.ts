import {
  boolean,
  integer,
  json,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import type { Availability, GithubLinks } from "@/lib/platforms";

// Admin users and their login sessions
export const adminUsers = pgTable("admin_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  name: varchar("name", { length: 255 }).notNull().default("Vecvel Admin"),
  role: varchar("role", { length: 50 }).notNull().default("superadmin"),
  lastLogin: timestamp("last_login"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const adminSessions = pgTable("admin_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  token: varchar("token", { length: 255 }).notNull().unique(),
  userId: uuid("user_id").references(() => adminUsers.id, {
    onDelete: "cascade",
  }),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// CMS pages (about, privacy, terms, contact)
export const pagesContent = pgTable("pages_content", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  description: text("description"),
  metadata: json("metadata").$type<Record<string, any>>(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Key/value site settings
export const siteSettings = pgTable("site_settings", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: varchar("key", { length: 255 }).notNull().unique(),
  value: text("value").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Contact form and app support messages
export const contactMessages = pgTable("contact_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }),
  mobile: varchar("mobile", { length: 50 }),
  subject: varchar("subject", { length: 255 }),
  message: text("message").notNull(),
  status: varchar("status", { length: 50 }).notNull().default("unread"), // unread | read
  appName: varchar("app_name", { length: 255 }),
  appSlug: varchar("app_slug", { length: 255 }),
  platform: varchar("platform", { length: 50 }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Apps and games
export const appsCatalog = pgTable("apps_catalog", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description").notNull(),
  longDescription: text("long_description"),
  platform: varchar("platform", { length: 50 }).notNull().default("android"), // legacy, no longer read
  // Supported platforms in standard order, synced from `availability` on save (used for filtering)
  platforms: json("platforms").$type<string[]>().notNull().default(["android"]),
  // Per-platform store/download and beta links; the source of truth for availability
  availability: json("availability")
    .$type<Availability>()
    .notNull()
    .default({}),
  // GitHub source code and releases links
  github: json("github").$type<GithubLinks>().notNull().default({}),
  // Card colour: read from the icon (hex, or "none" when it has no colour), and an admin override
  tone: varchar("tone", { length: 7 }),
  toneOverride: varchar("tone_override", { length: 7 }),
  category: varchar("category", { length: 50 }).notNull().default("app"), // app | game
  version: varchar("version", { length: 50 }),
  versionMode: varchar("version_mode", { length: 50 }).default("public"), // beta | public
  icon: text("icon").notNull(),
  link: text("link").notNull(),
  buttonText: varchar("button_text", { length: 100 }).default("Install"),
  keywords: json("keywords").$type<string[]>().default([]),
  operatingSystem: varchar("operating_system", { length: 100 }),
  applicationCategory: varchar("application_category", { length: 100 }),
  privacyPolicy: text("privacy_policy"),
  termsOfService: text("terms_of_service"),
  supportEmail: varchar("support_email", { length: 255 }),
  // legacy, replaced by `availability`
  moreLinks: json("more_links")
    .$type<{
      testingGroupLink?: string;
      becomeATesterLink?: string;
      installationLink?: string;
      androidLink?: string;
      iosLink?: string;
      webLink?: string;
      desktopLink?: string;
      windowsLink?: string;
      macLink?: string;
      linuxLink?: string;
    }>()
    .default({}),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").notNull().default(true),
  isFeatured: boolean("is_featured").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type AdminUser = typeof adminUsers.$inferSelect;
export type AdminSession = typeof adminSessions.$inferSelect;
export type PageContent = typeof pagesContent.$inferSelect;
export type SiteSetting = typeof siteSettings.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
export type AppItem = typeof appsCatalog.$inferSelect;
export type NewAppItem = typeof appsCatalog.$inferInsert;
