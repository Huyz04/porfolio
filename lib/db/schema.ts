import { sql } from "drizzle-orm";
import { boolean, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import type { SiteContent, SiteKind, SiteStatus } from "../types";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  /** Quản trị nền tảng (khoá site, đặt lại mật khẩu). Chỉ cấp bằng scripts/make-admin.mjs */
  isAdmin: boolean("is_admin").notNull().default(false),
  createdAt: createdAt(),
});

export const sessions = pgTable(
  "sessions",
  {
    /** SHA-256 của token trong cookie: lộ DB không đồng nghĩa lộ phiên đăng nhập. */
    tokenHash: text("token_hash").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const sites = pgTable(
  "sites",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    subdomain: text("subdomain").notNull().unique(),
    kind: text("kind").$type<SiteKind>().notNull(),
    status: text("status").$type<SiteStatus>().notNull().default("draft"),
    suspended: boolean("suspended").notNull().default(false),
    /** Toàn bộ nội dung + giao diện của website (xem lib/types.ts). */
    content: jsonb("content").$type<SiteContent>().notNull(),
    version: integer("version").notNull().default(1),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
  },
  (t) => [index("sites_owner_idx").on(t.ownerId)],
);

/** Địa chỉ cũ sau khi đổi subdomain: chuyển hướng sang địa chỉ mới và không cho người khác lấy. */
export const subdomainRedirects = pgTable("subdomain_redirects", {
  subdomain: text("subdomain").primaryKey(),
  siteId: uuid("site_id")
    .notNull()
    .references(() => sites.id, { onDelete: "cascade" }),
  createdAt: createdAt(),
});

export const domains = pgTable(
  "domains",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    siteId: uuid("site_id")
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    hostname: text("hostname").notNull(),
    verifyToken: text("verify_token").notNull(),
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("domains_site_hostname").on(t.siteId, t.hostname),
    // Một tên miền đã xác minh chỉ thuộc về đúng một website.
    uniqueIndex("domains_verified_hostname")
      .on(t.hostname)
      .where(sql`${t.verifiedAt} is not null`),
  ],
);

export const assets = pgTable(
  "assets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    siteId: uuid("site_id")
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    filename: text("filename").notNull(),
    mime: text("mime").notNull(),
    size: integer("size").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("assets_site_idx").on(t.siteId)],
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    siteId: uuid("site_id")
      .notNull()
      .references(() => sites.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull().default(""),
    message: text("message").notNull(),
    locale: text("locale").notNull(),
    read: boolean("read").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [index("messages_site_idx").on(t.siteId, t.createdAt)],
);
