import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, Maximize, Minimize, Pause, Play, RotateCcw, Settings,
  SkipForward, Volume1, Volume2, VolumeX,
} from 'lucide-react';
import type { Episode, Title } from '../lib/supabase';
import { saveProgress } from '../lib/supabase';

interface PlayerProps {
  title: Title;
  episode: Episode | null;
  startAt: number;
  waiting?: boolean;
  onBack: () => void;
  onEnded: () => void;
  onSelectEpisode: (ep: Episode) => void;
  episodes: Episode[];
}

function fmt(seconds: number): string {
  if (!isFinite(seconds) || seconds < 0) seconds = 0;
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function Player({
  title, episode, startAt, waiting = false, onBack, onEnded, onSelectEpisode, episodes,
}: PlayerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimerRef = useRef<number | null>(null);
  const seekedRef = useRef(false);

  const [playing, setPlaying] = useState(true);
  const [current, setCurrent] = useState(startAt);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [buffering, setBuffering] = useState(true);
  const [showControls, setShowControls] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [hoverPct, setHoverPct] = useState<number | null>(null);
  const [episodesOpen, setEpisodesOpen] = useState(false);

  useEffect(() => {
    seekedRef.current = false;
    setPlaying(true);
    setBuffering(true);
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [title.id, episode?.id]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || seekedRef.current || startAt <= 0) return;
    if (v.duration && isFinite(v.duration)) {
      if (startAt < v.duration - 5 && v.currentTime < startAt - 1) v.currentTime = startAt;
      seekedRef.current = true;
    }
  }, [startAt, duration]);

  const persist = useCallback(() => {
    const v = videoRef.current;
    if (!v || !v.duration || !isFinite(v.duration)) return;
    saveProgress(title.id, episode?.id ?? null, v.currentTime, v.duration).catch(() => {});
  }, [title.id, episode?.id]);

  useEffect(() => {
    const interval = window.setInterval(persist, 10000);
    return () => {
      window.clearInterval(interval);
      persist();
    };
  }, [persist]);

  const flashControls = useCallback(() => {
    setShowControls(true);
    if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    hideTimerRef.current = window.setTimeout(() => {
      setShowControls(false);
      setEpisodesOpen(false);
    }, 3500);
  }, []);

  useEffect(() => {
    flashControls();
    return () => {
      if (hideTimerRef.current) window.clearTimeout(hideTimerRef.current);
    };
  }, [flashControls]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
    } else {
      v.pause();
      flashControls();
    }
  }, [flashControls]);

  const skip = (seconds: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min((v.duration || 0) - 2, v.currentTime + seconds));
    flashControls();
  };

  const seekToPct = (pct: number) => {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    v.currentTime = (pct / 100) * v.duration;
  };

  const changeVolume = (delta: number) => {
    const v = videoRef.current;
    if (!v) return;
    const next = Math.max(0, Math.min(1, Number(v.volume) + delta));
    v.volume = next;
    v.muted = next === 0;
    setVolume(next);
    setMuted(next === 0);
    flashControls();
  };

  const toggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // fullscreen may be unavailable
    }
  };

  useEffect(() => {
    const onFs = () => setFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      switch (e.key) {
        case ' ':
        case 'k':
          e.preventDefault();
          togglePlay();
          break;
        case 'ArrowRight': skip(10); break;
        case 'ArrowLeft': skip(-10); break;
        case 'ArrowUp': e.preventDefault(); changeVolume(0.1); break;
        case 'ArrowDown': e.preventDefault(); changeVolume(-0.1); break;
        case 'f': toggleFullscreen(); break;
        case 'm': {
          const v = videoRef.current;
          if (v) { v.muted = !v.muted; setMuted(v.muted); }
          break;
        }
        case 'Escape':
          if (!document.fullscreenElement) onBack();
          break;
      }
      flashControls();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const bufferedPct =
    videoRef.current && videoRef.current.buffered.length
      ? (videoRef.current.buffered.end(videoRef.current.buffered.length - 1) / (duration || 1)) * 100
      : 0;

  const pct = duration ? (current / duration) * 100 : 0;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[60] bg-black"
      onMouseMove={flashControls}
      onClick={togglePlay}
    >
      <video
        ref={videoRef}
        src={waiting ? undefined : (episode?.video_url ?? title.video_url ?? title.trailer_url ?? undefined)}
        autoPlay={!waiting}
        playsInline
        className="h-full w-full object-contain"
        onClick={(e) => e.stopPropagation()}
        onLoadedMetadata={(e) => {
          setDuration(e.currentTarget.duration);
          setBuffering(false);
        }}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onWaiting={() => setBuffering(true)}
        onPlaying={() => { setBuffering(false); setPlaying(true); }}
        onPause={() => setPlaying(false)}
        onPlay={() => setPlaying(true)}
        onEnded={() => { persist(); onEnded(); }}
        onVolumeChange={(e) => {
          setVolume(e.currentTarget.volume);
          setMuted(e.currentTarget.muted);
        }}
      />

      {buffering && (
        <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
          <div className="h-14 w-14 animate-spin-load rounded-full border-4 border-zinc-600 border-t-brand" />
        </div>
      )}

      {waiting && (
        <div className="absolute inset-0 z-30 grid place-items-center bg-black">
          <div className="flex flex-col items-center gap-5">
            <div className="h-14 w-14 animate-spin-load rounded-full border-4 border-zinc-600 border-t-brand" />
            <p className="text-sm tracking-[0.3em] text-zinc-500">LOADING EPISODE…</p>
          </div>
        </div>
      )}

      {!playing && !buffering && (
        <div className="pointer-events-none absolute inset-0 z-10 grid place-items-center">
          <div className="grid h-20 w-20 place-items-center rounded-full bg-black/50 backdrop-blur animate-fade-in">
            <Play className="h-10 w-10 fill-white text-white" />
          </div>
        </div>
      )}

      <div
        className={`absolute inset-0 z-20 transition-opacity duration-500 ${
          showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/80 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />

        <button
          onClick={onBack}
          className="absolute left-4 top-5 flex items-center gap-2 text-lg font-semibold text-white transition-transform duration-300 hover:scale-105 md:left-8"
        >
          <ArrowLeft className="h-7 w-7" />
          <span className="hidden sm:inline">Back to browse</span>
        </button>

        <div className="absolute right-4 top-5 flex items-center gap-3 md:right-8">
          {title.type === 'series' && episodes.length > 0 && (
            <div className="relative">
              <button
                onClick={() => setEpisodesOpen((v) => !v)}
                className="flex items-center gap-2 rounded bg-white/10 px-3 py-1.5 text-sm font-semibold backdrop-blur transition-colors hover:bg-white/20"
              >
                <SkipForward className="h-4 w-4" />
                Episodes
              </button>
              <div
                className={`absolute right-0 top-full mt-2 max-h-[60vh] w-80 overflow-y-auto rounded-lg border border-zinc-700 bg-ink-950/95 p-2 shadow-2xl backdrop-blur-xl transition-all duration-300 ${
                  episodesOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0'
                }`}
              >
                {episodes.map((ep) => (
                  <button
                    key={ep.id}
                    onClick={() => {
                      setEpisodesOpen(false);
                      onSelectEpisode(ep);
                    }}
                    className={`flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors ${
                      ep.id === episode?.id ? 'bg-brand/20' : 'hover:bg-white/5'
                    }`}
                  >
                    <span className="w-5 text-center text-zinc-400">{ep.episode_number}</span>
                    {ep.still_url && (
                      <img src={ep.still_url} alt="" className="h-10 w-16 rounded object-cover" loading="lazy" />
                    )}
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-white">{ep.name}</span>
                      <span className="text-xs text-zinc-500">{ep.runtime}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="absolute inset-x-0 bottom-0 px-4 pb-5 md:px-8">
          <div
            className="group relative -mx-1 cursor-pointer px-1 py-2"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              seekToPct(((e.clientX - rect.left) / rect.width) * 100);
            }}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setHoverPct(((e.clientX - rect.left) / rect.width) * 100);
            }}
            onMouseLeave={() => setHoverPct(null)}
          >
            <div className="relative h-1 w-full rounded-full bg-white/20 transition-all duration-300 group-hover:h-1.5">
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-white/30"
                style={{ width: `${bufferedPct}%` }}
              />
              {hoverPct !== null && (
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-white/40"
                  style={{ width: `${hoverPct}%` }}
                />
              )}
              <div
                className="absolute inset-y-0 left-0 rounded-full bg-brand"
                style={{ width: `${pct}%` }}
              />
              <div
                className={`absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-brand shadow transition-transform duration-200 ${
                  hoverPct !== null ? 'scale-125' : 'scale-100'
                }`}
                style={{ left: `calc(${pct}% - 7px)` }}
              />
            </div>
          </div>

          <div className="mt-1 flex items-center gap-3 text-white md:gap-5">
            <button onClick={togglePlay} className="transition-transform duration-200 hover:scale-110 active:scale-90">
              {playing ? <Pause className="h-8 w-8 fill-white" /> : <Play className="h-8 w-8 fill-white" />}
            </button>
            <button onClick={() => skip(-10)} className="transition-transform duration-200 hover:scale-110 active:scale-90" title="Back 10s">
              <RotateCcw className="h-6 w-6" />
            </button>
            <button onClick={() => skip(10)} className="transition-transform duration-200 hover:scale-110 active:scale-90" title="Forward 10s">
              <SkipForward className="h-6 w-6 -scale-x-100" />
            </button>

            <div className="group/vol flex items-center gap-2">
              <button
                onClick={() => {
                  const v = videoRef.current;
                  if (!v) return;
                  v.muted = !v.muted;
                  setMuted(v.muted);
                }}
                className="transition-transform duration-200 hover:scale-110"
              >
                {muted || volume === 0 ? <VolumeX className="h-6 w-6" /> : volume < 0.5 ? <Volume1 className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={muted ? 0 : volume}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  const v = videoRef.current;
                  if (!v) return;
                  v.volume = val;
                  v.muted = val === 0;
                  setVolume(val);
                  setMuted(val === 0);
                }}
                className="h-1 w-0 cursor-pointer accent-brand opacity-0 transition-all duration-300 group-hover/vol:w-24 group-hover/vol:opacity-100"
              />
            </div>

            <span className="text-sm font-medium tabular-nums text-zinc-200">
              {fmt(current)} <span className="text-zinc-500">/ {fmt(duration)}</span>
            </span>

            <span className="mx-auto hidden max-w-[40%] truncate text-sm font-semibold text-zinc-200 sm:block">
              {title.name}
              {episode ? ` — S1:E${episode.episode_number} ${episode.name}` : ''}
            </span>

            <button className="ml-auto hidden transition-transform duration-200 hover:scale-110 sm:block md:hidden" title="Settings">
              <Settings className="h-6 w-6" />
            </button>
            <button
              onClick={toggleFullscreen}
              className="ml-auto transition-transform duration-200 hover:scale-110 sm:ml-0"
              title="Fullscreen (f)"
            >
              {fullscreen ? <Minimize className="h-6 w-6" /> : <Maximize className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
