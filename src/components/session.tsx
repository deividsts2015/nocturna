import { Link } from "@tanstack/react-router";
import { Clock3 } from "lucide-react";
import { Player } from "@/components/player";
import { formatRating, posterUrl, type Movie } from "@/lib/movies";

export function Session({
  movie,
  id,
  kicker,
}: {
  movie?: Movie;
  id: string;
  kicker: string;
}) {
  const title = movie?.title ?? `Sessão ${id}`;
  return (
    <section className="relative">
      {movie?.backdrop && (
        <div className="pointer-events-none absolute inset-x-0 top-0 h-72 overflow-hidden" aria-hidden="true">
          <img
            src={posterUrl(movie.backdrop, "w1280")}
            alt=""
            className="h-full w-full object-cover opacity-50"
          />
          <div className="hero-wash absolute inset-0" />
        </div>
      )}
      <div className="relative mx-auto flex max-w-6xl flex-col gap-4 px-4 pt-5">
        <div className="ticket">
          <div className="ticket-main">
            <p className="font-mono text-xs font-medium tracking-widest text-stamp uppercase">{kicker}</p>
            <h1 className="mt-1 font-display text-4xl leading-none font-semibold tracking-tight text-fg sm:text-5xl">
              {title}
            </h1>
            <p className="mt-2 text-sm text-muted">
              {movie ? (
                <>
                  {movie.originalTitle} · {movie.year}
                </>
              ) : (
                <>ID fora da vitrine · o player usa o código direto</>
              )}
            </p>
            {movie && (
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg">
                <span className="inline-flex items-center gap-1 text-muted">
                  <Clock3 className="size-4" aria-hidden="true" />
                  {movie.runtime} min
                </span>
                <span>{movie.genres.join(" · ")}</span>
                <span className="text-muted tabular-nums">
                  TMDB {movie.tmdbId} · {movie.imdbId}
                </span>
              </p>
            )}
          </div>
          <div className="ticket-stub">
            <span className="ticket-score">{movie ? formatRating(movie.rating) : "—"}</span>
            <span className="text-xs tracking-widest uppercase">Nota</span>
          </div>
        </div>
        <Player
          id={id}
          title={title}
          still={
            movie?.backdrop
              ? posterUrl(movie.backdrop, "w780")
              : movie
                ? posterUrl(movie.poster, "w780")
                : undefined
          }
        />
        {movie && <p className="max-w-2xl text-base text-fg">{movie.overview}</p>}
        {!movie && (
          <p className="max-w-2xl text-base text-muted">
            Esse código não está na vitrine, mas a Embed Movies aceita o ID. Se nada carregar, confira o
            número no TMDB.
          </p>
        )}
      </div>
    </section>
  );
}

export function BackToBill() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-4">
      <Link
        to="/"
        search={{ q: "", aba: "filmes" }}
        className="inline-flex h-11 items-center text-sm text-muted"
      >
        ← Em cartaz
      </Link>
    </div>
  );
}
