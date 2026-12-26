import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import TmdbImage from "./tmdb-image";

const props = { alt: "Poster", width: 100, height: 150 };

describe("TmdbImage", () => {
	it("renders the TMDB image when a path is given", () => {
		render(<TmdbImage path="/a.jpg" {...props} />);

		expect(screen.getByRole("img").tagName).toBe("IMG");
	});

	it("renders the fallback when the path is missing", () => {
		render(<TmdbImage path={null} {...props} />);

		expect(screen.getByRole("img", { name: "Poster" }).tagName).toBe("DIV");
	});

	it("swaps to the fallback when the image fails to load", () => {
		render(<TmdbImage path="/a.jpg" {...props} />);

		fireEvent.error(screen.getByRole("img"));

		expect(screen.getByRole("img", { name: "Poster" }).tagName).toBe("DIV");
	});

	it("renders a custom fallback", () => {
		render(<TmdbImage path={null} fallback={<span>none</span>} {...props} />);

		expect(screen.getByText("none")).toBeInTheDocument();
		expect(screen.queryByRole("img")).toBeNull();
	});
});
