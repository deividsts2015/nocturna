package br.nocturna.app;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

public final class Episodes {
    private Episodes() {}

    public static int[] counts(String title, String imdb) {
        try {
            int showId = 0;
            if (imdb != null && imdb.matches("tt\\d+")) {
                JSONObject show = get("https://api.tvmaze.com/lookup/shows?imdb=" + imdb);
                showId = show == null ? 0 : show.optInt("id", 0);
            }
            if (showId == 0 && title != null && title.trim().length() >= 2) {
                JSONArray found = getArray("https://api.tvmaze.com/search/shows?q=" + URLEncoder.encode(title.trim(), StandardCharsets.UTF_8));
                if (found != null && found.length() > 0) {
                    JSONObject first = found.optJSONObject(0);
                    if (first != null && first.optDouble("score", 0) >= 1.0) {
                        JSONObject show = first.optJSONObject("show");
                        showId = show == null ? 0 : show.optInt("id", 0);
                    }
                }
            }
            if (showId == 0) return null;
            JSONArray episodes = getArray("https://api.tvmaze.com/shows/" + showId + "/episodes");
            if (episodes == null) return null;
            int maxSeason = 0;
            for (int i = 0; i < episodes.length(); i++) {
                JSONObject episode = episodes.optJSONObject(i);
                if (episode == null) continue;
                maxSeason = Math.max(maxSeason, episode.optInt("season", 0));
            }
            if (maxSeason < 1) return null;
            int[] counts = new int[maxSeason + 1];
            for (int i = 0; i < episodes.length(); i++) {
                JSONObject episode = episodes.optJSONObject(i);
                if (episode == null) continue;
                int season = episode.optInt("season", 0);
                int number = episode.optInt("number", 0);
                if (season > 0 && number > counts[season]) counts[season] = number;
            }
            return counts;
        } catch (Exception exception) {
            return null;
        }
    }

    private static JSONObject get(String url) throws Exception {
        String body = request(url);
        if (body == null || body.isEmpty() || body.charAt(0) != '{') return null;
        return new JSONObject(body);
    }

    private static JSONArray getArray(String url) throws Exception {
        String body = request(url);
        if (body == null || body.isEmpty() || body.charAt(0) != '[') return null;
        return new JSONArray(body);
    }

    private static String request(String url) throws Exception {
        HttpURLConnection connection = (HttpURLConnection) new URL(url).openConnection();
        connection.setConnectTimeout(8000);
        connection.setReadTimeout(8000);
        connection.setRequestProperty("User-Agent", "Nocturna");
        connection.setRequestProperty("Accept", "application/json");
        if (connection.getResponseCode() >= 400) {
            connection.disconnect();
            return null;
        }
        try (InputStream stream = connection.getInputStream()) {
            ByteArrayOutputStream buffer = new ByteArrayOutputStream();
            byte[] chunk = new byte[8192];
            int count;
            while ((count = stream.read(chunk)) >= 0) buffer.write(chunk, 0, count);
            return buffer.toString(StandardCharsets.UTF_8);
        } finally {
            connection.disconnect();
        }
    }
}
