'use client';

import { useEffect, useRef, useState } from 'react';

type Links = { instagram?: string; github?: string; linkedin?: string; personalSite?: string };

interface TeamCardProps {
  name: string;
  role?: string;
  domain?: string;
  photoUrl?: string;
  links: Links;
  index: number;
}

const EASE = 'ease-[cubic-bezier(.2,.7,.2,1)]';

const SOCIALS: { key: keyof Links; label: string; icon: React.ReactNode }[] = [
  {
    key: 'instagram',
    label: 'Instagram',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    key: 'github',
    label: 'GitHub',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.58 9.58 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
      </svg>
    ),
  },
  {
    key: 'linkedin',
    label: 'LinkedIn',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3zM9.5 9.75h3.8v1.6h.06c.53-.95 1.84-1.95 3.78-1.95 4.04 0 4.79 2.5 4.79 5.76v5.59h-4v-4.96c0-1.18-.02-2.7-1.7-2.7-1.7 0-1.96 1.28-1.96 2.61v5.05h-4z" />
      </svg>
    ),
  },
  {
    key: 'personalSite',
    label: 'Portfolio website',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z" />
      </svg>
    ),
  },
];

export default function TeamCard({ name, role, domain, photoUrl, links, index }: TeamCardProps) {
  const liRef = useRef<HTMLLIElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const li = liRef.current!, c = cardRef.current!, photo = photoRef.current!;

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setShown(true); io.disconnect(); }
    }, { threshold: 0.1 });
    io.observe(li);

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => io.disconnect();

    const ac = new AbortController();
    const opts = { signal: ac.signal };

    const set = (x: number, y: number, instant = true) => {
      const r = c.getBoundingClientRect(), p = photo.getBoundingClientRect();
      const px = (x - r.left) / r.width, py = (y - r.top) / r.height;
      if (instant) c.dataset.live = '';
      c.style.setProperty('--ry', `${(px - 0.5) * 16}deg`);
      c.style.setProperty('--rx', `${(0.5 - py) * 14}deg`);
      c.style.setProperty('--tx', `${(px - 0.5) * -14}px`);
      c.style.setProperty('--ty', `${(py - 0.5) * -10}px`);
      c.style.setProperty('--gx', `${x - p.left}px`);
      c.style.setProperty('--gy', `${y - p.top}px`);
    };
    const reset = () => {
      delete c.dataset.live;
      delete c.dataset.held;
      ['--rx', '--ry'].forEach((v) => c.style.setProperty(v, '0deg'));
      ['--tx', '--ty'].forEach((v) => c.style.setProperty(v, '0px'));
    };

    // Mouse: tilt follows the cursor
    c.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') set(e.clientX, e.clientY); }, opts);
    c.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') reset(); }, opts);

    // Touch: press and hold (~0.25s) to tilt, drag to steer; a quick tap or scroll behaves normally
    let timer = 0, holding = false, sx = 0, sy = 0;
    c.addEventListener('touchstart', (e) => {
      if (e.touches.length > 1) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        holding = true;
        c.dataset.held = '';
        navigator.vibrate?.(8);
        set(sx, sy, false);
      }, 250);
    }, { passive: true, signal: ac.signal });
    c.addEventListener('touchmove', (e) => {
      const t = e.touches[0];
      if (holding) { e.preventDefault(); set(t.clientX, t.clientY); }
      else if (Math.hypot(t.clientX - sx, t.clientY - sy) > 10) clearTimeout(timer);
    }, { passive: false, signal: ac.signal });
    const end = (e: TouchEvent) => {
      clearTimeout(timer);
      // preventDefault stops the release from tapping a social link
      if (holding) { holding = false; if (e.cancelable) e.preventDefault(); reset(); }
    };
    c.addEventListener('touchend', end, opts);
    c.addEventListener('touchcancel', end, opts);
    c.addEventListener('contextmenu', (e) => { if (holding) e.preventDefault(); }, opts);

    return () => { io.disconnect(); ac.abort(); clearTimeout(timer); };
  }, []);

  const socials = SOCIALS.filter((s) => links[s.key]);

  return (
    <li
      ref={liRef}
      style={{ transitionDelay: `${Math.min(index, 6) * 70}ms` }}
      className={`transition-[opacity,translate] duration-[800ms] ${EASE} motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-[26px]'}`}
    >
      <div
        ref={cardRef}
        className={`group/card relative flex flex-col items-center text-center rounded-3xl px-1 pt-3.5 pb-[18px] min-[780px]:rounded-[28px] min-[780px]:px-4 min-[780px]:pt-7 min-[780px]:pb-[30px] [transform-style:preserve-3d] [transform:perspective(900px)_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] transition-transform duration-700 ${EASE} data-live:duration-75 data-live:ease-linear pointer-coarse:select-none pointer-coarse:[-webkit-touch-callout:none] pointer-coarse:[-webkit-tap-highlight-color:transparent]`}
      >
        {/* Surface that fades in on hover / focus / hold */}
        <div className="absolute inset-0 rounded-[inherit] bg-[#101B1C] border border-[#164747]/70 opacity-0 transition-opacity duration-[450ms] [transform:translateZ(-1px)] group-hover/card:opacity-100 group-focus-within/card:opacity-100 group-data-held/card:opacity-100" />

        <div
          ref={photoRef}
          className="relative w-[88%] min-[780px]:w-[min(100%,200px)] aspect-square rounded-full overflow-hidden [clip-path:circle(50%)] [transform:translateZ(46px)] transition-[filter] duration-500 group-hover/card:drop-shadow-[0_18px_30px_rgba(24,213,208,.28)] group-data-held/card:drop-shadow-[0_18px_30px_rgba(24,213,208,.28)]"
        >
          <div
            className={`absolute inset-0 [transform:translate(var(--tx,0px),var(--ty,0px))_scale(1.08)] transition-transform duration-700 ${EASE} group-data-live/card:duration-75 group-data-live/card:ease-linear`}
            style={{ background: 'radial-gradient(90% 70% at 50% 35%, #86e5e4, #62d6d5 60%, #4fc8c7)' }}
          >
            {photoUrl ? (
              <img src={photoUrl} alt={`Portrait of ${name}`} loading="lazy" draggable={false} className="block w-full h-full object-cover" />
            ) : (
              <svg viewBox="0 0 200 230" role="img" aria-label={`Photo placeholder for ${name}`} className="absolute left-1/2 -bottom-0.5 w-4/5 -translate-x-1/2 fill-[#0b1011]">
                <circle cx="100" cy="82" r="40" />
                <path d="M14 230c0-56 38-92 86-92s86 36 86 92z" />
                <rect x="84" y="172" width="32" height="36" rx="3" className="fill-[#2f6fd0] opacity-60" />
              </svg>
            )}
          </div>
          {/* Glare that follows the pointer */}
          <div
            className="absolute inset-0 z-[2] pointer-events-none mix-blend-soft-light opacity-0 transition-opacity duration-[400ms] group-hover/card:opacity-100 group-data-held/card:opacity-100"
            style={{ background: 'radial-gradient(160px circle at var(--gx,50%) var(--gy,0%), rgba(255,255,255,.38), transparent 60%)' }}
          />
        </div>

        <h3
          className="font-medium text-[clamp(16px,4.8vw,21px)] min-[780px]:text-[clamp(19px,1.6vw,23px)] leading-[1.15] tracking-[.005em] mt-[18px] min-[780px]:mt-[22px] mb-1.5 text-[#E2FFFE] [transform:translateZ(30px)]"
          style={{ fontFamily: 'var(--font-space-grotesk)' }}
        >
          {name}
        </h3>
        {role && (
          <p
            className="font-medium text-[clamp(14px,4vw,16px)] min-[780px]:text-[15px] leading-[1.3] text-[#899B9A] [transform:translateZ(22px)]"
            style={{ fontFamily: 'var(--font-space-grotesk)' }}
          >
            {role}
          </p>
        )}
        {domain && (
          <p
            className="mt-1.5 italic text-[clamp(11.5px,3.3vw,13px)] min-[780px]:text-[13px] leading-[1.3] text-[#7f8d8c] [transform:translateZ(18px)]"
            style={{ fontFamily: 'var(--font-mona-sans)' }}
          >
            {domain}
          </p>
        )}

        {socials.length > 0 && (
          <ul aria-label={`${name} — links`} className="flex flex-wrap justify-center mt-3.5 min-[780px]:mt-[18px] min-[780px]:gap-1 [transform:translateZ(34px)]">
            {socials.map((s) => (
              <li key={s.key}>
                <a
                  href={links[s.key]}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={s.label}
                  aria-label={`${name} on ${s.label} (opens in new tab)`}
                  className="group/s grid place-items-center w-9 h-9 min-[780px]:w-11 min-[780px]:h-11 rounded-full focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#0AC4D0]"
                >
                  <span className={`grid place-items-center w-7 h-7 min-[780px]:w-[34px] min-[780px]:h-[34px] rounded-full bg-[#E2FFFE] text-[#050707] transition-[background-color,translate,scale] duration-300 ${EASE} group-hover/s:bg-[#0AC4D0] group-hover/s:-translate-y-0.5 group-hover/s:scale-[1.12] group-focus-visible/s:bg-[#0AC4D0] group-focus-visible/s:-translate-y-0.5 group-focus-visible/s:scale-[1.12] [&_svg]:w-3.5 [&_svg]:h-3.5 min-[780px]:[&_svg]:w-[17px] min-[780px]:[&_svg]:h-[17px]`}>
                    {s.icon}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}
