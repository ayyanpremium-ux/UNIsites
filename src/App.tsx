import { useCallback, useEffect, useMemo, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import type { Episode, Title } from './lib/supabase';
import {
  fetchAllProgress, fetchCatalog, fetchEpisodesCached, fetchMyList, fetchProgress,
  addToMyList, removeFromMyList, prefetchEpisodes,
} from './lib/supabase';
import { sfx, sfxMuted } from './lib/sound';
import Intro from './components/Intro';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ContentRow, { type RowProgress } from './components/ContentRow';
import TitleModal from './components/TitleModal';
import Player from './components/Player';

type View =
  | { mode: 'browse' }
  | { mode: 'player'; title: Title; episode: Episode | null; startAt: number };

const warmedUrls = new Set<string>();

export default function App() {
  const [introDone, setIntroDone] = useState(false);
  const [titles, setTitles] = useState<Title[]>([]);
  const [loadError, setLoadError] = useState(false);
  const [selected, setSelected] = useState<Title | null>(null);
  const [view, setView] = useState<View>({ mode: 'browse' });
  const [myListIds, setMyListIds] = useState<Set<string>>(new Set());
  const [progressList, setProgressList] = useState<RowProgress[]>([]);
  const [selectedProgress, setSelectedProgress] = useState<{
    position: number;
    duration: number;
  } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [soundOff, setSoundOff] = useState(false);

  const loadUserData = useCallback(() => {
    fetchMyList()
      .then((list) => setMyListIds(new Set(list.map((t) => t.id))))
      .catch(() => {});
    fetchAllProgress()
      .then((rows) =>
        setProgressList(
          rows
            .filter((r) => r.duration_seconds > 0 && r.position_seconds > 5)
            .map((r) => ({
              titleId: r.title_id,
              percent: Math.min(100, (r.position_seconds / r.duration_seconds) * 100),
            }))
        )
      )
      .catch(() => {});
  }, []);

  useEffect(() => {
    const unlock = () => sfx.hover();
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, []);

  useEffect(() => {
    fetchCatalog()
      .then(setTitles)
      .catch(() => setLoadError(true));
    loadUserData();
  }, [loadUserData]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const progressMap = useMemo(() => {
    const map: Record<string, RowProgress> = {};
    for (const p of progressList) map[p.titleId] = p;
    return map;
  }, [progressList]);

  const featured = useMemo(
    () => titles.filter((t) => t.featured).slice(0, 5),
    [titles]
  );

  const continueWatching = useMemo(() => {
    const withProgress = titles.filter((t) => progressMap[t.id]);
    withProgress.sort(
      (a, b) => (progressMap[b.id]?.percent ?? 0) - (progressMap[a.id]?.percent ?? 0)
    );
    return withProgress;
  }, [titles, progressMap]);

  const byGenre = useMemo(() => {
    const map = new Map<string, Title[]>();
    for (const t of titles) {
      for (const g of t.genres) {
        const list = map.get(g) ?? [];
        list.push(t);
        map.set(g, list);
      }
    }
    return [...map.entries()]
      .filter(([, list]) => list.length >= 2)
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 4);
  }, [titles]);

  const toggleList = useCallback(
    async (title: Title) => {
      const inList = myListIds.has(title.id);
      try {
        if (inList) {
          await removeFromMyList(title.id);
          setMyListIds((prev) => {
            const next = new Set(prev);
            next.delete(title.id);
            return next;
          });
          setToast(`Removed “${title.name}” from My List`);
        } else {
          await addToMyList(title.id);
          setMyListIds((prev) => new Set(prev).add(title.id));
          setToast(`Added “${title.name}” to My List`);
        }
        sfx.click();
      } catch {
        setToast('Could not update My List — try again');
      }
    },
    [myListIds]
  );

  const startPlayback = useCallback((title: Title, episode?: Episode) => {
    setSelected(null);
    setView({ mode: 'player', title, episode: episode ?? null, startAt: 0 });
  }, []);

  const openDetails = useCallback((title: Title) => {
    sfx.open();
    setSelectedProgress(null);
    setSelected(title);
    fetchProgress(title.id, null)
      .then((prog) => {
        if (prog && prog.duration_seconds > 0) {
          setSelectedProgress({
            position: prog.position_seconds,
            duration: prog.duration_seconds,
          });
        }
      })
      .catch(() => {});
  }, []);

  const handlePlayerBack = useCallback(() => {
    setView({ mode: 'browse' });
    loadUserData();
  }, [loadUserData]);

  const myList = useMemo(
    () => titles.filter((t) => myListIds.has(t.id)),
    [titles, myListIds]
  );

  const newAndPopular = useMemo(
    () => [...titles].sort((a, b) => b.year - a.year).slice(0, 10),
    [titles]
  );

  const top10 = useMemo(
    () => [...titles].sort((a, b) => b.match_score - a.match_score).slice(0, 10),
    [titles]
  );

  const streamingRows = useMemo(
    () => titles.filter((t) => t.video_url || t.trailer_url),
    [titles]
  );

  const sciFi = useMemo(() => titles.filter((t) => t.genres.includes('Sci-Fi')), [titles]);
  const horror = useMemo(() => titles.filter((t) => t.genres.includes('Horror')), [titles]);
  const silentClassics = useMemo(
    () => titles.filter((t) => t.genres.includes('Silent') || t.year < 1930),
    [titles]
  );

  if (loadError) {
    return (
      <div className="grid min-h-screen place-items-center bg-ink-950 px-6 text-center">
        <div>
          <h1 className="font-brand text-5xl text-brand">STREAMVAULT</h1>
          <p className="mt-4 text-zinc-400">
            We're having trouble loading the catalog. Check your connection and refresh.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink-950">
      {!introDone && <Intro onDone={() => setIntroDone(true)} />}

      <button
        onClick={() => {
          sfxMuted.value = !soundOff;
          setSoundOff((v) => !v);
          if (soundOff) sfx.click();
        }}
        aria-label={soundOff ? 'Unmute interface sounds' : 'Mute interface sounds'}
        title={soundOff ? 'Sounds off' : 'Sounds on'}
        className="fixed bottom-5 left-5 z-40 grid h-10 w-10 place-items-center rounded-full border border-zinc-700 bg-ink-900/90 text-zinc-300 shadow-lg backdrop-blur transition-all duration-300 hover:scale-110 hover:text-white"
      >
        {soundOff ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
      </button>

      <Navbar titles={titles} onSelect={setSelected} />

      {titles.length === 0 ? (
        <div className="flex h-screen flex-col items-center justify-center gap-6">
          <div className="h-12 w-12 animate-spin-load rounded-full border-4 border-zinc-700 border-t-brand" />
          <p className="text-sm tracking-widest text-zinc-500">LOADING CATALOG…</p>
        </div>
      ) : (
        <main className="relative z-10 pb-24">
          <Hero
            titles={featured}
            onPlay={(t) => startPlayback(t)}
            onInfo={openDetails}
          />

          <div className="relative z-20 -mt-16 space-y-2 md:-mt-24">
            {continueWatching.length > 0 && (
              <ContentRow
                rowId="row-continue"
                heading="Continue Watching"
                titles={continueWatching}
                progressMap={progressMap}
                inListIds={myListIds}
                onPlay={(t) => startPlayback(t)}
                onInfo={openDetails}
                onToggleList={toggleList}
                size="wide"
              />
            )}

            <ContentRow
              rowId="row-streaming"
              heading="Ready to Stream Now"
              titles={streamingRows}
              inListIds={myListIds}
              onPlay={(t) => startPlayback(t)}
              onInfo={openDetails}
              onToggleList={toggleList}
            />

            <ContentRow
              rowId="row-series"
              heading="Series"
              titles={titles.filter((t) => t.type === 'series')}
              inListIds={myListIds}
              onPlay={(t) => startPlayback(t)}
              onInfo={openDetails}
              onToggleList={toggleList}
              size="wide"
            />

            <ContentRow
              rowId="row-movies"
              heading="Movies"
              titles={titles.filter((t) => t.type === 'movie')}
              inListIds={myListIds}
              onPlay={(t) => startPlayback(t)}
              onInfo={openDetails}
              onToggleList={toggleList}
            />

            <ContentRow
              rowId="row-new"
              heading="New & Popular"
              titles={newAndPopular}
              inListIds={myListIds}
              onPlay={(t) => startPlayback(t)}
              onInfo={openDetails}
              onToggleList={toggleList}
              size="wide"
            />

            <ContentRow
              rowId="row-top10"
              heading="Top 10 Today"
              titles={top10}
              inListIds={myListIds}
              onPlay={(t) => startPlayback(t)}
              onInfo={openDetails}
              onToggleList={toggleList}
              numbered
            />

            {myList.length > 0 && (
              <ContentRow
                rowId="row-my-list"
                heading="My List"
                titles={myList}
                inListIds={myListIds}
                onPlay={(t) => startPlayback(t)}
                onInfo={openDetails}
                onToggleList={toggleList}
              />
            )}

            {sciFi.length > 0 && (
              <ContentRow
                rowId="row-scifi"
                heading="Sci-Fi Worlds"
                titles={sciFi}
                inListIds={myListIds}
                onPlay={(t) => startPlayback(t)}
                onInfo={openDetails}
                onToggleList={toggleList}
              />
            )}

            {horror.length > 0 && (
              <ContentRow
                rowId="row-horror"
                heading="Lights Off, Scream On"
                titles={horror}
                inListIds={myListIds}
                onPlay={(t) => startPlayback(t)}
                onInfo={openDetails}
                onToggleList={toggleList}
              />
            )}

            {silentClassics.length > 0 && (
              <ContentRow
                rowId="row-classics"
                heading="Golden-Age Classics"
                titles={silentClassics}
                inListIds={myListIds}
                onPlay={(t) => startPlayback(t)}
                onInfo={openDetails}
                onToggleList={toggleList}
                size="wide"
              />
            )}

            {byGenre.map(([genre, list]) => (
              <ContentRow
                key={genre}
                rowId={`row-${genre.toLowerCase().replace(/\s+/g, '-')}`}
                heading={`Because you like ${genre}`}
                titles={list}
                inListIds={myListIds}
                onPlay={(t) => startPlayback(t)}
                onInfo={openDetails}
                onToggleList={toggleList}
              />
            ))}
          </div>

          <footer className="mt-16 border-t border-zinc-900 px-4 py-12 text-sm text-zinc-500 md:px-10">
            <p className="font-brand text-2xl tracking-wider text-zinc-600">STREAMVAULT</p>
            <p className="mt-4 max-w-2xl leading-relaxed">
              A demo streaming experience. Films are Creative Commons (Blender Foundation open
              movies); series episodes use public sample video. Artwork photography is licensed
              via Pexels. Not affiliated with Netflix.
            </p>
          </footer>
        </main>
      )}

      {selected && (
        <TitleModal
          title={selected}
          progress={selectedProgress}
          inList={myListIds.has(selected.id)}
          onToggleList={() => toggleList(selected)}
          onPlay={(t, ep) => startPlayback(t, ep)}
          onClose={() => setSelected(null)}
        />
      )}

      {view.mode === 'player' && (
        <PlayerShell
          key={`${view.title.id}-${view.episode?.id ?? 'movie'}-${view.startAt}`}
          title={view.title}
          episode={view.episode}
          startAt={view.startAt}
          onBack={handlePlayerBack}
        />
      )}

      {toast && (
        <div className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-full border border-zinc-700 bg-ink-900/95 px-5 py-2.5 text-sm font-medium text-white shadow-2xl backdrop-blur animate-fade-up">
          {toast}
        </div>
      )}
    </div>
  );
}

function PlayerShell(props: {
  title: Title;
  episode: Episode | null;
  startAt: number;
  onBack: () => void;
}) {
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [episodesLoaded, setEpisodesLoaded] = useState(props.title.type !== 'series');
  const [currentEpisode, setCurrentEpisode] = useState<Episode | null>(props.episode);
  const [startAt, setStartAt] = useState(props.startAt);

  useEffect(() => {
    if (props.title.type !== 'series') return;
    let alive = true;
    fetchEpisodesCached(props.title.id)
      .then((eps) => {
        if (!alive) return;
        setEpisodes(eps);
        setCurrentEpisode((cur) => cur ?? eps[0] ?? null);
      })
      .catch(() => {})
      .finally(() => alive && setEpisodesLoaded(true));
    return () => {
      alive = false;
    };
  }, [props.title]);

  useEffect(() => {
    if (props.title.type === 'series' && !currentEpisode && episodes.length > 0) {
      setCurrentEpisode(episodes[0]);
    }
  }, [props.title.type, currentEpisode, episodes]);

  const waiting =
    props.title.type === 'series' && !currentEpisode;

  const videoUrl =
    currentEpisode?.video_url ?? props.title.video_url ?? props.title.trailer_url ?? undefined;

  // Resolve the resume point without blocking startup; the player starts from 0
  // and jumps once the position arrives (it is ignored if playback already passed it).
  useEffect(() => {
    let alive = true;
    fetchProgress(props.title.id, currentEpisode?.id ?? null)
      .then((prog) => {
        if (!alive || !prog) return;
        if (
          prog.position_seconds > 5 &&
          prog.duration_seconds > 0 &&
          prog.position_seconds < prog.duration_seconds * 0.95
        ) {
          setStartAt(prog.position_seconds);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [props.title.id, currentEpisode?.id]);

  // Warm the connection for the next episode while the current one plays.
  useEffect(() => {
    const idx = episodes.findIndex((e) => e.id === currentEpisode?.id);
    const next = episodes[idx + 1];
    if (next?.video_url && !warmedUrls.has(next.video_url)) {
      warmedUrls.add(next.video_url);
      fetch(next.video_url, { headers: { Range: 'bytes=0-2000000' } }).catch(() => {});
    }
  }, [episodes, currentEpisode?.id]);

  return (
    <Player
      title={props.title}
      episode={currentEpisode}
      episodes={episodes}
      startAt={waiting ? -1 : startAt}
      onBack={props.onBack}
      onEnded={() => {
        const idx = episodes.findIndex((e) => e.id === currentEpisode?.id);
        const next = episodes[idx + 1];
        if (next) {
          setCurrentEpisode(next);
          setStartAt(0);
        }
      }}
      onSelectEpisode={(ep) => {
        setCurrentEpisode(ep);
        setStartAt(0);
      }}
      waiting={waiting}
    />
  );
}
