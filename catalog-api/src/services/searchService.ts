import { startActiveObservation } from "@langfuse/tracing";
import { cacheClient, qdrantClient } from "../clients";
import { env, getCollectionName } from "../models/envModel";
import embeddingService from "./openAIService";
import qdrantService, { type YearFilter } from "./qdrantService";
import rerankingService, {
	type RerankCandidatePayload,
} from "./rerankingService";

type ScoredPoint = Awaited<
	ReturnType<typeof qdrantService.hybridSearch>
>[number];

const movieId = (point: ScoredPoint) =>
	(point.payload as RerankCandidatePayload | undefined)?.id;

// Chunk dedup: keep the best-ranked hit per film; non-numeric ids are kept.
const collapseToBestPerMovie = (points: ScoredPoint[]): ScoredPoint[] => {
	const seen = new Set<number>();
	return points.filter((point) => {
		const id = movieId(point);
		if (typeof id !== "number") return true;
		if (seen.has(id)) return false;
		seen.add(id);
		return true;
	});
};

export interface HybridSearchOptions {
	// Set false to keep raw RRF order (e.g. the getMovieDetails top-1
	// fallback, which bypasses rerank).
	rerank?: boolean;
	// Zero-based page offset into the final ranked movies. Defaults to 0.
	offset?: number;
}

// Window cap: offset+topK can never exceed 100.
const MAX_SEARCH_WINDOW = 100;

const clampWindow = (topK: number, offset: number) => {
	const safeOffset = Math.max(0, Math.min(offset, MAX_SEARCH_WINDOW));
	const safeTopK = Math.max(0, Math.min(topK, MAX_SEARCH_WINDOW - safeOffset));
	return { safeOffset, safeTopK };
};

// Rerank flag is in-key (rerank:false entries never mix); pages share one cached ranking.
const buildHybridCacheKey = (
	phrase: string,
	yearFilter: YearFilter | undefined,
	rerankRequested: boolean,
): string =>
	`hybrid:v2:phrase=${phrase}:yf=${yearFilter?.yearFrom ?? ""}-${yearFilter?.yearTo ?? ""}:rr=${rerankRequested ? 1 : 0}:pool=${env.rerankCandidateMax}`;

const readCache = async (key: string): Promise<ScoredPoint[] | null> => {
	try {
		if (!cacheClient.isOpen) return null;
		const raw = await cacheClient.get(key);
		const parsed = raw ? (JSON.parse(raw) as ScoredPoint[]) : null;
		return Array.isArray(parsed) ? parsed : null;
	} catch (err) {
		console.warn(`[searchService] hybrid cache read failed key="${key}"`, err);
		return null;
	}
};

const writeCache = async (key: string, points: ScoredPoint[]) => {
	try {
		if (!cacheClient.isOpen) return;
		await cacheClient.setEx(
			key,
			env.rerankPageCacheTtlSeconds,
			JSON.stringify(points),
		);
	} catch (err) {
		console.warn(`[searchService] hybrid cache write failed key="${key}"`, err);
	}
};

const semanticSearch = async (phrase: string, topK: number, offset = 0) => {
	const { safeOffset, safeTopK } = clampWindow(topK, offset);
	if (safeTopK === 0) return [];

	const embedding = await embeddingService.getEmbeddingWithCache(
		phrase,
		cacheClient,
	);
	const points = await qdrantService.semanticSearch(
		qdrantClient,
		getCollectionName(),
		embedding,
		safeOffset + safeTopK,
	);
	return points.slice(safeOffset, safeOffset + safeTopK);
};

const runHybridSearch = async (
	phrase: string,
	topK: number,
	yearFilter?: YearFilter,
	options?: HybridSearchOptions,
) => {
	const { safeOffset, safeTopK } = clampWindow(topK, options?.offset ?? 0);
	if (safeTopK === 0) return [];
	const rerankRequested = options?.rerank !== false;
	const cacheKey = buildHybridCacheKey(phrase, yearFilter, rerankRequested);

	let ranked = await readCache(cacheKey);
	if (!ranked) {
		const embedding = await embeddingService.getEmbeddingWithCache(
			phrase,
			cacheClient,
		);
		const points = await qdrantService.hybridSearch(
			qdrantClient,
			getCollectionName(),
			embedding,
			phrase,
			env.rerankCandidateMax,
			yearFilter,
		);
		const movies = collapseToBestPerMovie(points);
		ranked = rerankRequested
			? await rerankingService.rerank(phrase, movies)
			: movies;
		await writeCache(cacheKey, ranked);
	}
	return ranked.slice(safeOffset, safeOffset + safeTopK);
};
const hybridSearch = (
	phrase: string,
	topK: number,
	yearFilter?: YearFilter,
	options?: HybridSearchOptions,
) =>
	startActiveObservation(
		"hybrid-search",
		async (observation) => {
			observation.update({
				input: { phrase },
				metadata: {
					offset: options?.offset ?? 0,
					rerank: options?.rerank !== false,
					topK,
					yearFilter,
				},
			});
			const results = await runHybridSearch(phrase, topK, yearFilter, options);
			observation.update({
				output: results.map((point) => point.id),
			});
			return results;
		},
		{ asType: "retriever" },
	);

export const searchService = {
	hybridSearch,
	semanticSearch,
};
