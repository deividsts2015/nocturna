package br.nocturna.app;

import android.content.Intent;
import android.graphics.Color;
import android.graphics.Rect;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.View;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.ProgressBar;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import java.text.NumberFormat;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends AppCompatActivity {
    private final ExecutorService pool = Executors.newSingleThreadExecutor();
    private final Handler main = new Handler(Looper.getMainLooper());
    private final List<Title> items = new ArrayList<>();
    private final Runnable searchTask = this::commitSearch;

    private TitleAdapter adapter;
    private EditText queryField;
    private View brandBar;
    private View searchBar;
    private View resume;
    private TextView heading;
    private TextView count;
    private TextView note;
    private TextView empty;
    private ProgressBar progress;
    private Button more;
    private Button tabMovie;
    private Button tabTv;
    private Button tabAnime;
    private Button tabDorama;

    private String aba = "movie";
    private String query = "";
    private int page = 1;
    private int pages = 1;
    private int generation;
    private boolean ignore;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        brandBar = findViewById(R.id.brandBar);
        searchBar = findViewById(R.id.searchBar);
        resume = findViewById(R.id.resume);
        heading = findViewById(R.id.heading);
        count = findViewById(R.id.count);
        note = findViewById(R.id.note);
        empty = findViewById(R.id.empty);
        progress = findViewById(R.id.progress);
        more = findViewById(R.id.more);
        queryField = findViewById(R.id.query);
        tabMovie = findViewById(R.id.tabMovie);
        tabTv = findViewById(R.id.tabTv);
        tabAnime = findViewById(R.id.tabAnime);
        tabDorama = findViewById(R.id.tabDorama);

        RecyclerView list = findViewById(R.id.list);
        int span = getResources().getConfiguration().screenWidthDp >= 700 ? 4 : 2;
        list.setLayoutManager(new GridLayoutManager(this, span));
        int gap = (int) (6 * getResources().getDisplayMetrics().density);
        list.addItemDecoration(new RecyclerView.ItemDecoration() {
            @Override
            public void getItemOffsets(Rect outRect, View view, RecyclerView parent, RecyclerView.State state) {
                outRect.set(gap, 0, gap, 0);
            }
        });
        adapter = new TitleAdapter(title -> open(title, 1, 1));
        list.setAdapter(adapter);

        findViewById(R.id.searchButton).setOnClickListener(view -> {
            brandBar.setVisibility(View.GONE);
            searchBar.setVisibility(View.VISIBLE);
            queryField.requestFocus();
        });
        findViewById(R.id.closeSearch).setOnClickListener(view -> closeSearch());
        findViewById(R.id.opening).setOnClickListener(view -> open(
                new Title("550", "Filme", "Clube da Luta", "1999", "", "myembed.shop", "8,4", "movie"), 1, 1));
        resume.setOnClickListener(view -> {
            Title title = Last.title(this);
            if (title != null) open(title, Last.number(this, "season"), Last.number(this, "episode"));
        });
        more.setOnClickListener(view -> {
            if (page < pages) {
                page += 1;
                load(false);
            }
        });
        tabMovie.setOnClickListener(view -> select("movie"));
        tabTv.setOnClickListener(view -> select("tv"));
        tabAnime.setOnClickListener(view -> select("anime"));
        tabDorama.setOnClickListener(view -> select("dorama"));
        queryField.setOnEditorActionListener((text, action, event) -> {
            if (action == EditorInfo.IME_ACTION_SEARCH) {
                hideKeyboard();
                return true;
            }
            return false;
        });
        queryField.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            @Override public void onTextChanged(CharSequence s, int start, int before, int count) {}
            @Override public void afterTextChanged(Editable s) {
                if (ignore) return;
                main.removeCallbacks(searchTask);
                main.postDelayed(searchTask, 350);
            }
        });

        paintTabs();
        load(true);
    }

    @Override
    protected void onResume() {
        super.onResume();
        showResume();
    }

    @Override
    public void onBackPressed() {
        if (searchBar.getVisibility() == View.VISIBLE) {
            closeSearch();
            return;
        }
        super.onBackPressed();
    }

    private void select(String next) {
        aba = next;
        ignore = true;
        queryField.setText("");
        ignore = false;
        query = "";
        searchBar.setVisibility(View.GONE);
        brandBar.setVisibility(View.VISIBLE);
        paintTabs();
        load(true);
    }

    private void closeSearch() {
        ignore = true;
        queryField.setText("");
        ignore = false;
        query = "";
        searchBar.setVisibility(View.GONE);
        brandBar.setVisibility(View.VISIBLE);
        hideKeyboard();
        load(true);
    }

    private void commitSearch() {
        query = queryField.getText().toString().trim();
        load(true);
    }

    private void load(boolean reset) {
        if (reset) {
            page = 1;
            items.clear();
            adapter.setItems(items);
        }
        int ticket = ++generation;
        String type = aba;
        String q = query;
        int requested = page;
        progress.setVisibility(items.isEmpty() ? View.VISIBLE : View.GONE);
        empty.setVisibility(View.GONE);
        more.setVisibility(View.GONE);
        boolean searching = q.length() >= 2;
        heading.setText(searching ? "Resultados" : "Em cartaz");
        note.setVisibility(q.length() == 1 ? View.VISIBLE : searching ? View.VISIBLE : View.GONE);
        note.setText(q.length() == 1 ? "Digite mais uma letra para buscar no catálogo." : "Busca por “" + q + "”");
        findViewById(R.id.opening).setVisibility(searching || q.length() == 1 ? View.GONE : View.VISIBLE);
        pool.execute(() -> {
            Catalog result = Catalog.load(type, requested, q.length() >= 2 ? q : "");
            main.post(() -> {
                if (ticket != generation) return;
                progress.setVisibility(View.GONE);
                if (reset) items.clear();
                items.addAll(result.items);
                pages = result.totalPages;
                adapter.setItems(items);
                count.setText(result.error != null ? "—" : NumberFormat.getIntegerInstance(new Locale("pt", "BR")).format(result.total));
                empty.setVisibility(items.isEmpty() ? View.VISIBLE : View.GONE);
                empty.setText(result.error != null ? result.error : "Nada com esse nome.");
                if (page < pages && result.error == null) {
                    more.setVisibility(View.VISIBLE);
                    more.setText("Carregar mais · " + page + " de " + pages);
                }
                showResume();
            });
        });
    }

    private void showResume() {
        boolean searching = query.trim().length() >= 2;
        Title title = searching ? null : Last.title(this);
        if (title == null) {
            resume.setVisibility(View.GONE);
            return;
        }
        resume.setVisibility(View.VISIBLE);
        ((TextView) findViewById(R.id.resumeTitle)).setText(title.title);
        Posters.load((ImageView) findViewById(R.id.resumePoster), title.poster);
    }

    private void open(Title title, int season, int episode) {
        Last.save(this, title, season, episode);
        startActivity(WatchActivity.intent(this, title, season, episode));
    }

    private void paintTabs() {
        paint(tabMovie, "movie".equals(aba));
        paint(tabTv, "tv".equals(aba));
        paint(tabAnime, "anime".equals(aba));
        paint(tabDorama, "dorama".equals(aba));
    }

    private void paint(Button button, boolean selected) {
        if (selected) button.setBackgroundResource(R.drawable.bg_chip);
        else button.setBackgroundColor(Color.TRANSPARENT);
        button.setTextColor(getColor(selected ? R.color.ink : R.color.muted));
    }

    private void hideKeyboard() {
        InputMethodManager manager = (InputMethodManager) getSystemService(INPUT_METHOD_SERVICE);
        if (manager != null) manager.hideSoftInputFromWindow(queryField.getWindowToken(), 0);
    }
}
