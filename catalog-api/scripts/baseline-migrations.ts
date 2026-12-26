// One-off: record local migrations as already applied, without running them.
// For a database whose schema already matches those migrations but whose
// drizzle.__drizzle_migrations history doesn't know them by name.
// Usage: bun --env-file=.env scripts/baseline-migrations.ts [--apply] <migration-folder>...
// Without --apply it only prints what it would insert. Delete this file afterwards.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { bigint, pgSchema, serial, text } from "drizzle-orm/pg-core";
import pg from "pg";

const migrations = pgSchema("drizzle").table("__drizzle_migrations", {
	id: serial().primaryKey(),
	hash: text().notNull(),
	created_at: bigint({ mode: "number" }),
	name: text(),
});

const args = process.argv.slice(2);
const apply = args.includes("--apply");
const names = args.filter((a) => a !== "--apply");
if (names.length === 0) throw new Error("pass migration folder names");

const toMillis = (n: string) =>
	Date.UTC(
		+n.slice(0, 4),
		+n.slice(4, 6) - 1,
		+n.slice(6, 8),
		+n.slice(8, 10),
		+n.slice(10, 12),
		+n.slice(12, 14),
	);

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle({ client: pool });

const { rows } = await pool.query("select current_database() as db");
console.log("database:", rows[0].db, apply ? "(applying)" : "(dry run)");

await db.transaction(async (tx) => {
	const existing = await tx
		.select({ name: migrations.name })
		.from(migrations)
		.where(inArray(migrations.name, names));
	const have = new Set(existing.map((r) => r.name));
	for (const name of names) {
		if (have.has(name)) {
			console.log("skip (already recorded):", name);
			continue;
		}
		const sql = readFileSync(`drizzle/${name}/migration.sql`).toString();
		console.log("insert:", name);
		if (apply) {
			await tx.insert(migrations).values({
				hash: createHash("sha256").update(sql).digest("hex"),
				created_at: toMillis(name),
				name,
			});
		}
	}
});

await pool.end();
