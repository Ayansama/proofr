import { pgTable, uuid, varchar, timestamp, text, date, uniqueIndex, jsonb } from "drizzle-orm/pg-core";

export const demoSessions = pgTable("demo_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export const privateNotes = pgTable("private_notes", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id")
    .notNull()
    .references(() => demoSessions.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
});

export const profiles = pgTable("profiles", {
  sessionId: uuid("session_id").primaryKey().references(() => demoSessions.id, { onDelete: "cascade" }),
  facts: jsonb("facts"),
  sourceText: text("source_text"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const companies = pgTable("companies", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  name: varchar("name", { length: 200 }).notNull(),
  website: text("website").notNull(),
  sector: varchar("sector", { length: 160 }).notNull(),
  city: varchar("city", { length: 100 }),
  description: text("description").notNull(),
  reason: text("reason").notNull(),
  sourceUrl: text("source_url").notNull(),
  checkedAt: date("checked_at").notNull(),
});

export const founders = pgTable("founders", {
  id: uuid("id").primaryKey().defaultRandom(),
  companyId: uuid("company_id").notNull().references(() => companies.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 200 }).notNull(),
  role: varchar("role", { length: 120 }).notNull(),
  background: text("background"),
  sourceUrl: text("source_url").notNull(),
  checkedAt: date("checked_at").notNull(),
  email: varchar("email", { length: 320 }),
  emailSourceUrl: text("email_source_url"),
  emailStatus: varchar("email_status", { length: 32 }).notNull().default("not_found"),
}, (table) => [uniqueIndex("founders_company_name_unique").on(table.companyId, table.name)]);
