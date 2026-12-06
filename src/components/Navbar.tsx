import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, Menu, Play, Search, X } from 'lucide-react';
import type { Title } from '../lib/supabase';
import { sfx } from '../lib/sound';

interface NavbarProps {
  titles: Title[];
  onSelect: (title: Title) => void;
}

const NAV_LINKS = [
  { label: 'Home', target: 'top' },
  { label: 'Series', target: 'row-series' },
  { label: 'Movies', target: 'row-movies' },
  { label: 'New & Popular', target: 'row-new' },
  { label: 'My List', target: 'row-my-list' },
];

export default function Navbar({ titles, onSelect }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  const results = query.trim()
    ? titles
        .filter((t) =>
          [t.name, ...t.genres, ...t.tags].some((v) =>
            v.toLowerCase().includes(query.trim().toLowerCase())
          )
        )
        .slice(0, 6)
    : [];

  const goTo = (target: string) => {
    setMenuOpen(false);
    if (target === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled
          ? 'bg-ink-950/92 shadow-lg shadow-black/40 backdrop-blur-md'
          : 'bg-gradient-to-b from-black/80 via-black/40 to-transparent'
      }`}
    >
      <nav className="flex items-center justify-between px-4 py-3 md:px-10">
        <div className="flex items-center gap-6">
          <button
            onClick={() => goTo('top')}
            className="flex items-center gap-2 transition-transform duration-300 hover:scale-[1.03] active:scale-95"
          >
            <span className="grid h-8 w-8 place-items-center rounded-md bg-brand shadow-[0_0_24px_rgba(229,9,20,0.55)]">
              <Play className="h-4 w-4 fill-white text-white" />
            </span>
            <span className="font-brand text-2xl tracking-wider text-brand md:text-3xl">
              STREAMVAULT
            </span>
          </button>

          <ul className="hidden items-center gap-5 text-sm text-zinc-300 lg:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.label}>
                <button
                  onClick={() => goTo(link.target)}
                  className="relative transition-colors duration-300 hover:text-white after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-0 after:rounded-full after:bg-brand after:transition-all after:duration-300 hover:after:w-full"
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <div className="flex items-center">
            {searchOpen ? (
              <div className="flex items-center gap-2 border border-zinc-500 bg-black/80 px-3 py-1.5 animate-fade-in">
                <Search className="h-4 w-4 text-zinc-400" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Titles, genres, moods"
                  className="w-40 bg-transparent text-sm text-white outline-none placeholder:text-zinc-500 md:w-56"
                />
                <button
                  onClick={() => {
                    setSearchOpen(false);
                    setQuery('');
                  }}
                  className="text-zinc-400 transition-colors hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  sfx.click();
                  setSearchOpen(true);
                }}
                className="rounded-full p-2 transition-all duration-300 hover:scale-110 hover:bg-white/10"
              >
                <Search className="h-5 w-5" />
              </button>
            )}
          </div>

          <button className="relative hidden rounded-full p-2 transition-all duration-300 hover:scale-110 hover:bg-white/10 sm:block">
            <Bell className="h-5 w-5" />
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-brand animate-pulse" />
          </button>

          <div className="group relative hidden md:block">
            <button className="flex items-center gap-1.5">
              <span className="h-8 w-8 rounded-md bg-gradient-to-br from-brand via-orange-500 to-amber-400 shadow-inner" />
              <ChevronDown className="h-4 w-4 text-zinc-300 transition-transform duration-300 group-hover:rotate-180" />
            </button>
            <div className="invisible absolute right-0 top-full z-50 mt-3 w-52 translate-y-2 border border-zinc-700 bg-ink-950/95 py-2 opacity-0 shadow-2xl backdrop-blur-md transition-all duration-300 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              <div className="px-4 py-2 text-xs uppercase tracking-widest text-zinc-500">
                Signed in as Guest
              </div>
              {['Manage Profiles', 'Account', 'Help Center'].map((item) => (
                <button
                  key={item}
                  className="block w-full px-4 py-2 text-left text-sm text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
                >
                  {item}
                </button>
              ))}
              <div className="my-2 border-t border-zinc-800" />
              <button className="block w-full px-4 py-2 text-left text-sm text-zinc-300 transition-colors hover:bg-white/5 hover:text-white">
                Sign out of StreamVault
              </button>
            </div>
          </div>

          <button
            className="rounded-lg p-2 transition-colors hover:bg-white/10 lg:hidden"
            onClick={() => {
              sfx.click();
              setMenuOpen((v) => !v);
            }}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div className="border-t border-zinc-800 bg-ink-950/95 px-6 py-4 backdrop-blur-md animate-fade-in lg:hidden">
          {NAV_LINKS.map((link) => (
            <button
              key={link.label}
              onClick={() => goTo(link.target)}
              className="block w-full py-2.5 text-left text-base text-zinc-200 transition-colors hover:text-brand"
            >
              {link.label}
            </button>
          ))}
        </div>
      )}

      {searchOpen && query.trim() && (
        <div className="absolute inset-x-0 top-full mx-4 mt-1 max-w-3xl overflow-hidden rounded-xl border border-zinc-800 bg-ink-900/97 shadow-2xl backdrop-blur-xl animate-fade-in md:mx-10">
          {results.length === 0 ? (
            <p className="px-5 py-6 text-sm text-zinc-400">
              No titles match “{query.trim()}”.
            </p>
          ) : (
            results.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  sfx.click();
                  onSelect(t);
                  setSearchOpen(false);
                  setQuery('');
                }}
                className="flex w-full items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-white/5"
              >
                {t.poster_url && (
                  <img
                    src={t.poster_url}
                    alt=""
                    className="h-16 w-11 shrink-0 rounded object-cover"
                    loading="lazy"
                  />
                )}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-white">
                    {t.name}
                  </span>
                  <span className="block text-xs text-zinc-400">
                    {t.year} · {t.genres.slice(0, 2).join(' · ')} · {t.maturity}
                  </span>
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </header>
  );
}
