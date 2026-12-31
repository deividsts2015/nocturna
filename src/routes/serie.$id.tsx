import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { useEffect } from "react";
import { BackToBill } from "@/components/session";
import { Player } from "@/components/player";
import { readLast, saveLast, seriesPlayUrl } from "@/lib/catalog";
import { isEmbedId } from "@/lib/movies";

type SerieSearch = { t: number; e: number; n: string; h: "myembed.shop" | "myembed.biz" };

function clamp(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return 1;
  return Math.min(99, Math.max(1, Math.trunc(n)));
}

export const Route = createFileRoute("/serie/$id")({
  validateSearch: (search: Record<string, unknown>): SerieSearch => ({
    t: clamp(search.t),
    e: clamp(search.e),
    n: typeof search.n === "string" ? search.n.slice(0, 120) : "",
    h: search.h === "myembed.biz" ? "myembed.biz" : "myembed.shop",
  }),
  search: {
    middlewares: [stripSearchParams({ t: 1, e: 1, n: "", h: "myembed.shop" })],
  },
  head: ({ params }) => ({
    meta: [{ title: `Série ${params.id} · Nocturna` }],
  }),
  component: SeriePage,
});

function SeriePage() {
  const { id } = Route.useParams();
  const { t, e, n, h } = Route.useSearch();
  const navigate = Route.useNavigate();
  const title = n || `Série ${id}`;

  useEffect(() => {
    if (!isEmbedId(id)) return;
    const previous = readLast();
    saveLast({
      id,
      media: "tv",
      title: n,
      poster: previous?.id === id ? previous.poster : "",
      host: h,
      season: t,
      episode: e,
    });
  }, [id, t, e, n, h]);

  if (!isEmbedId(id)) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-16">
        <h1 className="font-display text-4xl font-semibold text-fg">Código inválido</h1>
        <p className="mt-3 text-muted">Use o ID numérico do TMDB da série ou do anime.</p>
      </main>
    );
  }

  return (
    <main className="view-in pb-8">
      <BackToBill />
      <section className="mx-auto flex max-w-6xl flex-col gap-4 px-4 pt-2">
        <div className="ticket">
          <div className="ticket-main">
            <p className="font-mono text-xs font-medium tracking-widest text-stamp uppercase">Série</p>
            <h1 className="mt-1 font-display text-4xl leading-none font-semibold tracking-tight text-fg">
              {title}
            </h1>
            <p className="mt-2 text-sm text-muted tabular-nums">
              Temporada {t} · Episódio {e}
            </p>
          </div>
          <div className="ticket-stub">
            <span className="ticket-score">{t}</span>
            <span className="text-xs tracking-widest uppercase">Temp.</span>
          </div>
        </div>
        <Player id={`${id}-${t}-${e}`} title={title} src={seriesPlayUrl(id, t, e, h)} />
        <div className="flex flex-wrap items-end gap-4">
          <div className="text-sm text-muted">
            Temporada
            <div className="stepper mt-1">
              <button type="button" aria-label="Temporada anterior" onClick={() => void navigate({ search: { t: clamp(t - 1), e, n, h }, replace: true, resetScroll: false })}>−</button>
              <b>{t}</b>
              <button type="button" aria-label="Próxima temporada" onClick={() => void navigate({ search: { t: clamp(t + 1), e, n, h }, replace: true, resetScroll: false })}>+</button>
            </div>
          </div>
          <div className="text-sm text-muted">
            Episódio
            <div className="stepper mt-1">
              <button type="button" aria-label="Episódio anterior" onClick={() => void navigate({ search: { t, e: clamp(e - 1), n, h }, replace: true, resetScroll: false })}>−</button>
              <b>{e}</b>
              <button type="button" aria-label="Próximo episódio" onClick={() => void navigate({ search: { t, e: clamp(e + 1), n, h }, replace: true, resetScroll: false })}>+</button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
