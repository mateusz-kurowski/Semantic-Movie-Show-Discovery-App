// One-off: drizzle 1.0 matches applied migrations by name, but rows written by
// an earlier beta have name = NULL, so `drizzle-kit migrate` replays them.
// Delete this file after running it once per database.
import { readdirSync } from "node:fs";
import { eq, isNull } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { bigint, integer, pgSchema, text } from "drizzle-orm/pg-core";
import pg from "pg";

const migrations = pgSchema("drizzle").table("__drizzle_migrations", {
	id: integer().primaryKey(),
	created_at: bigint({ mode: "number" }),
	name: text(),
});

const local = readdirSync("drizzle").filter((n) => /^\d{14}_/.test(n));
const toSeconds = (n: string) =>
	Date.UTC(
		+n.slice(0, 4),
		+n.slice(4, 6) - 1,
		+n.slice(6, 8),
		+n.slice(8, 10),
		+n.slice(10, 12),
		+n.slice(12, 14),
	) / 1000;

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle({ client: pool });

await db.transaction(async (tx) => {
	const rows = await tx
		.select()
		.from(migrations)
		.where(isNull(migrations.name));
	for (const row of rows) {
		const match = local.find(
			(n) => toSeconds(n) === Math.floor(Number(row.created_at) / 1000),
		);
		if (!match) throw new Error(`no local migration for db row ${row.id}`);
		await tx
			.update(migrations)
			.set({ name: match })
			.where(eq(migrations.id, row.id));
		console.log(row.id, "->", match);
	}
});

await pool.end();
