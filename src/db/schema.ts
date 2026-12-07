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

export const drafts = pgTable("drafts", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id").notNull().references(() => demoSessions.id, { onDelete: "cascade" }),
  founderId: uuid("founder_id").notNull().references(() => founders.id, { onDelete: "cascade" }),
  subject: varchar("subject", { length: 180 }).notNull(),
  body: text("body").notNull(),
  provider: varchar("provider", { length: 16 }).notNull(),
  evidenceIds: jsonb("evidence_ids").$type<string[]>().notNull(),
  evidenceFacts: jsonb("evidence_facts").$type<{ id: string; label: string; value: string; source?: string }[]>().notNull(),
  fingerprint: varchar("fingerprint", { length: 64 }).notNull(),
  edited: varchar("edited", { length: 5 }).notNull().default("false"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex("drafts_session_founder_unique").on(table.sessionId, table.founderId)]);

export const draftGenerationEvents = pgTable("draft_generation_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id").references(() => demoSessions.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const draftPreviews = pgTable("draft_previews", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id").notNull().references(() => demoSessions.id, { onDelete: "cascade" }),
  founderId: uuid("founder_id").notNull().references(() => founders.id, { onDelete: "cascade" }),
  subject: varchar("subject", { length: 180 }).notNull(),
  body: text("body").notNull(),
  provider: varchar("provider", { length: 16 }).notNull(),
  evidenceIds: jsonb("evidence_ids").$type<string[]>().notNull(),
  evidenceFacts: jsonb("evidence_facts").$type<{ id: string; label: string; value: string; source?: string }[]>().notNull(),
  fingerprint: varchar("fingerprint", { length: 64 }).notNull(),
  expectedUpdatedAt: timestamp("expected_updated_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const testSends = pgTable("test_sends", {
  id: uuid("id").primaryKey().defaultRandom(),
  sessionId: uuid("session_id").references(() => demoSessions.id, { onDelete: "set null" }),
  draftId: uuid("draft_id").references(() => drafts.id, { onDelete: "set null" }),
  founderId: uuid("founder_id").references(() => founders.id, { onDelete: "set null" }),
  recipient: varchar("recipient", { length: 320 }).notNull(),
  subject: varchar("subject", { length: 180 }).notNull(),
  body: text("body").notNull(),
  status: varchar("status", { length: 24 }).notNull().default("pending"),
  providerId: text("provider_id"),
  error: text("error"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex("test_sends_draft_unique").on(table.draftId)]);

export const outreachTracking = pgTable("outreach_tracking", {
  draftId: uuid("draft_id").primaryKey().references(() => drafts.id, { onDelete: "cascade" }),
  sessionId: uuid("session_id").notNull().references(() => demoSessions.id, { onDelete: "cascade" }),
  note: text("note").notNull().default(""),
  status: varchar("status", { length: 32 }).notNull().default("not_contacted"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
