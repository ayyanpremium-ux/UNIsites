import { useEffect, useState } from 'react';
import { sfx } from '../lib/sound';

export default function Intro({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    sfx.intro();
    const leaveTimer = window.setTimeout(() => setLeaving(true), 3300);
    const doneTimer = window.setTimeout(onDone, 3900);
    const skip = () => {
      setLeaving(true);
      window.setTimeout(onDone, 400);
      window.removeEventListener('click', skip);
    };
    window.addEventListener('click', skip);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(doneTimer);
      window.removeEventListener('click', skip);
    };
  }, [onDone]);

  return (
    <div
      className={`fixed inset-0 z-[70] grid place-items-center bg-black transition-opacity duration-500 ${
        leaving ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="relative">
        <span className="pointer-events-none absolute -inset-24 rounded-full bg-brand/20 blur-[120px]" />
        <span
          className="absolute inset-0 -z-10 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-intro-sweep"
          aria-hidden
        />
        <span className="pointer-events-none absolute -inset-x-10 top-1/2 h-px -z-10 animate-intro-sweep bg-gradient-to-r from-transparent via-brand to-transparent" />
        <h1 className="relative font-brand text-6xl tracking-wider text-brand animate-intro-logo sm:text-8xl md:text-9xl">
          STREAMVAULT
        </h1>
      </div>
      <p className="absolute bottom-16 text-xs uppercase tracking-[0.4em] text-zinc-600 animate-fade-in [animation-delay:1.4s]">
        Click anywhere to skip
      </p>
    </div>
  );
}
