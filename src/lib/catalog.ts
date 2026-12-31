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

export function moviePlayUrl(id: string, _host: CatalogItem["host"] = "myembed.shop"): string {
  return `https://vidsrc.sh/embed/movie/${encodeURIComponent(id)}`;
}

export function seriesPlayUrl(
  id: string,
  season: number,
  episode: number,
  _host: CatalogItem["host"] = "myembed.shop",
): string {
  const s = Math.min(99, Math.max(1, Math.trunc(season) || 1));
  const e = Math.min(99, Math.max(1, Math.trunc(episode) || 1));
  return `https://vidsrc.sh/embed/tv/${encodeURIComponent(id)}/${s}/${e}`;
}

export type LastSession = {
  id: string;
  media: "movie" | "tv";
  title: string;
  poster: string;
  host: CatalogItem["host"];
  season: number;
  episode: number;
};

const LAST_KEY = "nocturna:last";

export function saveLast(session: LastSession) {
  localStorage.setItem(LAST_KEY, JSON.stringify(session));
}

export function readLast(): LastSession | null {
  const raw = localStorage.getItem(LAST_KEY);
  if (!raw) return null;
  if (raw.startsWith("{")) {
    try {
      const data = JSON.parse(raw) as Partial<LastSession>;
      if (!data || typeof data.id !== "string" || !data.id) return null;
      const host = data.host === "myembed.biz" ? "myembed.biz" : "myembed.shop";
      return {
        id: data.id,
        media: data.media === "tv" ? "tv" : "movie",
        title: typeof data.title === "string" ? data.title : "",
        poster: typeof data.poster === "string" ? data.poster : "",
        host,
        season: Math.min(99, Math.max(1, Math.trunc(Number(data.season)) || 1)),
        episode: Math.min(99, Math.max(1, Math.trunc(Number(data.episode)) || 1)),
      };
    } catch {
      return null;
    }
  }
  if (raw.startsWith("s:")) {
    return { id: raw.slice(2), media: "tv", title: "", poster: "", host: "myembed.shop", season: 1, episode: 1 };
  }
  const id = raw.replace(/^m:/, "");
  if (!id) return null;
  return { id, media: "movie", title: "", poster: "", host: "myembed.shop", season: 1, episode: 1 };
}
