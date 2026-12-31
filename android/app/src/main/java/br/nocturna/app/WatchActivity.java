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
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.mediarouter.app.MediaRouteButton;
import androidx.mediarouter.media.MediaControlIntent;
import androidx.mediarouter.media.MediaRouteSelector;

import java.io.ByteArrayInputStream;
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
    private int seasonCap;
    private int[] perSeason;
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
        intent.putExtra("alt", title.alt);
        intent.putExtra("seasons", title.seasons);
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
                source.getStringExtra("alt"),
                source.getStringExtra("badge"),
                source.getStringExtra("title"),
                source.getStringExtra("year"),
                source.getStringExtra("poster"),
                safeHost(source.getStringExtra("host")),
                source.getStringExtra("rating"),
                "tv".equals(source.getStringExtra("media")) ? "tv" : "movie",
                source.getIntExtra("seasons", 0));
        season = clamp(source.getIntExtra("season", 1));
        episode = clamp(source.getIntExtra("episode", 1));
        seasonCap = title.seasons;

        ((TextView) findViewById(R.id.badge)).setText(title.badge == null ? "" : title.badge);
        ((TextView) findViewById(R.id.title)).setText(title.title);
        player = findViewById(R.id.player);
        screen = findViewById(R.id.screen);
        fullscreenHost = findViewById(R.id.fullscreenHost);
        WebSettings settings = player.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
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

            @Override
            public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, android.os.Message resultMsg) {
                return false;
            }
        });
        player.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                String host = request.getUrl().getHost();
                if (blocked(host)) {
                    if (request.isForMainFrame()) nextPlayer();
                    return true;
                }
                return false;
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (blocked(request.getUrl().getHost())) {
                    return new WebResourceResponse("text/plain", "utf-8", new ByteArrayInputStream(new byte[0]));
                }
                return null;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                if (player == null || url == null || !url.startsWith("http")) return;
                if (urlIndex >= urls.size() || checked == urlIndex) return;
                int ticket = urlIndex;
                checked = ticket;
                view.evaluateJavascript(
                        "(function(){var t=((document.body&&document.body.innerText)||'').toLowerCase();"
                                + "var ad=t.indexOf('bónus')>=0||t.indexOf('bonus de boas')>=0||t.indexOf('boas-vindas')>=0||t.indexOf('já tens uma conta')>=0;"
                                + "var missing=t.indexOf('media not found')>=0||t.indexOf('video not found')>=0||t.indexOf('episode is not available')>=0||t.indexOf('couldn\\'t find this content')>=0;"
                                + "return ad?'ad':missing?'missing':'ok';})()",
                        result -> {
                            if (ticket != urlIndex) return;
                            if ("\"ad\"".equals(result) || "\"missing\"".equals(result)) nextPlayer();
                        });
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
        MediaRouteButton cast = findViewById(R.id.castButton);
        cast.setRouteSelector(new MediaRouteSelector.Builder()
                .addControlCategory(MediaControlIntent.CATEGORY_LIVE_VIDEO)
                .addControlCategory(MediaControlIntent.CATEGORY_REMOTE_PLAYBACK)
                .build());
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
        if (series) loadBounds();
    }

    private void loadBounds() {
        String name = title.title;
        String imdb = title.id != null && title.id.startsWith("tt") ? title.id : title.alt;
        new Thread(() -> {
            int[] counts = Episodes.counts(name, imdb);
            runOnUiThread(() -> {
                int previousSeason = season;
                int previousEpisode = episode;
                perSeason = counts;
                int guard = maxSeason();
                if (season > guard) season = guard;
                int episodes = maxEpisode();
                if (episode > episodes) episode = episodes;
                paintMeta();
                if (playing && (season != previousSeason || episode != previousEpisode)) play();
            });
        }).start();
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
        if (episode < maxEpisode()) episode += 1;
        else if (season < maxSeason()) {
            season += 1;
            episode = 1;
        } else return;
        paintMeta();
        Last.save(this, title, season, episode);
        if (playing) play();
    }

    private void changeSeason(int delta) {
        season = Math.min(maxSeason(), Math.max(1, season + delta));
        if (episode > maxEpisode()) episode = maxEpisode();
        paintMeta();
        Last.save(this, title, season, episode);
        if (playing) play();
    }

    private void changeEpisode(int delta) {
        episode = Math.min(maxEpisode(), Math.max(1, episode + delta));
        paintMeta();
        Last.save(this, title, season, episode);
        if (playing) play();
    }

    private int maxSeason() {
        int fromList = perSeason == null ? 0 : perSeason.length - 1;
        if (fromList > 0 && seasonCap > 0) return Math.max(1, Math.min(fromList, seasonCap));
        if (fromList > 0) return fromList;
        if (seasonCap > 0) return seasonCap;
        return 1;
    }

    private int maxEpisode() {
        if (perSeason != null && season > 0 && season < perSeason.length && perSeason[season] > 0) {
            return perSeason[season];
        }
        return perSeason == null ? 1 : 1;
    }

    private void paintMeta() {
        String meta = "tv".equals(title.media)
                ? "Temporada " + season + " de " + maxSeason() + " · Episódio " + episode + " de " + maxEpisode()
                : title.year == null || title.year.isEmpty() ? "" : title.year;
        ((TextView) findViewById(R.id.meta)).setText(meta);
        ((TextView) findViewById(R.id.seasonValue)).setText(String.valueOf(season));
        ((TextView) findViewById(R.id.episodeValue)).setText(String.valueOf(episode));
        enable(R.id.seasonDown, season > 1);
        enable(R.id.seasonUp, season < maxSeason());
        enable(R.id.episodeDown, episode > 1);
        enable(R.id.episodeUp, episode < maxEpisode());
        enable(R.id.nextButton, episode < maxEpisode() || season < maxSeason());
    }

    private void enable(int id, boolean on) {
        View view = findViewById(id);
        view.setEnabled(on);
        view.setAlpha(on ? 1f : 0.35f);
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

    private void play() {
        urls.clear();
        urls.addAll(candidates());
        urlIndex = 0;
        checked = -1;
        if (urls.isEmpty()) return;
        playing = true;
        player.setVisibility(View.VISIBLE);
        findViewById(R.id.playerNote).setVisibility(View.GONE);
        findViewById(R.id.play).setVisibility(View.GONE);
        player.loadUrl(urls.get(0));
        Last.save(this, title, season, episode);
    }

    private void nextPlayer() {
        if (player == null) return;
        int next = urlIndex + 1;
        if (next >= urls.size()) {
            player.loadUrl("about:blank");
            player.setVisibility(View.GONE);
            findViewById(R.id.playerNote).setVisibility(View.VISIBLE);
            findViewById(R.id.play).setVisibility(View.VISIBLE);
            playing = false;
            return;
        }
        urlIndex = next;
        checked = -1;
        player.loadUrl(urls.get(urlIndex));
    }

    private List<String> candidates() {
        List<String> list = new ArrayList<>();
        addPlayer(list, title.id);
        if (title.alt != null && !title.alt.isEmpty() && !title.alt.equals(title.id)) addPlayer(list, title.alt);
        return list;
    }

    private void addPlayer(List<String> list, String raw) {
        String id = URLEncoder.encode(raw == null ? "" : raw, StandardCharsets.UTF_8);
        if (id.isEmpty()) return;
        boolean series = "tv".equals(title.media);
        String lang = subtitle.isEmpty() ? "" : "?ds_lang=" + subtitle;
        String src = series
                ? "https://vidsrc.sh/embed/tv/" + id + "/" + season + "/" + episode + lang
                : "https://vidsrc.sh/embed/movie/" + id + lang;
        String vidlink = series
                ? "https://vidlink.pro/tv/" + id + "/" + season + "/" + episode
                : "https://vidlink.pro/movie/" + id;
        if (subtitle.isEmpty()) {
            list.add(vidlink);
            list.add(src);
        } else {
            list.add(src);
            list.add(vidlink);
        }
    }

    private static boolean blocked(String host) {
        if (host == null) return false;
        String name = host.toLowerCase();
        return name.contains("investidor")
                || name.contains("unfortunatelyejectinflected")
                || name.contains("betano")
                || name.contains("betclic")
                || name.contains("solverde")
                || name.contains("pokerstars")
                || name.contains("betway")
                || name.contains("1xbet")
                || name.contains("casino")
                || name.contains("poker")
                || name.contains("apostas")
                || name.contains("doubleclick")
                || name.contains("googlesyndication")
                || name.contains("popads")
                || name.contains("adsterra")
                || name.contains("exoclick")
                || name.contains("propellerads")
                || name.contains("clickadu");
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
