package br.nocturna.app;

import android.content.Context;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

public class WatchActivity extends AppCompatActivity {
    private Title title;
    private int season = 1;
    private int episode = 1;
    private boolean playing;
    private WebView player;
    private ScreenFrame screen;
    private FrameLayout fullscreenHost;
    private View customView;
    private WebChromeClient.CustomViewCallback customCallback;
    private boolean expanded;
    private String subtitle = "pt";
    private final List<String> urls = new ArrayList<>();
    private int urlIndex;
    private int checked = -1;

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
        screen = findViewById(R.id.screen);
        fullscreenHost = findViewById(R.id.fullscreenHost);
        WebSettings settings = player.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setUserAgentString("Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36");
        CookieManager cookies = CookieManager.getInstance();
        cookies.setAcceptCookie(true);
        cookies.setAcceptThirdPartyCookies(player, true);
        player.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onShowCustomView(View view, CustomViewCallback callback) {
                if (customView != null) {
                    callback.onCustomViewHidden();
                    return;
                }
                customView = view;
                customCallback = callback;
                fullscreenHost.addView(view, new FrameLayout.LayoutParams(
                        FrameLayout.LayoutParams.MATCH_PARENT,
                        FrameLayout.LayoutParams.MATCH_PARENT));
                fullscreenHost.setVisibility(View.VISIBLE);
                enterImmersive(true);
            }

