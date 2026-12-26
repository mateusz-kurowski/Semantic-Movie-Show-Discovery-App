// Usage: RERANK_ENABLED=true bun run evals/build-pool.ts [poolDepth=20]
// Pools the top-N of semantic, hybrid and hybrid+rerank per query into evals/pool.json for hand labeling.

import type { RerankCandidatePayload } from "../src/services/rerankingService";
import { searchService } from "../src/services/searchService";

if (process.env.RERANK_ENABLED !== "true") {
	console.error(
		"Set RERANK_ENABLED=true, otherwise hybrid+rerank equals hybrid.",
	);
	process.exit(1);
}

const depth = Number(process.argv[2] ?? 20);
const modes = ["semantic", "hybrid", "hybrid_rerank"] as const;
type Mode = (typeof modes)[number];

interface Query {
	id: string;
	category: string;
	query: string;
}

const queries: Query[] = (
	await Bun.file(`${import.meta.dir}/queries.jsonl`).text()
)
	.split("\n")
	.filter(Boolean)
	.map((line) => JSON.parse(line));

const run = (mode: Mode, phrase: string) => {
	if (mode === "semantic") return searchService.semanticSearch(phrase, depth);
	return searchService.hybridSearch(phrase, depth, undefined, {
		rerank: mode === "hybrid_rerank",
	});
};

const pool = [];
for (const q of queries) {
	const candidates = new Map<
		number,
		{
			id: number;
			title?: string;
			year?: string;
			overview?: string;
			ranks: Partial<Record<Mode, number>>;
		}
	>();
	for (const mode of modes) {
		const points = await run(mode, q.query);
		points.forEach((point, i) => {
			const p = point.payload as RerankCandidatePayload | undefined;
			if (typeof p?.id !== "number") return;
			const entry = candidates.get(p.id) ?? {
				id: p.id,
				title: p.title,
				year: p.release_date?.slice(0, 4),
				overview: p.overview,
				ranks: {},
			};
			entry.ranks[mode] = i + 1;
			candidates.set(p.id, entry);
		});
	}
	pool.push({
		...q,
		relevant: [] as number[],
		candidates: [...candidates.values()],
	});
	console.log(`${q.id}: ${candidates.size} candidates`);
}

await Bun.write(`${import.meta.dir}/pool.json`, JSON.stringify(pool, null, 2));
process.exit(0);
