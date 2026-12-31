import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { MovieCard } from "@/components/movie-card";
import { BackToBill, Session } from "@/components/session";
import { findMovie, isEmbedId, relatedMovies } from "@/lib/movies";

export const Route = createFileRoute("/filme/$id")({
  head: ({ params }) => {
    const movie = findMovie(params.id);
    const title = movie ? `${movie.title} · Nocturna` : `Sessão ${params.id} · Nocturna`;
    return { meta: [{ title }] };
  },
  component: FilmPage,
});

function FilmPage() {
  const { id } = Route.useParams();
  const movie = findMovie(id);

  useEffect(() => {
    if (isEmbedId(id)) localStorage.setItem("nocturna:last", id);
  }, [id]);

  if (!isEmbedId(id)) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-16">
        <h1 className="font-display text-4xl font-semibold text-fg">Código inválido</h1>
        <p className="mt-3 max-w-lg text-muted">
          Use um ID numérico do TMDB, como 550, ou um código do IMDb no formato tt0137523.
        </p>
      </main>
    );
  }

  const related = movie ? relatedMovies(movie) : [];

  return (
    <main className="pb-4">
      <BackToBill />
      <Session movie={movie} id={movie ? String(movie.tmdbId) : id} kicker="Em sessão" />
      {related.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-8" aria-labelledby="outras">
          <h2 id="outras" className="mb-4 font-display text-2xl font-semibold text-fg">
            Outras sessões
          </h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4">
            {related.slice(0, 4).map((item) => (
              <MovieCard key={item.tmdbId} movie={item} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
