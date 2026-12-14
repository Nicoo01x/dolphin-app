-- Baseline of the Dolphin database, part 1 of 3: extensions and the one
-- function a generated column in 0001 needs. Bodies are not checked here,
-- matching pg_dump, so functions can refer to tables created later.
SET check_function_bodies = false;
--> statement-breakpoint
-- Name: pg_trgm; Type: EXTENSION; Schema: -; Owner: -

CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA public;

--> statement-breakpoint
-- Name: unaccent; Type: EXTENSION; Schema: -; Owner: -

CREATE EXTENSION IF NOT EXISTS unaccent WITH SCHEMA public;

--> statement-breakpoint
-- Name: chat_search_text(text); Type: FUNCTION; Schema: public; Owner: -

CREATE FUNCTION public.chat_search_text(t text) RETURNS text
    LANGUAGE sql IMMUTABLE PARALLEL SAFE
    AS $$
	SELECT t || ' ' || regexp_replace(
		regexp_replace(t, '([a-z0-9])([A-Z])', '\1 \2', 'g'),
		'[/._:()\[\]{}<>`#=-]+', ' ', 'g'
	)
$$;
