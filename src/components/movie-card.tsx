import { Link } from "@tanstack/react-router";
import { OPENING_ID, formatRating, posterUrl, type Movie } from "@/lib/movies";

export function MovieCard({ movie }: { movie: Movie }) {
  const opening = movie.tmdbId === OPENING_ID;
  return (
    <Link
      to="/filme/$id"
      params={{ id: String(movie.tmdbId) }}
      className="frame group block min-w-0"
    >
      <div className="poster-ratio relative overflow-hidden rounded-2xl bg-raised">
        <img
          src={posterUrl(movie.poster)}
          alt=""
          className="poster-img h-full w-full object-cover transition duration-200 group-hover:scale-105"
        />
        {opening && (
          <span className="absolute top-2 left-2 rounded-full bg-stamp px-2 py-1 font-mono text-xs font-medium tracking-wide text-stamp-ink uppercase">
            Abertura
          </span>
        )}
      </div>
      <p className="mt-2 font-display text-base leading-tight text-fg">{movie.title}</p>
      <p className="mt-0.5 text-sm text-muted tabular-nums">
        {movie.year} · {formatRating(movie.rating)}
      </p>
    </Link>
  );
}
