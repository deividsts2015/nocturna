import { createServerFn } from "@tanstack/react-start";
import {
  type Aba,
  type CatalogItem,
  type CatalogPage,
  type CatalogQuery,
  isAba,
} from "@/lib/catalog";

const API = "https://embedmovies.org/inc/Ajax.php";

function parseQuery(input: unknown): CatalogQuery {
  const raw = input && typeof input === "object" ? (input as Record<string, unknown>) : {};
  const aba: Aba = typeof raw.aba === "string" && isAba(raw.aba) ? raw.aba : "filmes";
  const pageNum = Number(raw.page);
  const page = Number.isFinite(pageNum) ? Math.min(2000, Math.max(1, Math.trunc(pageNum))) : 1;
  const q = typeof raw.q === "string" ? raw.q.slice(0, 80) : "";
  return { aba, page, q };
}

function pickTitle(title: unknown): string {
  if (!title || typeof title !== "object") return "Sem título";
  const bag = title as Record<string, unknown>;
  for (const key of ["pt", "pt-BR", "en"]) {
    const value = bag[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  for (const value of Object.values(bag)) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "Sem título";
}

function apiType(aba: Aba): string {
  if (aba === "series") return "tv";
  if (aba === "animes") return "anime";
  if (aba === "doramas") return "dorama";
  return "movie";
}

function asItem(raw: unknown, aba: Aba): CatalogItem | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as Record<string, unknown>;
  if (row.is_adult === true) return null;
  const tmdb = row.tmdb_id ?? (row.external_ids as { tmdb?: unknown } | undefined)?.tmdb;
  const imdb = row.imdb_id ?? (row.external_ids as { imdb?: unknown } | undefined)?.imdb;
  const tmdbId =
    typeof tmdb === "number" || (typeof tmdb === "string" && /^\d+$/.test(tmdb)) ? String(tmdb) : "";
  const imdbId = typeof imdb === "string" && /^tt\d+$/.test(imdb) ? imdb : "";
  const embed = typeof row.embed === "string" ? row.embed : "";
  const fromEmbed = embed.split("/").pop()?.split("?")[0] ?? "";
  const embedId = /^(tt\d+|\d+)$/.test(fromEmbed) ? fromEmbed : "";
  const movie = !(row.type === "tv" || aba !== "filmes");
  const id = (movie && embedId) || tmdbId || imdbId || embedId;
  if (!id) return null;
  const media = row.type === "tv" || aba !== "filmes" ? "tv" : "movie";
  const badge =
    row.is_dorama === true || aba === "doramas"
      ? "Dorama"
      : row.is_anime === true || aba === "animes"
        ? "Anime"
        : media === "tv"
          ? "Série"
          : "Filme";
  const images = row.images as { poster?: unknown } | undefined;
  const posterPath = typeof images?.poster === "string" ? images.poster : "";
  const poster = posterPath.startsWith("/")
    ? `https://image.tmdb.org/t/p/w342${posterPath}`
    : null;
  const year =
    typeof row.release_date === "string" && row.release_date.length >= 4
      ? row.release_date.slice(0, 4)
      : "";
  const vote = Number(row.vote_average);
  let host: CatalogItem["host"] = "myembed.shop";
  try {
    const hostname = new URL(embed).hostname;
    if (hostname === "myembed.biz") host = "myembed.biz";
  } catch {
    host = "myembed.shop";
  }
  return {
    id,
    media: badge === "Filme" ? "movie" : "tv",
    badge,
    title: pickTitle(row.title),
    year,
    rating: Number.isFinite(vote) && vote > 0 ? Math.round(vote * 10) / 10 : null,
    poster,
    host,
  };
}

export const browseCatalog = createServerFn({ method: "GET" })
  .validator(parseQuery)
  .handler(async ({ data }): Promise<CatalogPage> => {
    const searching = data.q.trim().length >= 2;
    const body = new URLSearchParams();
    body.set("type", searching ? "search" : apiType(data.aba));
    body.set("page", String(data.page));
    if (searching) body.set("search", data.q.trim());

    try {
      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "User-Agent": "Mozilla/5.0",
          "X-Requested-With": "XMLHttpRequest",
          Origin: "https://embedmovies.org",
          Referer: "https://embedmovies.org/filmes",
        },
        body,
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) {
        return { items: [], page: data.page, totalPages: 1, total: 0, error: "O catálogo não respondeu." };
      }
      const payload = (await response.json()) as {
        success?: boolean;
        results?: unknown[];
        total_pages?: number;
        total_results?: number;
        page?: number;
      };
      const items = (payload.results ?? [])
        .map((row) => asItem(row, data.aba))
        .filter((item): item is CatalogItem => item !== null);
      const totalPages = Math.max(1, Number(payload.total_pages) || 1);
      const total = Number(payload.total_results) || items.length;
      return {
        items,
        page: Number(payload.page) || data.page,
        totalPages,
        total,
        error: payload.success === false ? "O catálogo não devolveu títulos." : null,
      };
    } catch {
      return { items: [], page: data.page, totalPages: 1, total: 0, error: "Não foi possível carregar o catálogo." };
    }
  });
