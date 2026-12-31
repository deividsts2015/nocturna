package br.nocturna.app;

import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.webkit.CookieManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

public class WatchActivity extends AppCompatActivity {
    private Title title;
    private int season = 1;
    private int episode = 1;
    private boolean playing;
    private WebView player;

    public static Intent intent(Context context, Title title, int season, int episode) {
        Intent intent = new Intent(context, WatchActivity.class);
        intent.putExtra("id", title.id);
        intent.putExtra("badge", title.badge);
        intent.putExtra("title", title.title);
        intent.putExtra("year", title.year);
        intent.putExtra("poster", title.poster);
        intent.putExtra("host", title.host);
        intent.putExtra("rating", title.rating);
        intent.putExtra("media", title.media);
        intent.putExtra("season", season);
        intent.putExtra("episode", episode);
        return intent;
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_watch);
        Intent source = getIntent();
        title = new Title(
                source.getStringExtra("id"),
                source.getStringExtra("badge"),
                source.getStringExtra("title"),
                source.getStringExtra("year"),
                source.getStringExtra("poster"),
                safeHost(source.getStringExtra("host")),
                source.getStringExtra("rating"),
                "tv".equals(source.getStringExtra("media")) ? "tv" : "movie");
        season = clamp(source.getIntExtra("season", 1));
        episode = clamp(source.getIntExtra("episode", 1));

        ((TextView) findViewById(R.id.badge)).setText(title.badge == null ? "" : title.badge);
        ((TextView) findViewById(R.id.title)).setText(title.title);
        player = findViewById(R.id.player);
        WebSettings settings = player.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setUserAgentString("Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36");
        CookieManager cookies = CookieManager.getInstance();
        cookies.setAcceptCookie(true);
        cookies.setAcceptThirdPartyCookies(player, true);
        player.setWebChromeClient(new WebChromeClient());
        player.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String host = request.getUrl().getHost();
                return host != null && host.contains("investidor");
            }
        });
        player.setBackgroundColor(0xFF050806);

        findViewById(R.id.back).setOnClickListener(view -> finish());
        findViewById(R.id.play).setOnClickListener(view -> play());
        findViewById(R.id.seasonDown).setOnClickListener(view -> bumpSeason(-1));
        findViewById(R.id.seasonUp).setOnClickListener(view -> bumpSeason(1));
        findViewById(R.id.episodeDown).setOnClickListener(view -> bumpEpisode(-1));
        findViewById(R.id.episodeUp).setOnClickListener(view -> bumpEpisode(1));
        if (!"tv".equals(title.media)) findViewById(R.id.episodeRow).setVisibility(View.GONE);
        paintMeta();
    }

    private void bumpSeason(int delta) {
        season = clamp(season + delta);
        playing = false;
        hidePlayer();
        paintMeta();
        Last.save(this, title, season, episode);
    }

    private void bumpEpisode(int delta) {
        episode = clamp(episode + delta);
        playing = false;
        hidePlayer();
        paintMeta();
        Last.save(this, title, season, episode);
    }

    private void paintMeta() {
        String meta = "tv".equals(title.media)
                ? "Temporada " + season + " · Episódio " + episode
                : title.year == null || title.year.isEmpty() ? "" : title.year;
        ((TextView) findViewById(R.id.meta)).setText(meta);
        ((TextView) findViewById(R.id.seasonValue)).setText(String.valueOf(season));
        ((TextView) findViewById(R.id.episodeValue)).setText(String.valueOf(episode));
    }

    private void play() {
        String url = playUrl();
        if (url == null) return;
        playing = true;
        player.setVisibility(View.VISIBLE);
        findViewById(R.id.play).setVisibility(View.GONE);
        player.loadUrl(url);
        Last.save(this, title, season, episode);
    }

    private void hidePlayer() {
        player.setVisibility(View.GONE);
        findViewById(R.id.play).setVisibility(View.VISIBLE);
        player.loadUrl("about:blank");
    }

    private String playUrl() {
        String id = URLEncoder.encode(title.id == null ? "" : title.id, StandardCharsets.UTF_8);
        if ("tv".equals(title.media)) {
            return "https://vidsrc.sh/embed/tv/" + id + "/" + season + "/" + episode;
        }
        return "https://vidsrc.sh/embed/movie/" + id;
    }

    private static String safeHost(String host) {
        return "myembed.biz".equals(host) ? host : "myembed.shop";
    }

    private static int clamp(int value) {
        return Math.min(99, Math.max(1, value));
    }

    @Override
    protected void onDestroy() {
        if (player != null) {
            player.destroy();
            player = null;
        }
        super.onDestroy();
    }
}
