import { Play } from "lucide-react";
import { useEffect, useState } from "react";
import { embedSrc } from "@/lib/movies";

export function Player({
  id,
  title,
  still,
  src,
}: {
  id: string;
  title: string;
  still?: string;
  src?: string;
}) {
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setOpen(false);
    setReady(false);
  }, [id]);

  if (!open) {
    return (
      <button type="button" className="screen screen-start w-full" onClick={() => setOpen(true)}>
        {still && <img src={still} alt="" className="absolute inset-0 h-full w-full object-cover" />}
        <span className="screen-shade" aria-hidden="true" />
        <span className="play-pill tap relative z-10 inline-flex h-12 items-center gap-2 rounded-full bg-stamp px-5 font-medium text-stamp-ink">
          <Play className="size-5" aria-hidden="true" />
          Assistir sessão
        </span>
      </button>
    );
  }

  return (
    <div className="screen">
      {!ready && (
        <div className="absolute inset-0 z-10 grid place-items-center bg-screen text-sm text-muted">
          Abrindo a sessão…
        </div>
      )}
      <iframe
        key={id}
        src={src ?? embedSrc(id)}
        title={`Sessão de ${title}`}
        allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
        allowFullScreen
        onLoad={() => setReady(true)}
      />
    </div>
  );
}
