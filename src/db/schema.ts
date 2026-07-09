import { bigserial, index, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const feeds = pgTable(
  "feeds",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    feedName: text("feed_name").notNull(),
    asOf: timestamp("as_of", { withTimezone: true }).notNull(),
    payload: jsonb("payload").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("feeds_latest").on(table.feedName, table.asOf),
  ]
);

export type Feed = typeof feeds.$inferSelect;
export type NewFeed = typeof feeds.$inferInsert;