            @Override
            public void onHideCustomView() {
                hideCustomView();
            }
        });
        player.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String host = request.getUrl().getHost();
                return host != null && host.contains("investidor");
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (urlIndex >= urls.size() || !url.startsWith(urls.get(urlIndex))) return;
                if (checked == urlIndex) return;
                int ticket = urlIndex;
                checked = ticket;
                view.postDelayed(() -> {
                    if (player == null || ticket != urlIndex) return;
                    player.evaluateJavascript(
                            "(function(){var t=((document.body&&document.body.innerText)||'').toLowerCase();return t.indexOf('media not found')>=0||t.indexOf('video not found')>=0;})()",
                            result -> {
                                if ("true".equals(result)) nextPlayer();
                            });
                }, 1600);
            }

            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest request, android.webkit.WebResourceResponse errorResponse) {
                if (request.isForMainFrame() && errorResponse.getStatusCode() >= 400) nextPlayer();
            }
        });
        player.setBackgroundColor(0xFF050806);

        findViewById(R.id.back).setOnClickListener(view -> finish());
        findViewById(R.id.play).setOnClickListener(view -> play());
        findViewById(R.id.fullButton).setOnClickListener(view -> setExpanded(!expanded));
        findViewById(R.id.nextButton).setOnClickListener(view -> nextEpisode());
        findViewById(R.id.castButton).setOnClickListener(view -> castToTv());
        findViewById(R.id.subOff).setOnClickListener(view -> chooseSub(""));
        findViewById(R.id.subPt).setOnClickListener(view -> chooseSub("pt"));
        findViewById(R.id.subEn).setOnClickListener(view -> chooseSub("en"));
        findViewById(R.id.subEs).setOnClickListener(view -> chooseSub("es"));
        findViewById(R.id.seasonDown).setOnClickListener(view -> changeSeason(-1));
        findViewById(R.id.seasonUp).setOnClickListener(view -> changeSeason(1));
        findViewById(R.id.episodeDown).setOnClickListener(view -> changeEpisode(-1));
        findViewById(R.id.episodeUp).setOnClickListener(view -> changeEpisode(1));
        boolean series = "tv".equals(title.media);
        findViewById(R.id.episodeRow).setVisibility(series ? View.VISIBLE : View.GONE);
        findViewById(R.id.nextButton).setVisibility(series ? View.VISIBLE : View.GONE);
        paintMeta();
        paintSubs();
    }

    private void chooseSub(String code) {
        subtitle = code;
        paintSubs();
        if (playing) play();
    }

    private void paintSubs() {
        paintSub(R.id.subOff, subtitle.isEmpty());
        paintSub(R.id.subPt, "pt".equals(subtitle));
        paintSub(R.id.subEn, "en".equals(subtitle));
        paintSub(R.id.subEs, "es".equals(subtitle));
    }

    private void paintSub(int id, boolean selected) {
        Button button = findViewById(id);
        if (selected) button.setBackgroundResource(R.drawable.bg_chip);
        else button.setBackgroundColor(android.graphics.Color.TRANSPARENT);
        button.setTextColor(getColor(selected ? R.color.ink : R.color.muted));
    }

    private void nextEpisode() {
        episode = clamp(episode + 1);
        paintMeta();
        Last.save(this, title, season, episode);
        if (playing) play();
    }

    private void changeSeason(int delta) {
        season = clamp(season + delta);
        paintMeta();
        Last.save(this, title, season, episode);
        if (playing) play();
        else hidePlayer();
    }

    private void changeEpisode(int delta) {
        episode = clamp(episode + delta);
        paintMeta();
        Last.save(this, title, season, episode);
        if (playing) play();
        else hidePlayer();
    }

    private void castToTv() {
        try {
            startActivity(new Intent("android.settings.CAST_SETTINGS"));
        } catch (Exception first) {
            try {
                startActivity(new Intent("android.settings.WIFI_DISPLAY_SETTINGS"));
            } catch (Exception ignored) {
            }
        }
    }

    private void setExpanded(boolean on) {
        expanded = on;
        findViewById(R.id.pageChrome).setVisibility(on ? View.GONE : View.VISIBLE);
        findViewById(R.id.tools).setVisibility(on ? View.GONE : View.VISIBLE);
        findViewById(R.id.playerHint).setVisibility(on ? View.GONE : View.VISIBLE);
        findViewById(R.id.subs).setVisibility(on ? View.GONE : View.VISIBLE);
        boolean series = "tv".equals(title.media);
        findViewById(R.id.episodeRow).setVisibility(!on && series ? View.VISIBLE : View.GONE);
        screen.setFill(on);
        ((android.widget.ScrollView) findViewById(R.id.scroller)).setFillViewport(on);
        enterImmersive(on);
        setRequestedOrientation(on
                ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED);
    }

    private void enterImmersive(boolean on) {
        View decor = getWindow().getDecorView();
        if (on) {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            decor.setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                            | View.SYSTEM_UI_FLAG_FULLSCREEN
                            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                            | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        } else if (customView == null) {
            getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            decor.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
        }
    }

    private void hideCustomView() {
        if (customView == null) return;
        fullscreenHost.removeView(customView);
        fullscreenHost.setVisibility(View.GONE);
        customView = null;
        if (customCallback != null) customCallback.onCustomViewHidden();
        customCallback = null;
        if (!expanded) enterImmersive(false);
    }

    @Override
    public void onBackPressed() {
        if (customView != null) {
            hideCustomView();
            return;
        }
        if (expanded) {
            setExpanded(false);
            return;
        }
        super.onBackPressed();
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
        urls.clear();
        urls.addAll(candidates());
        urlIndex = 0;
        checked = -1;
        if (urls.isEmpty()) return;
        playing = true;
        player.setVisibility(View.VISIBLE);
        findViewById(R.id.play).setVisibility(View.GONE);
        player.loadUrl(urls.get(0));
        Last.save(this, title, season, episode);
    }

    private void nextPlayer() {
        int next = urlIndex + 1;
        if (next >= urls.size() || player == null) return;
        urlIndex = next;
        checked = -1;
        player.loadUrl(urls.get(urlIndex));
    }

    private List<String> candidates() {
        String id = URLEncoder.encode(title.id == null ? "" : title.id, StandardCharsets.UTF_8);
        List<String> list = new ArrayList<>();
        if ("tv".equals(title.media)) {
            if (id.matches("\\d+")) list.add("https://vidlink.pro/tv/" + id + "/" + season + "/" + episode + options());
            list.add("https://vidsrc.buzz/embed/tv/" + id + "/" + season + "/" + episode + options());
            if (!id.matches("\\d+")) list.add("https://vidlink.pro/tv/" + id + "/" + season + "/" + episode + options());
        } else {
            list.add("https://vidlink.pro/movie/" + id + options());
            list.add("https://vidsrc.buzz/embed/movie/" + id + options());
        }
        return list;
    }

    private String options() {
        String query = "?player=jw&nextbutton=true&autoplay=true&icons=vid&primaryColor=3DFF8A&iconColor=3DFF8A&title=false";
        if (!subtitle.isEmpty()) query += "&ds_lang=" + subtitle;
        return query;
    }

    private void hidePlayer() {
        player.setVisibility(View.GONE);
        findViewById(R.id.play).setVisibility(View.VISIBLE);
        player.loadUrl("about:blank");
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
