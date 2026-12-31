import { Link } from "@tanstack/react-router";
import { saveLast, type CatalogItem } from "@/lib/catalog";

function remember(item: CatalogItem) {
  saveLast({
    id: item.id,
    media: item.media,
    title: item.title,
    poster: item.poster ?? "",
    host: item.host,
    season: 1,
    episode: 1,
  });
}

export function CatalogCard({ item }: { item: CatalogItem }) {
  const rating = item.rating !== null ? item.rating.toFixed(1).replace(".", ",") : null;
  const inner = (
    <>
      <div className="poster-ratio relative overflow-hidden rounded-2xl bg-raised">
        {item.poster ? (
          <img src={item.poster} alt="" className="poster-img h-full w-full object-cover" />
        ) : (
          <span className="absolute inset-0 grid place-items-center px-3 text-center text-sm text-muted">
            Sem pôster
          </span>
        )}
        <span className="absolute top-2 left-2 rounded-full bg-stamp px-2 py-1 font-mono text-xs font-medium tracking-wide text-stamp-ink uppercase">
          {item.badge}
        </span>
      </div>
      <p className="mt-2 font-display text-base leading-tight text-fg">{item.title}</p>
      <p className="mt-0.5 font-mono text-xs text-muted tabular-nums">
        {item.year || "—"}
        {rating ? ` · ${rating}` : ""}
      </p>
    </>
  );

  if (item.media === "tv") {
    return (
      <Link
        to="/serie/$id"
        params={{ id: item.id }}
        search={{ t: 1, e: 1, n: item.title, h: item.host }}
        className="frame group block min-w-0"
        onClick={() => remember(item)}
      >
        {inner}
      </Link>
    );
  }

  return (
    <Link to="/filme/$id" params={{ id: item.id }} className="frame group block min-w-0"
        onClick={() => remember(item)}>
      {inner}
    </Link>
  );
}
