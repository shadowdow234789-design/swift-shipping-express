import {
  pgTable,
  text,
  integer,
  boolean,
  timestamp,
  varchar,
  json,
  index,
  serial,
} from "drizzle-orm/pg-core";
import type { InferSelectModel, InferInsertModel } from "drizzle-orm";

// ── Enums ─────────────────────────────────────────────────────────────────────
export const userStatusEnum = ["active", "suspended", "pending"] as const;
export type UserStatus = (typeof userStatusEnum)[number];

export const consignmentStatusEnum = [
  "PICKUP_SCHEDULED",
  "AT_WAREHOUSE",
  "IN_TRANSIT",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "RETURNED_TO_SENDER",
  "FAILED_DELIVERY",
  "CANCELED",
] as const;
export type ConsignmentStatus = (typeof consignmentStatusEnum)[number];

export const serviceTypeEnum = [
  "OCEAN_FREIGHT",
  "AIR_FREIGHT",
  "GROUND_TRANSPORT",
  "WAREHOUSING",
  "CUSTOMS_BROKERAGE",
  "EXPRESS_COURIER",
] as const;
export type ServiceType = (typeof serviceTypeEnum)[number];

export const mediaTypeEnum = ["IMAGE", "VIDEO"] as const;
export type MediaType = (typeof mediaTypeEnum)[number];

// ── Users Table ───────────────────────────────────────────────────────────────
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("union_id", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  avatar: varchar("avatar", { length: 2000 }),
  status: varchar("status", { length: 50, enum: userStatusEnum })
    .notNull()
    .default("pending"),
  phone: varchar("phone", { length: 50 }),
  role: varchar("role", { length: 50 }).notNull().default("user"),
  metadata: json("metadata").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export type User = InferSelectModel<typeof users>;
export type InsertUser = InferInsertModel<typeof users>;

// ── Quote Requests Table ───────────────────────────────────────────────────────
export const quoteRequests = pgTable("quote_requests", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
  shipmentType: varchar("shipment_type", { length: 100 }).notNull(),
  origin: varchar("origin", { length: 255 }).notNull(),
  destination: varchar("destination", { length: 255 }).notNull(),
  weight: varchar("weight", { length: 100 }),
  dimensions: varchar("dimensions", { length: 255 }),
  description: text("description"),
  customerName: varchar("customer_name", { length: 255 }),
  customerEmail: varchar("customer_email", { length: 255 }),
  customerPhone: varchar("customer_phone", { length: 100 }),
  companyName: varchar("company_name", { length: 255 }),
  specialInstructions: text("special_instructions"),
  status: varchar("status", { length: 50 }).default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => {
  return {
    userIdIdx: index("idx_quote_requests_user_id").on(table.userId),
    statusIdx: index("idx_quote_requests_status").on(table.status),
  };
});

export type QuoteRequest = InferSelectModel<typeof quoteRequests>;
export type InsertQuoteRequest = InferInsertModel<typeof quoteRequests>;

// ── Consignments Table ────────────────────────────────────────────────────────
export const consignments = pgTable("consignments", {
  id: serial("id").primaryKey(),
  trackingCode: varchar("tracking_code", { length: 50 }).notNull().unique(),
  customerName: varchar("customer_name", { length: 255 }).notNull(),
  customerEmail: varchar("customer_email", { length: 255 }),
  customerPhone: varchar("customer_phone", { length: 100 }),
  origin: varchar("origin", { length: 255 }).notNull(),
  destination: varchar("destination", { length: 255 }).notNull(),
  weight: varchar("weight", { length: 100 }),
  dimensions: varchar("dimensions", { length: 255 }),
  serviceType: varchar("service_type", { length: 100, enum: serviceTypeEnum }).notNull(),
  status: varchar("status", { length: 50, enum: consignmentStatusEnum }).notNull().default("PICKUP_SCHEDULED"),
  specialInstructions: text("special_instructions"),
  shipmentDate: timestamp("shipment_date", { withTimezone: true }),
  receivingDate: timestamp("receiving_date", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => {
  return {
    trackingCodeIdx: index("idx_consignments_tracking_code").on(table.trackingCode),
    statusIdx: index("idx_consignments_status").on(table.status),
  };
});

export type Consignment = InferSelectModel<typeof consignments>;
export type InsertConsignment = InferInsertModel<typeof consignments>;

// ── Consignment Status Updates Table ──────────────────────────────────────────
export const consignmentStatusUpdates = pgTable("consignment_status_updates", {
  id: serial("id").primaryKey(),
  consignmentId: integer("consignment_id").notNull().references(() => consignments.id, { onDelete: "cascade" }),
  status: varchar("status", { length: 50, enum: consignmentStatusEnum }).notNull(),
  location: varchar("location", { length: 255 }),
  description: text("description"),
  adminUserId: integer("admin_user_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => {
  return {
    consignmentIdIdx: index("idx_consignment_updates_consignment_id").on(table.consignmentId),
    adminUserIdIdx: index("idx_consignment_updates_admin_user_id").on(table.adminUserId),
  };
});

export type ConsignmentStatusUpdate = InferSelectModel<typeof consignmentStatusUpdates>;
export type InsertConsignmentStatusUpdate = InferInsertModel<typeof consignmentStatusUpdates>;

// ── Consignment Media Table ────────────────────────────────────────────────────────
export const consignmentMedia = pgTable("consignment_media", {
  id: serial("id").primaryKey(),
  consignmentId: integer("consignment_id").notNull().references(() => consignments.id, { onDelete: "cascade" }),
  mediaType: varchar("media_type", { length: 20, enum: mediaTypeEnum }).notNull(),
  url: varchar("url", { length: 2048 }).notNull(),
  caption: text("caption"),
  isVisible: boolean("is_visible").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
}, (table) => {
  return {
    consignmentIdIdx: index("idx_consignment_media_consignment_id").on(table.consignmentId),
    isVisibleIdx: index("idx_consignment_media_is_visible").on(table.isVisible),
  };
});

export type ConsignmentMedia = InferSelectModel<typeof consignmentMedia>;
export type InsertConsignmentMedia = InferInsertModel<typeof consignmentMedia>;