import { t } from "elysia";

export const searchRequestModel = t.Object({
	phrase: t.String({
		description: "The search query",
		error: "Search query is required",
		examples: ["What are some good movies to watch?"],
		maxLength: 500,
		minLength: 1,
		title: "Search Query",
	}),
	topK: t.Number({
		default: 5,
		description: "The number of top results to return",
		error: "TopK must be a positive integer",
		examples: [5],
		minimum: 1,
		title: "Top K Results",
	}),
	offset: t.Number({
		default: 0,
		description: "The number of ranked results to skip",
		error: "Offset must be a non-negative integer",
		examples: [0, 5, 10],
		maximum: 100,
		minimum: 0,
		title: "Result Offset",
	}),
	rerank: t.Boolean({
		default: false,
		description: "Whether to rerank the results",
		examples: [true, false],
		title: "Rerank Results",
	}),
});
