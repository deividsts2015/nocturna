import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { isAba, type Aba } from "@/lib/catalog";

export function SiteHeader() {
  const navigate = useNavigate();
  const search = useRouterState({
    select: (state) => state.location.search as { q?: string; aba?: string },
  });
  const q = typeof search.q === "string" ? search.q : "";
  const aba: Aba = typeof search.aba === "string" && isAba(search.aba) ? search.aba : "filmes";
  const [draft, setDraft] = useState(q);
  const editing = useRef(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (!editing.current) setDraft(q);
  }, [q]);

  function commit(next: string, immediate = false) {
    if (timer.current !== null) window.clearTimeout(timer.current);
    const run = () => {
      const value = next.trim();
      if (value === q) return;
      void navigate({ to: "/", search: { q: value, aba }, replace: true, resetScroll: true });
    };
    if (immediate) run();
    else timer.current = window.setTimeout(run, 350);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 pt-3">
        <Link to="/" search={{ q: "", aba: "filmes" }} className="shrink-0 leading-none" aria-label="Nocturna, início">
          <span className="block font-mono text-xl font-medium tracking-tight text-stamp">NOCTURNA</span>
          <span className="mt-0.5 block font-mono text-xs tracking-widest text-muted uppercase">sessões</span>
        </Link>
        <form
          className="min-w-0 flex-1"
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            commit(draft.trim(), true);
          }}
        >
          <label className="relative block">
            <span className="sr-only">Buscar no catálogo</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-stamp"
              aria-hidden="true"
            />
            <input
              value={draft}
              onChange={(event) => {
                const next = event.target.value;
                setDraft(next);
                commit(next);
              }}
              placeholder="filme, série, anime…"
              className="field"
              onFocus={() => {
                editing.current = true;
              }}
              onBlur={(event) => {
                editing.current = false;
                commit(event.currentTarget.value, true);
              }}
              inputMode="search"
              enterKeyHint="search"
            />
          </label>
        </form>
      </div>
      <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 pt-2 pb-2 font-mono text-xs tracking-wide text-muted uppercase">
        <span className="live" aria-hidden="true" />
        <span>link ativo</span>
        <span className="text-stamp">/</span>
        <span>{aba}</span>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto max-w-6xl px-4 pt-8 pb-16 text-sm text-muted">
      <p>
        A grade lê o catálogo da Embed Movies: filmes, séries, animes e doramas, página a página.
        A Nocturna não hospeda o vídeo. A sessão abre no endereço de player que o catálogo informa.
      </p>
      <a
        href="/Nocturna.apk"
        download="Nocturna.apk"
        className="tap mt-4 inline-flex h-11 items-center rounded-full bg-stamp px-4 font-mono text-xs font-medium tracking-wide text-stamp-ink uppercase"
      >
        Baixar o APK
      </a>
    </footer>
  );
}
