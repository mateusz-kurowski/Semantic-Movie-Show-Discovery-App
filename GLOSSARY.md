# Movie Discovery

Self-hosted app for finding movies by vibe or by name. Search is for describing what you want to watch; autocomplete is for jumping straight to a title you already know.

## Language

**Search**:
Finding movies by a natural-language description, ranked by semantic similarity.
_Avoid_: Query, lookup

**Autocomplete**:
Suggesting known movies by title while the user is still typing in the search box.
_Avoid_: Typeahead, instant search

**Suggestion**:
One movie shown in the autocomplete list. Selecting it opens that movie's detail page.
_Avoid_: Hit, result, completion

**Searchable title**:
The normalized union of a movie's `title` and `original_title` that autocomplete matches against, so either one finds the movie.
_Avoid_: Display title, name

**Match tier**:
How a Suggestion matched the typed text, strongest first: exact, title prefix, word prefix, fuzzy. Tier decides ordering before popularity does.
_Avoid_: Score, rank bucket
