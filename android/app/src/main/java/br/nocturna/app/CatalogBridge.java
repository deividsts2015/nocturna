package br.nocturna.app;

import android.webkit.JavascriptInterface;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

public final class CatalogBridge {
    @JavascriptInterface
    public String browse(String type, String page, String query) {
        HttpURLConnection connection = null;
        try {
            String safeType = type == null ? "movie" : type;
            String safePage = page == null || page.isEmpty() ? "1" : page;
            String body;
            if (query != null && query.trim().length() >= 2) {
                body = "type=search&page=" + enc(safePage) + "&search=" + enc(query.trim());
            } else {
                body = "type=" + enc(safeType) + "&page=" + enc(safePage);
            }
            connection = (HttpURLConnection) new URL("https://embedmovies.org/inc/Ajax.php").openConnection();
            connection.setRequestMethod("POST");
            connection.setConnectTimeout(12000);
            connection.setReadTimeout(12000);
            connection.setDoOutput(true);
            connection.setRequestProperty("Content-Type", "application/x-www-form-urlencoded");
            connection.setRequestProperty("X-Requested-With", "XMLHttpRequest");
            connection.setRequestProperty("Origin", "https://embedmovies.org");
            connection.setRequestProperty("Referer", "https://embedmovies.org/filmes");
            connection.setRequestProperty("User-Agent", "Mozilla/5.0");
            byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
            connection.setFixedLengthStreamingMode(bytes.length);
            try (OutputStream out = connection.getOutputStream()) {
                out.write(bytes);
            }
            int code = connection.getResponseCode();
            InputStream stream = code >= 400 ? connection.getErrorStream() : connection.getInputStream();
            if (stream == null) return error("sem resposta");
            return read(stream);
        } catch (Exception exception) {
            return error(exception.getClass().getSimpleName());
        } finally {
            if (connection != null) connection.disconnect();
        }
    }

    private static String enc(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8);
    }

    private static String read(InputStream stream) throws Exception {
        ByteArrayOutputStream buffer = new ByteArrayOutputStream();
        byte[] chunk = new byte[8192];
        int count;
        while ((count = stream.read(chunk)) >= 0) buffer.write(chunk, 0, count);
        stream.close();
        return buffer.toString(StandardCharsets.UTF_8);
    }

    private static String error(String message) {
        try {
            JSONObject payload = new JSONObject();
            payload.put("success", false);
            payload.put("results", new JSONArray());
            payload.put("total_pages", 1);
            payload.put("total_results", 0);
            payload.put("error", message);
            return payload.toString();
        } catch (Exception exception) {
            return "{\"success\":false,\"results\":[]}";
        }
    }
}
