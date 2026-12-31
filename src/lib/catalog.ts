export const ABAS = ["filmes", "series", "animes", "doramas"] as const;
export type Aba = (typeof ABAS)[number];

export type CatalogItem = {
  id: string;
  media: "movie" | "tv";
  badge: "Filme" | "Série" | "Anime" | "Dorama";
  title: string;
  year: string;
  rating: number | null;
  poster: string | null;
  host: "myembed.shop" | "myembed.biz";
};

export type CatalogQuery = {
  aba: Aba;
  page: number;
  q: string;
};

export type CatalogPage = {
  items: CatalogItem[];
  page: number;
  totalPages: number;
  total: number;
  error: string | null;
};

export function isAba(value: string): value is Aba {
  return (ABAS as readonly string[]).includes(value);
}

export function abaLabel(aba: Aba): string {
  if (aba === "series") return "Séries";
  if (aba === "animes") return "Animes";
  if (aba === "doramas") return "Doramas";
  return "Filmes";
}

const HOSTS = new Set(["myembed.shop", "myembed.biz"]);

export function safeEmbedUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || !HOSTS.has(url.hostname)) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function moviePlayUrl(id: string, host: CatalogItem["host"] = "myembed.shop"): string {
  return `https://${host}/filme/${encodeURIComponent(id)}`;
}

export function seriesPlayUrl(
  id: string,
  season: number,
  episode: number,
  host: CatalogItem["host"] = "myembed.shop",
): string {
  const s = Math.min(99, Math.max(1, Math.trunc(season) || 1));
  const e = Math.min(99, Math.max(1, Math.trunc(episode) || 1));
  return `https://${host}/serie/${encodeURIComponent(id)}/${s}/${e}`;
}
