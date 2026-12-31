package br.nocturna.app;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

public final class Catalog {
    public final List<Title> items = new ArrayList<>();
    public int page = 1;
    public int totalPages = 1;
    public int total;
    public String error;

    public static Catalog load(String type, int page, String query) {
        Catalog pageResult = new Catalog();
        pageResult.page = page;
        String raw = new CatalogBridge().browse(type, String.valueOf(page), query);
        try {
            JSONObject payload = new JSONObject(raw);
            if (payload.optBoolean("success", true) == false || payload.has("error") && payload.optJSONArray("results") == null) {
                pageResult.error = "Não foi possível carregar o catálogo.";
            }
            JSONArray rows = payload.optJSONArray("results");
            if (rows != null) {
                for (int i = 0; i < rows.length(); i++) {
                    Title title = map(rows.optJSONObject(i), type);
                    if (title != null) pageResult.items.add(title);
                }
            }
            pageResult.totalPages = Math.max(1, payload.optInt("total_pages", 1));
            pageResult.total = payload.optInt("total_results", pageResult.items.size());
            if (payload.optBoolean("success", true) == false) {
                pageResult.error = "Não foi possível carregar o catálogo.";
            }
        } catch (Exception exception) {
            pageResult.error = "Não foi possível carregar o catálogo.";
        }
        return pageResult;
    }

    private static Title map(JSONObject row, String aba) {
        if (row == null || row.optBoolean("is_adult")) return null;
        String tmdb = text(row, "tmdb_id");
        String imdb = text(row, "imdb_id");
        JSONObject external = row.optJSONObject("external_ids");
        if (tmdb == null && external != null) tmdb = text(external, "tmdb");
        if (imdb == null && external != null) imdb = text(external, "imdb");
        String embed = row.optString("embed", "");
        String fromEmbed = idFromEmbed(embed);
        boolean anime = row.optBoolean("is_anime") || "anime".equals(aba);
        boolean dorama = row.optBoolean("is_dorama") || "dorama".equals(aba);
        boolean movieEmbed = embed.contains("/filme/") || embed.contains("/movie/");
        boolean seriesEmbed = embed.contains("/serie/") || embed.contains("/tv/");
        boolean tv = seriesEmbed || ("tv".equals(row.optString("type")) && !movieEmbed);
        if (!tv && !movieEmbed && !"movie".equals(row.optString("type"))) tv = "tv".equals(aba);
        String badge = dorama ? "Dorama" : anime ? "Anime" : tv ? "Série" : "Filme";
        String tmdbId = tmdb != null && tmdb.matches("\\d+") ? tmdb : "";
        String imdbId = imdb != null && imdb.matches("tt\\d+") ? imdb : "";
        String id = !tmdbId.isEmpty() ? tmdbId : !imdbId.isEmpty() ? imdbId : fromEmbed == null ? "" : fromEmbed;
        String alt = !id.equals(imdbId) && !imdbId.isEmpty() ? imdbId : !id.equals(tmdbId) && !tmdbId.isEmpty() ? tmdbId : "";
        if (id.isEmpty()) return null;
        int seasons = tv ? Math.max(0, row.optInt("season_count", 0)) : 0;
        String poster = "";
        JSONObject images = row.optJSONObject("images");
        if (images != null) {
            String path = images.optString("poster", "");
            if (path.startsWith("/")) poster = "https://image.tmdb.org/t/p/w342" + path;
        }
        String host = "myembed.shop";
        if (embed.contains("myembed.biz")) host = "myembed.biz";
        String year = row.optString("release_date", "");
        if (year.length() >= 4) year = year.substring(0, 4);
        else year = "";
        double vote = row.optDouble("vote_average", 0);
        String rating = vote > 0 ? String.format(java.util.Locale.US, "%.1f", vote).replace('.', ',') : "";
        String media = tv ? "tv" : "movie";
        return new Title(id, alt, badge, titleOf(row.opt("title")), year, poster, host, rating, media, seasons);
    }

    private static String titleOf(Object value) {
        if (value instanceof String && !((String) value).trim().isEmpty()) return ((String) value).trim();
        if (!(value instanceof JSONObject)) return "Sem título";
        JSONObject object = (JSONObject) value;
        for (String key : new String[]{"pt", "pt-BR", "en"}) {
            String text = object.optString(key, "").trim();
            if (!text.isEmpty()) return text;
        }
        JSONArray names = object.names();
        if (names == null) return "Sem título";
        for (int i = 0; i < names.length(); i++) {
            String text = object.optString(names.optString(i), "").trim();
            if (!text.isEmpty()) return text;
        }
        return "Sem título";
    }

    private static String idFromEmbed(String embed) {
        int slash = embed.lastIndexOf('/');
        if (slash < 0 || slash == embed.length() - 1) return null;
        String tail = embed.substring(slash + 1);
        int query = tail.indexOf('?');
        if (query >= 0) tail = tail.substring(0, query);
        return tail.matches("tt\\d+") || tail.matches("\\d+") ? tail : null;
    }

    private static String text(JSONObject object, String key) {
        if (object == null || object.isNull(key)) return null;
        Object value = object.opt(key);
        if (value instanceof Number) return String.valueOf(((Number) value).longValue());
        String text = String.valueOf(value).trim();
        return text.isEmpty() || "null".equals(text) ? null : text;
    }
}
