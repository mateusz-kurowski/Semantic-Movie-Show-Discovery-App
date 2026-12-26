import React from "react";
import { Button } from "@/components/ui/button";

const SearchFilters = () => {
	return (
		<div className="w-1/3 shrink-0 bg-muted rounded-lg">
			<span>Filters</span>
			<Button variant={"link"}>Clear all</Button>
		</div>
	);
};

export default SearchFilters;
