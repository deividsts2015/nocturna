import { createFileRoute, Link, stripSearchParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CatalogCard } from "@/components/catalog-card";
import { MovieCard } from "@/components/movie-card";
import { Session } from "@/components/session";
import { ABAS, abaLabel, isAba, type Aba, type CatalogItem } from "@/lib/catalog";
import { browseCatalog } from "@/lib/catalog.functions";
import { MOVIES, OPENING_ID, findMovie, isEmbedId } from "@/lib/movies";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { q: string; aba: Aba } => ({
    q: typeof search.q === "string" ? search.q.slice(0, 80) : "",
    aba: typeof search.aba === "string" && isAba(search.aba) ? search.aba : "filmes",
  }),
  search: {
    middlewares: [stripSearchParams({ q: "", aba: "filmes" })],
  },
  loaderDeps: ({ search }) => ({ aba: search.aba, page: 1, q: search.q }),
  loader: ({ deps }) => browseCatalog({ data: deps }),
  component: Home,
});

function Home() {
  const { q, aba } = Route.useSearch();
  const navigate = Route.useNavigate();
  const first = Route.useLoaderData();
  const queryKey = `${aba}|${q}|${first.total}|${first.error ?? ""}`;
  const [pack, setPack] = useState<{ key: string; extra: CatalogItem[]; page: number }>({
    key: queryKey,
    extra: [],
    page: first.page,
  });
  if (pack.key !== queryKey) {
    setPack({ key: queryKey, extra: [], page: first.page });
  }
  const extra = pack.key === queryKey ? pack.extra : [];
  const page = pack.key === queryKey ? pack.page : first.page;
  const opening = findMovie(String(OPENING_ID))!;
  const [loading, setLoading] = useState(false);
  const [lastId, setLastId] = useState<string | null>(null);
  const items = [...first.items, ...extra];
  const searching = q.trim().length >= 2;
  const typing = q.trim().length === 1;
  const typedId = isEmbedId(q.trim()) ? q.trim() : null;

  useEffect(() => {
    setLastId(localStorage.getItem("nocturna:last"));
  }, []);

  const lastRaw = lastId ?? "";
  const lastIsSerie = lastRaw.startsWith("s:");
  const lastPlayId = lastIsSerie ? lastRaw.slice(2) : lastRaw.replace(/^m:/, "");
  const lastMovie = findMovie(lastPlayId);
  const showContinue = lastPlayId && lastPlayId !== String(OPENING_ID);
  const totalLabel = new Intl.NumberFormat("pt-BR").format(first.total);

  async function loadMore() {
    const next = page + 1;
    if (loading || next > first.totalPages) return;
    setLoading(true);
    try {
      const more = await browseCatalog({ data: { aba, page: next, q } });
      setPack((current) => ({
        key: queryKey,
        extra: [...current.extra, ...more.items],
        page: next,
      }));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      {!searching && (
        <Session movie={opening} id={String(opening.tmdbId)} kicker="Sessão de abertura" />
      )}

      {showContinue && !searching && (
        <div className="mx-auto max-w-6xl px-4 pt-4">
          {lastIsSerie ? (
            <Link
              to="/serie/$id"
              params={{ id: lastPlayId }}
              search={{ t: 1, e: 1, n: lastMovie?.title ?? "", h: "myembed.shop" }}
              className="flex h-11 items-center justify-between rounded-full border border-line bg-surface px-4 text-sm text-fg"
            >
              <span>Continuar sessão</span>
              <span className="truncate pl-3 text-muted">{lastMovie?.title ?? lastPlayId}</span>
            </Link>
          ) : (
            <Link
              to="/filme/$id"
              params={{ id: lastPlayId }}
              className="flex h-11 items-center justify-between rounded-full border border-line bg-surface px-4 text-sm text-fg"
            >
              <span>Continuar sessão</span>
              <span className="truncate pl-3 text-muted">{lastMovie?.title ?? lastPlayId}</span>
            </Link>
          )}
        </div>
      )}

      <section className="mx-auto max-w-6xl px-4 pt-8" aria-labelledby="cartaz">
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 id="cartaz" className="font-display text-3xl font-semibold tracking-tight text-fg">
            {searching ? "Resultados" : "Em cartaz"}
          </h2>
          <p className="text-sm text-muted tabular-nums">{first.error ? "—" : totalLabel}</p>
        </div>
        <div className="chip-row mb-5" role="tablist" aria-label="Tipo de catálogo">
          {ABAS.map((tab) => {
            const active = tab === aba;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  void navigate({ search: { q, aba: tab }, replace: true, resetScroll: false });
                }}
                className={
                  active
                    ? "h-11 shrink-0 rounded-full bg-stamp px-4 text-sm font-medium text-stamp-ink"
                    : "h-11 shrink-0 rounded-full border border-line bg-surface px-4 text-sm text-fg"
                }
              >
                {abaLabel(tab)}
              </button>
            );
          })}
        </div>

        {searching && (
          <p className="mb-4 text-sm text-muted">
            Busca por <span className="text-fg">“{q.trim()}”</span>
          </p>
        )}
        {typing && (
          <p className="mb-4 text-sm text-muted">Digite mais uma letra para buscar no catálogo.</p>
        )}
          {typedId && (
          <Link
            to="/filme/$id"
            params={{ id: typedId }}
            className="mb-5 flex h-14 items-center justify-between rounded-2xl border border-line bg-raised px-4 text-fg"
          >
            <span>Abrir este ID como filme</span>
            <span className="font-medium tabular-nums">{typedId}</span>
          </Link>
        )}

        {first.error ? (
          <div className="mb-5">
            <p className="mb-4 text-muted">{first.error} Mostrando a vitrine local.</p>
            <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {MOVIES.map((movie) => (
                <MovieCard key={movie.tmdbId} movie={movie} />
              ))}
            </div>
          </div>
        ) : items.length === 0 ? (
          <p className="rounded-2xl border border-line bg-surface px-4 py-8 text-center text-muted">
            Nada com esse nome. Tente outra grafia, ou digite o ID do TMDB.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {items.map((item) => (
                <CatalogCard key={`${item.media}-${item.id}-${item.title}`} item={item} />
              ))}
            </div>
            {page < first.totalPages && (
              <button
                type="button"
                onClick={() => void loadMore()}
                disabled={loading}
                className="mt-6 h-12 w-full rounded-full border border-line bg-surface text-sm font-medium text-fg disabled:opacity-60"
              >
                {loading ? "Carregando…" : `Carregar mais · ${page} de ${first.totalPages}`}
              </button>
            )}
          </>
        )}
      </section>
    </main>
  );
}
