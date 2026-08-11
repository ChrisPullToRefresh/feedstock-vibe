import { pgTable, serial, text, integer, timestamp, pgEnum } from "drizzle-orm/pg-core";

export const feedstockProducers = pgTable("feedstock_producers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const sequestrationSites = pgTable("sequestration_sites", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const movementTypeEnum = pgEnum("movement_type", ["inbound", "outbound"]);

export const movements = pgTable("movements", {
  id: serial("id").primaryKey(),
  type: movementTypeEnum("type").notNull(),
  weightKg: integer("weight_kg").notNull(),
  producerId: integer("producer_id").references(() => feedstockProducers.id, {
    onDelete: "restrict",
  }),
  siteId: integer("site_id").references(() => sequestrationSites.id, {
    onDelete: "restrict",
  }),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
