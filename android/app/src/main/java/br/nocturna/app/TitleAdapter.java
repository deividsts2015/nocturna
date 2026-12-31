package br.nocturna.app;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import java.util.ArrayList;
import java.util.List;

public final class TitleAdapter extends RecyclerView.Adapter<TitleAdapter.Holder> {
    public interface Pick {
        void onPick(Title title);
    }

    private final List<Title> items = new ArrayList<>();
    private final Pick pick;

    public TitleAdapter(Pick pick) {
        this.pick = pick;
    }

    public void setItems(List<Title> next) {
        items.clear();
        items.addAll(next);
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public Holder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_title, parent, false);
        return new Holder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull Holder holder, int position) {
        Title title = items.get(position);
        holder.title.setText(title.title);
        holder.badge.setText(title.badge.toUpperCase(java.util.Locale.ROOT));
        String meta = title.year.isEmpty() ? "—" : title.year;
        if (!title.rating.isEmpty()) meta = meta + " · " + title.rating;
        holder.meta.setText(meta);
        Posters.load(holder.poster, title.poster);
        holder.itemView.setOnClickListener(view -> pick.onPick(title));
    }

    @Override
    public int getItemCount() {
        return items.size();
    }

    static final class Holder extends RecyclerView.ViewHolder {
        final PosterView poster;
        final TextView badge;
        final TextView title;
        final TextView meta;

        Holder(View view) {
            super(view);
            poster = view.findViewById(R.id.poster);
            badge = view.findViewById(R.id.badge);
            title = view.findViewById(R.id.title);
            meta = view.findViewById(R.id.meta);
        }
    }
}
