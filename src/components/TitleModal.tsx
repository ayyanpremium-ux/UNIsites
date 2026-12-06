import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Play, Plus, ThumbsUp, Volume2, VolumeX, X } from 'lucide-react';
import type { Episode, Title } from '../lib/supabase';
import { fetchEpisodes } from '../lib/supabase';
import { sfx } from '../lib/sound';

interface TitleModalProps {
  title: Title;
  progress?: { position: number; duration: number } | null;
  inList: boolean;
  onToggleList: () => void;
  onPlay: (title: Title, episode?: Episode) => void;
  onClose: () => void;
}

export default function TitleModal({
  title,
  progress,
  inList,
  onToggleList,
  onPlay,
  onClose,
}: TitleModalProps) {
  const [muted, setMuted] = useState(true);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loadingEpisodes, setLoadingEpisodes] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const isSeries = title.type === 'series';
  const [activeEpisode, setActiveEpisode] = useState<Episode | null>(null);

  useEffect(() => {
    sfx.open();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  useEffect(() => {
    if (!isSeries) return;
    setLoadingEpisodes(true);
    fetchEpisodes(title.id)
      .then(setEpisodes)
      .catch(() => setEpisodes([]))
      .finally(() => setLoadingEpisodes(false));
  }, [isSeries, title.id]);

  useEffect(() => {
    const v = videoRef.current;
    if (v) v.play().catch(() => {});
  }, [title.id]);

  const previewSource = isSeries ? title.trailer_url : (title.video_url ?? title.trailer_url);
  const resumePercent =
    progress && progress.duration > 0
      ? Math.min(100, (progress.position / progress.duration) * 100)
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-black/70 px-4 py-10 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative mx-auto w-full max-w-3xl overflow-hidden rounded-xl bg-ink-900 shadow-2xl shadow-black/70 animate-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-video w-full overflow-hidden bg-black">
          {previewSource ? (
            <video
              ref={videoRef}
              src={previewSource}
              poster={title.backdrop_url ?? undefined}
              muted={muted}
              loop
              playsInline
              className="h-full w-full object-cover"
            />
          ) : (
            title.backdrop_url && (
              <img
                src={title.backdrop_url}
                alt=""
                className="h-full w-full object-cover"
              />
            )
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-transparent to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink-900 to-transparent" />

          <button
            onClick={() => {
              sfx.close();
              onClose();
            }}
            className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-ink-950/80 text-white transition-transform duration-300 hover:scale-110"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            onClick={() => setMuted((m) => !m)}
            className="absolute right-4 top-16 grid h-9 w-9 place-items-center rounded-full border border-zinc-400/60 bg-black/40 text-white transition-transform duration-300 hover:scale-110"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-4">
            <h2 className="font-brand text-4xl leading-none tracking-wide text-white text-shadow-hero sm:text-5xl">
              {title.name.toUpperCase()}
            </h2>
            <button
              onClick={() => {
                sfx.play();
                onPlay(title, activeEpisode ?? undefined);
              }}
              className="group flex shrink-0 items-center gap-2 rounded bg-white px-6 py-2.5 font-bold text-black transition-all duration-300 hover:bg-white/85 active:scale-95"
            >
              <Play className="h-5 w-5 fill-black transition-transform duration-300 group-hover:scale-110" />
              {resumePercent > 0 && resumePercent < 95 ? 'Resume' : 'Play'}
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="font-bold text-emerald-400">{title.match_score}% Match</span>
            <span className="text-zinc-400">{title.year}</span>
            <span className="border border-zinc-600 px-1.5 py-px text-xs text-zinc-300">
              {title.maturity}
            </span>
            <span className="text-zinc-400">{title.runtime}</span>
            <span className="rounded bg-zinc-800 px-1.5 py-px text-xs font-semibold tracking-wider text-zinc-300">
              HD
            </span>
          </div>

          {resumePercent > 0 && resumePercent < 95 && (
            <div className="mt-4">
              <div className="h-1 w-full overflow-hidden rounded-full bg-zinc-700">
                <div
                  className="h-full rounded-full bg-brand progress-bar-grow"
                  style={{ width: `${resumePercent}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-zinc-500">
                Resume from {Math.floor(progress!.position / 60)}m —{' '}
                {Math.max(0, Math.round((progress!.duration - progress!.position) / 60))}m left
              </p>
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              onClick={onToggleList}
              className={`flex items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-semibold transition-all duration-300 hover:scale-105 active:scale-95 ${
                inList
                  ? 'border-white bg-white text-black'
                  : 'border-zinc-500 bg-ink-950/60 text-white hover:border-white'
              }`}
            >
              {inList ? (
                <>✓ In My List</>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> My List
                </>
              )}
            </button>
            <button className="flex items-center gap-2 rounded-full border-2 border-zinc-500 bg-ink-950/60 px-4 py-2 text-sm font-semibold transition-all duration-300 hover:scale-105 hover:border-white active:scale-95">
              <ThumbsUp className="h-4 w-4" /> Rate
            </button>
          </div>

          <div className="mt-6 grid gap-6 sm:grid-cols-[1fr_220px]">
            <div>
              <p className="leading-relaxed text-zinc-200">{title.description}</p>
            </div>
            <div className="space-y-3 text-sm">
              <p>
                <span className="text-zinc-500">Cast: </span>
                <span className="text-zinc-300">{title.cast_list.join(', ')}</span>
              </p>
              <p>
                <span className="text-zinc-500">Genres: </span>
                <span className="text-zinc-300">{title.genres.join(', ')}</span>
              </p>
              <p>
                <span className="text-zinc-500">This {title.type === 'series' ? 'show' : 'film'} is: </span>
                <span className="text-zinc-300">{title.tags.join(', ')}</span>
              </p>
            </div>
          </div>

          {isSeries && (
            <div className="mt-8">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">Episodes</h3>
                <span className="rounded border border-zinc-600 px-3 py-1 text-sm text-zinc-300">
                  Season 1
                </span>
              </div>
              {loadingEpisodes ? (
                <div className="mt-4 space-y-2">
                  {[0, 1, 2].map((i) => (
                    <div key={i} className="skeleton h-20 rounded-lg" />
                  ))}
                </div>
              ) : episodes.length === 0 ? (
                <p className="mt-4 text-sm text-zinc-500">Episodes coming soon.</p>
              ) : (
                <ul className="mt-4 divide-y divide-zinc-800">
                  {episodes.map((ep) => (
                    <li key={ep.id}>
                      <button
                        onClick={() => {
                          sfx.play();
                          setActiveEpisode(ep);
                          onPlay(title, ep);
                        }}
                        className="group flex w-full items-center gap-4 py-3 text-left transition-colors hover:bg-white/5"
                      >
                        <span className="w-6 text-center text-xl text-zinc-400">{ep.episode_number}</span>
                        <span className="relative h-14 w-24 shrink-0 overflow-hidden rounded">
                          {ep.still_url && (
                            <img
                              src={ep.still_url}
                              alt=""
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                              loading="lazy"
                            />
                          )}
                          <span className="absolute inset-0 grid place-items-center bg-black/30 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                            <Play className="h-6 w-6 fill-white text-white" />
                          </span>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline justify-between gap-2">
                            <span className="truncate font-semibold text-white">{ep.name}</span>
                            <span className="shrink-0 text-xs text-zinc-500">{ep.runtime}</span>
                          </span>
                          <span className="mt-0.5 line-clamp-2 block text-xs text-zinc-400">
                            {ep.description}
                          </span>
                        </span>
                        <ChevronDown className="h-4 w-4 shrink-0 text-zinc-600 opacity-0 transition-all duration-300 group-hover:translate-y-0.5 group-hover:opacity-100" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="mt-8 border-t border-zinc-800 pt-5 text-sm">
            <p className="font-semibold text-zinc-300">
              About <span className="font-bold text-white">{title.name}</span>
            </p>
            <p className="mt-2 text-zinc-400">
              <span className="text-zinc-500">Creator: </span>
              {title.creator ?? 'Unknown'}
            </p>
            <p className="mt-1 text-zinc-400">
              <span className="text-zinc-500">Maturity rating: </span>
              {title.maturity} — recommended for ages 16 and up
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}


