package br.nocturna.app;

public final class Title {
    public final String id;
    public final String alt;
    public final String badge;
    public final String title;
    public final String year;
    public final String poster;
    public final String host;
    public final String rating;
    public final String media;
    public final int seasons;

    public Title(String id, String badge, String title, String year, String poster, String host, String rating, String media) {
        this(id, "", badge, title, year, poster, host, rating, media, 0);
    }

    public Title(String id, String alt, String badge, String title, String year, String poster, String host, String rating, String media, int seasons) {
        this.id = id;
        this.alt = alt == null ? "" : alt;
        this.badge = badge;
        this.title = title;
        this.year = year;
        this.poster = poster;
        this.host = host;
        this.rating = rating;
        this.media = media;
        this.seasons = seasons;
    }
}
