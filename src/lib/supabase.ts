import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false },
});

export interface Title {
  id: string;
  slug: string;
  name: string;
  year: number;
  maturity: string;
  runtime: string | null;
  type: 'movie' | 'series';
  genres: string[];
  tags: string[];
  description: string;
  logline: string;
  cast_list: string[];
  creator: string | null;
  poster_url: string | null;
  backdrop_url: string | null;
  video_url: string | null;
  trailer_url: string | null;
  match_score: number;
  featured: boolean;
  sort_order: number;
}

export interface Episode {
  id: string;
  title_id: string;
  season: number;
  episode_number: number;
  name: string;
  description: string;
  runtime: string | null;
  video_url: string | null;
  still_url: string | null;
}

export interface WatchProgress {
  id: string;
  title_id: string;
  episode_id: string | null;
  position_seconds: number;
  duration_seconds: number;
  updated_at: string;
}

const VISITOR_KEY = 'streamvault_visitor_id';

export function getVisitorId(): string {
  let id = localStorage.getItem(VISITOR_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(VISITOR_KEY, id);
  }
  return id;
}

export async function fetchCatalog(): Promise<Title[]> {
  const { data, error } = await supabase
    .from('titles')
    .select('*')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Title[];
}

export async function fetchEpisodes(titleId: string): Promise<Episode[]> {
  const { data, error } = await supabase
    .from('episodes')
    .select('*')
    .eq('title_id', titleId)
    .order('season')
    .order('episode_number');
  if (error) throw error;
  return (data ?? []) as Episode[];
}

const episodeCache = new Map<string, Episode[]>();

export async function fetchEpisodesCached(titleId: string): Promise<Episode[]> {
  const hit = episodeCache.get(titleId);
  if (hit) return hit;
  const eps = await fetchEpisodes(titleId);
  episodeCache.set(titleId, eps);
  return eps;
}

export function prefetchEpisodes(titleId: string): void {
  if (!episodeCache.has(titleId)) {
    fetchEpisodes(titleId)
      .then((eps) => episodeCache.set(titleId, eps))
      .catch(() => {});
  }
}

export async function fetchMyList(): Promise<Title[]> {
  const { data, error } = await supabase
    .from('my_list')
    .select('titles(*)')
    .eq('visitor_id', getVisitorId())
    .order('created_at', { ascending: false });
  if (error) throw error;
  return ((data ?? []) as unknown as { titles: Title }[]).map((row) => row.titles);
}

export async function isInMyList(titleId: string): Promise<boolean> {
  const { data } = await supabase
    .from('my_list')
    .select('id')
    .eq('visitor_id', getVisitorId())
    .eq('title_id', titleId)
    .maybeSingle();
  return !!data;
}

export async function addToMyList(titleId: string): Promise<void> {
  const { error } = await supabase
    .from('my_list')
    .insert({ visitor_id: getVisitorId(), title_id: titleId });
  if (error && error.code !== '23505') throw error;
}

export async function removeFromMyList(titleId: string): Promise<void> {
  const { error } = await supabase
    .from('my_list')
    .delete()
    .eq('visitor_id', getVisitorId())
    .eq('title_id', titleId);
  if (error) throw error;
}

export async function fetchAllProgress(): Promise<WatchProgress[]> {
  const { data, error } = await supabase
    .from('watch_progress')
    .select('*')
    .eq('visitor_id', getVisitorId())
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as WatchProgress[];
}

export async function fetchProgress(
  titleId: string,
  episodeId: string | null
): Promise<WatchProgress | null> {
  let query = supabase
    .from('watch_progress')
    .select('*')
    .eq('visitor_id', getVisitorId())
    .eq('title_id', titleId);
  query = episodeId ? query.eq('episode_id', episodeId) : query.is('episode_id', null);
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  return data as WatchProgress | null;
}

export async function saveProgress(
  titleId: string,
  episodeId: string | null,
  positionSeconds: number,
  durationSeconds: number
): Promise<void> {
  const { error } = await supabase.from('watch_progress').upsert(
    {
      visitor_id: getVisitorId(),
      title_id: titleId,
      episode_id: episodeId,
      position_seconds: positionSeconds,
      duration_seconds: durationSeconds,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'visitor_id,title_id,episode_id' }
  );
  if (error) throw error;
}
