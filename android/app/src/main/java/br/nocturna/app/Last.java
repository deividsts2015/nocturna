package br.nocturna.app;

import android.content.Context;

import org.json.JSONObject;

public final class Last {
    private Last() {}

    public static void save(Context context, Title title, int season, int episode) {
        try {
            JSONObject payload = new JSONObject();
            payload.put("id", title.id);
            payload.put("badge", title.badge);
            payload.put("title", title.title);
            payload.put("year", title.year);
            payload.put("poster", title.poster);
            payload.put("host", title.host);
            payload.put("rating", title.rating);
            payload.put("media", title.media);
            payload.put("alt", title.alt);
            payload.put("seasons", title.seasons);
            payload.put("season", season);
            payload.put("episode", episode);
            context.getSharedPreferences("nocturna", Context.MODE_PRIVATE)
                    .edit()
                    .putString("last", payload.toString())
                    .apply();
        } catch (Exception ignored) {
        }
    }

    public static Title title(Context context) {
        String raw = context.getSharedPreferences("nocturna", Context.MODE_PRIVATE).getString("last", "");
        if (raw == null || raw.isEmpty()) return null;
        try {
            JSONObject payload = new JSONObject(raw);
            String id = payload.optString("id", "");
            if (id.isEmpty() || "550".equals(id)) return null;
            return new Title(
                    id,
                    payload.optString("alt", ""),
                    payload.optString("badge", "Filme"),
                    payload.optString("title", id),
                    payload.optString("year", ""),
                    payload.optString("poster", ""),
                    payload.optString("host", "myembed.shop"),
                    payload.optString("rating", ""),
                    payload.optString("media", "movie"),
                    payload.optInt("seasons", 0));
        } catch (Exception exception) {
            return null;
        }
    }

    public static int number(Context context, String key) {
        String raw = context.getSharedPreferences("nocturna", Context.MODE_PRIVATE).getString("last", "");
        if (raw == null || raw.isEmpty()) return 1;
        try {
            int value = new JSONObject(raw).optInt(key, 1);
            return Math.min(99, Math.max(1, value));
        } catch (Exception exception) {
            return 1;
        }
    }
}
