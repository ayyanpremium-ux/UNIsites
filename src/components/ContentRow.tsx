import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, Plus, ThumbsUp } from 'lucide-react';
import type { Title } from '../lib/supabase';
import { prefetchEpisodes } from '../lib/supabase';
import { useReveal } from '../hooks/useReveal';
import { sfx } from '../lib/sound';

const warmedUp = new Set<string>();

function warmVideo(url?: string | null) {
  if (!url || warmedUp.has(url)) return;
  warmedUp.add(url);
  fetch(url, { headers: { Range: 'bytes=0-2000000' } }).catch(() => {});
}

export interface RowProgress {
  titleId: string;
  percent: number;
  episodeLabel?: string;
}

interface ContentRowProps {
  rowId: string;
  heading: string;
  titles: Title[];
  progressMap?: Record<string, RowProgress>;
  inListIds: Set<string>;
  onPlay: (title: Title) => void;
  onInfo: (title: Title) => void;
  onToggleList: (title: Title) => void;
  numbered?: boolean;
  size?: 'poster' | 'wide';
}

export default function ContentRow({
  rowId,
  heading,
  titles,
  progressMap = {},
  inListIds,
  onPlay,
  onInfo,
  onToggleList,
  numbered = false,
  size = 'poster',
}: ContentRowProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(true);
  const { ref: sectionRef, revealed } = useReveal<HTMLElement>();
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const updateArrows = () => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 8);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  const scrollBy = (dir: 1 | -1) => {
    const el = scrollerRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: 'smooth' });
  };

  if (titles.length === 0) return null;

  return (
    <section
      id={rowId}
      ref={sectionRef}
      className={`relative scroll-mt-24 py-4 transition-all duration-700 ${
        revealed ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
      }`}
      onMouseLeave={() => setHoverIndex(null)}
    >
      <h2 className="mb-3 px-4 text-xl font-bold text-zinc-100 transition-all duration-500 md:px-10 md:text-2xl">
        {heading}
      </h2>

      <div className="group/row relative">
        <button
          onClick={() => scrollBy(-1)}
          className={`absolute left-1 top-1/2 z-20 hidden h-24 w-9 -translate-y-1/2 place-items-center rounded bg-black/60 text-white opacity-0 backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:bg-black/80 group-hover/row:opacity-100 md:grid ${
            canLeft ? '' : 'pointer-events-none !opacity-0'
          }`}
        >
          <ChevronLeft className="h-7 w-7" />
        </button>

        <div
          ref={scrollerRef}
          onScroll={updateArrows}
          className="no-scrollbar flex gap-2.5 overflow-x-auto scroll-smooth px-4 py-6 md:px-10"
        >
          {titles.map((title, i) => {
            const prog = progressMap[title.id];
            const inList = inListIds.has(title.id);
            const hovered = hoverIndex === i;
            return (
              <div
                key={title.id}
                className="relative shrink-0"
                style={{
                  width: size === 'poster' ? 'clamp(150px, 20vw, 220px)' : 'clamp(240px, 32vw, 380px)',
                }}
                onMouseEnter={() => {
                  if (hoverIndex !== i) sfx.hover();
                  setHoverIndex(i);
                  warmVideo(title.video_url ?? title.trailer_url);
                  if (title.type === 'series') prefetchEpisodes(title.id);
                }}
              >
                <div
                  className={`card-3d relative overflow-hidden rounded-md bg-ink-800 ${
                    hovered ? 'z-10 -translate-y-2 scale-[1.06] shadow-2xl shadow-black/70' : ''
                  }`}
                >
                  <button onClick={() => onInfo(title)} className="block w-full text-left">
                    {size === 'poster' && title.poster_url && (
                      <img
                        src={title.poster_url}
                        alt={title.name}
                        loading="lazy"
                        className="aspect-[2/3] w-full object-cover"
                      />
                    )}
                    {size === 'wide' && title.backdrop_url && (
                      <img
                        src={title.backdrop_url}
                        alt={title.name}
                        loading="lazy"
                        className="aspect-video w-full object-cover"
                      />
                    )}
                    {numbered && (
                      <span className="pointer-events-none absolute -left-1 bottom-1 font-brand text-[5.5rem] leading-none text-zinc-100 [text-shadow:_2px_2px_0_#000,_-1px_-1px_0_#000]">
                        {i + 1}
                      </span>
                    )}
                    {prog && (
                      <div className="absolute inset-x-2 bottom-2">
                        <div className="h-1 overflow-hidden rounded-full bg-white/25">
                          <div
                            className="h-full rounded-full bg-brand"
                            style={{ width: `${prog.percent}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </button>

                  <div
                    className={`absolute inset-x-0 bottom-0 z-10 rounded-b-md bg-gradient-to-t from-ink-950 via-ink-950/95 to-ink-950/70 px-2.5 pb-2.5 pt-6 transition-all duration-300 ${
                      hovered ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => {
                          sfx.play();
                          onPlay(title);
                        }}
                        aria-label={`Play ${title.name}`}
                        className="grid h-8 w-8 place-items-center rounded-full bg-white text-black transition-transform duration-300 hover:scale-110 active:scale-95"
                      >
                        <Play className="h-4 w-4 fill-black" />
                      </button>
                      <button
                        onClick={() => {
                          sfx.click();
                          onToggleList(title);
                        }}
                        aria-label={inList ? 'Remove from My List' : 'Add to My List'}
                        className="grid h-8 w-8 place-items-center rounded-full border border-zinc-400 text-white transition-transform duration-300 hover:scale-110 hover:border-white active:scale-95"
                      >
                        {inList ? <span className="text-sm">✓</span> : <Plus className="h-4 w-4" />}
                      </button>
                      <button
                        aria-label="Rate"
                        className="hidden h-8 w-8 place-items-center rounded-full border border-zinc-400 text-white transition-transform duration-300 hover:scale-110 hover:border-white sm:grid"
                      >
                        <ThumbsUp className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onInfo(title)}
                        aria-label="More info"
                        className="ml-auto grid h-8 w-8 place-items-center rounded-full border border-zinc-400 text-white transition-transform duration-300 hover:scale-110 hover:border-white"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center gap-2 text-[11px]">
                      <span className="font-bold text-emerald-400">{title.match_score}% Match</span>
                      <span className="border border-zinc-500 px-1 text-zinc-300">{title.maturity}</span>
                      <span className="text-zinc-400">{title.year}</span>
                    </div>
                    <p className="mt-1 truncate text-[11px] leading-snug text-zinc-300">
                      {title.genres.join(' • ')}
                    </p>
                  </div>
                </div>

                {size === 'wide' && (
                  <p className="mt-2 truncate px-0.5 text-sm font-semibold text-zinc-200">
                    {title.name}
                    {prog?.episodeLabel && (
                      <span className="ml-2 text-xs font-normal text-zinc-500">
                        {prog.episodeLabel}
                      </span>
                    )}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <button
          onClick={() => scrollBy(1)}
          className={`absolute right-1 top-1/2 z-20 hidden h-24 w-9 -translate-y-1/2 place-items-center rounded bg-black/60 text-white opacity-0 backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:bg-black/80 group-hover/row:opacity-100 md:grid ${
            canRight ? '' : 'pointer-events-none !opacity-0'
          }`}
        >
          <ChevronRight className="h-7 w-7" />
        </button>
      </div>
    </section>
  );
}


