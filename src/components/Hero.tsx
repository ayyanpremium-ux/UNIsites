import { useEffect, useState } from 'react';
import { Info, Play } from 'lucide-react';
import type { Title } from '../lib/supabase';
import { sfx } from '../lib/sound';

interface HeroProps {
  titles: Title[];
  onPlay: (title: Title) => void;
  onInfo: (title: Title) => void;
}

export default function Hero({ titles, onPlay, onInfo }: HeroProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (titles.length <= 1) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % titles.length), 9000);
    return () => clearInterval(timer);
  }, [titles.length]);

  if (titles.length === 0) return null;
  const title = titles[index];

  return (
    <section className="relative h-[92vh] min-h-[560px] w-full overflow-hidden" aria-labelledby="featured-title">
      {titles.map((t, i) => (
        <img
          key={t.id}
          src={t.backdrop_url ?? ''}
          alt={i === index ? `${t.name} backdrop` : ''}
          aria-hidden={i !== index}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${
            i === index ? 'opacity-100 animate-backdrop-zoom' : 'opacity-0'
          }`}
        />
      ))}

      <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-52 bg-gradient-to-t from-ink-950 via-ink-950/60 to-transparent" />

      <div className="relative z-10 flex h-full items-center px-4 md:px-10">
        <div key={title.id} className="max-w-2xl">
          <p className="mb-4 flex items-center gap-2 text-sm font-bold tracking-[0.35em] text-zinc-300 animate-fade-up">
            <span className="inline-block h-6 w-1 rounded-full bg-brand" aria-hidden="true" />
            STREAMVAULT ORIGINAL
          </p>
          <h1 id="featured-title" className="font-brand text-6xl leading-none tracking-wide text-white text-shadow-hero sm:text-7xl lg:text-8xl animate-fade-up [animation-delay:120ms]">
            {title.name.toUpperCase()}
          </h1>
          <p className="mt-5 max-w-xl text-lg font-medium italic text-zinc-200 animate-fade-up [animation-delay:240ms]">
            {title.logline}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-zinc-300 animate-fade-up [animation-delay:340ms]">
            <span className="font-semibold text-emerald-400">{title.match_score}% Match</span>
            <span>{title.year}</span>
            <span className="border border-zinc-500 px-1.5 py-px text-xs">{title.maturity}</span>
            <span>{title.runtime}</span>
            <span className="rounded bg-white/10 px-1.5 py-px text-xs font-semibold tracking-wider">HD</span>
            {title.tags.slice(0, 2).map((tag) => (
              <span key={tag} className="text-zinc-400">#{tag}</span>
            ))}
          </div>
          <p className="mt-4 hidden max-w-xl text-base leading-relaxed text-zinc-300 text-shadow-hero sm:block animate-fade-up [animation-delay:420ms]">
            {title.description}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3 animate-fade-up [animation-delay:520ms]">
            <button
              type="button"
              onClick={() => {
                sfx.play();
                onPlay(title);
              }}
              className="group flex items-center gap-2 rounded bg-white px-7 py-3 text-lg font-bold text-black shadow-xl transition-all duration-300 hover:bg-white/85 hover:shadow-white/25 active:scale-95"
            >
              <Play className="h-6 w-6 fill-black transition-transform duration-300 group-hover:scale-125" aria-hidden="true" />
              Play
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onInfo(title);
              }}
              className="flex items-center gap-2 rounded bg-zinc-500/40 px-7 py-3 text-lg font-bold text-white backdrop-blur-sm transition-all duration-300 hover:bg-zinc-500/60 active:scale-95"
            >
              <Info className="h-6 w-6" aria-hidden="true" />
              More Info
            </button>
          </div>
        </div>
      </div>

      <div className="absolute bottom-10 right-4 z-10 flex items-center gap-2 md:right-10" aria-label="Featured title carousel">
        {titles.map((t, i) => (
          <button
            type="button"
            key={t.id}
            onClick={() => setIndex(i)}
            aria-label={`Show ${t.name}`}
            aria-current={i === index ? 'true' : undefined}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              i === index ? 'w-8 bg-brand' : 'w-3 bg-zinc-500/60 hover:bg-zinc-400'
            }`}
          />
        ))}
        <span className="ml-4 border-l-2 border-zinc-200/70 bg-black/30 py-1 pl-2 pr-8 text-sm font-semibold text-white">
          {title.maturity}
        </span>
      </div>
    </section>
  );
}
