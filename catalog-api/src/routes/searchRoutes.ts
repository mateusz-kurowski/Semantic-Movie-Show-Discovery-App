import Elysia from "elysia";
import { searchRequestModel } from "../models/searchModels";
import { searchService } from "../services/searchService";

const searchRoutes = new Elysia({ name: "search", prefix: "/search" })
	.guard({
		schema: "standalone",
		body: searchRequestModel,
	})
	.post("/semantic", async ({ body: { phrase, topK, offset } }) => {
		console.log(`Search phrase: ${phrase}`);

		try {
			return await searchService.semanticSearch(phrase, topK, offset);
		} catch (error) {
			console.error("Error during search:", error);
			if (error && typeof error === "object" && "data" in error) {
				const qdrantError = error as { data?: unknown };
				console.error(
					"Qdrant response data:",
					JSON.stringify(qdrantError.data, null, 2),
				);
			}
			throw new Error("An error occurred while processing the search request.");
		}
	})
	.post("/hybrid", async ({ body: { phrase, topK, offset, rerank } }) => {
		console.log(`Hybrid search phrase: ${phrase}`);

		try {
			return await searchService.hybridSearch(phrase, topK, undefined, {
				rerank,
				offset,
			});
		} catch (error) {
			console.error("Error during hybrid search:", error);
			if (error && typeof error === "object" && "data" in error) {
				const qdrantError = error as { data?: unknown };
				console.error(
					"Qdrant response data:",
					JSON.stringify(qdrantError.data, null, 2),
				);
			}
			throw new Error(
				"An error occurred while processing the hybrid search request.",
			);
		}
	});

export default searchRoutes;
