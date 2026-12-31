import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BackToBill } from "@/components/session";
import { Player } from "@/components/player";
import { seriesPlayUrl } from "@/lib/catalog";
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
  const [season, setSeason] = useState(String(t));
  const [episode, setEpisode] = useState(String(e));
  const title = n || `Série ${id}`;

  useEffect(() => {
    setSeason(String(t));
    setEpisode(String(e));
  }, [t, e]);

  useEffect(() => {
    if (isEmbedId(id)) localStorage.setItem("nocturna:last", `s:${id}`);
  }, [id]);

  if (!isEmbedId(id)) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-16">
        <h1 className="font-display text-4xl font-semibold text-fg">Código inválido</h1>
        <p className="mt-3 text-muted">Use o ID numérico do TMDB da série ou do anime.</p>
      </main>
    );
  }

  return (
    <main className="pb-8">
      <BackToBill />
      <section className="mx-auto flex max-w-6xl flex-col gap-4 px-4 pt-2">
        <div className="ticket">
          <div className="ticket-main">
            <p className="text-xs font-medium tracking-widest text-stamp uppercase">Série</p>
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
        <form
          className="flex flex-wrap items-end gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void navigate({
              search: { t: clamp(season), e: clamp(episode), n, h },
              replace: true,
              resetScroll: false,
            });
          }}
        >
          <label className="text-sm text-muted">
            Temporada
            <input
              value={season}
              onChange={(event) => setSeason(event.target.value)}
              inputMode="numeric"
              className="mt-1 block h-11 w-24 rounded-xl border border-line bg-surface px-3 text-base text-fg"
            />
          </label>
          <label className="text-sm text-muted">
            Episódio
            <input
              value={episode}
              onChange={(event) => setEpisode(event.target.value)}
              inputMode="numeric"
              className="mt-1 block h-11 w-24 rounded-xl border border-line bg-surface px-3 text-base text-fg"
            />
          </label>
          <button type="submit" className="h-11 rounded-full bg-stamp px-5 text-sm font-medium text-stamp-ink">
            Abrir episódio
          </button>
        </form>
      </section>
    </main>
  );
}
