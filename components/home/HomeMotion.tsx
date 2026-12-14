'use client';

import { useEffect } from 'react';

/**
 * All homepage motion: loader, smooth scrolling (desktop only), scroll-driven
 * reveals, the pinned specialties ride, the zoom-through postcard wall and the
 * marquee. Content is fully server-rendered; this only animates it, and does
 * nothing for visitors who prefer reduced motion.
 */
export default function HomeMotion() {
  useEffect(() => {
    const root = document.documentElement;
    const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector(s) as T | null;
    const $$ = <T extends Element = HTMLElement>(s: string) => Array.from(document.querySelectorAll(s)) as T[];
    const cleanups: (() => void)[] = [];

    // Menu (phones)
    const menu = $('#menu');
    const mb = $<HTMLButtonElement>('#menuBtn');
    const nav = $('.sff nav');
    const setMenu = (o: boolean) => {
      menu?.classList.toggle('open', o);
      nav?.classList.toggle('menu-open', o);
      document.body.style.overflow = o ? 'hidden' : '';
      if (mb) {
        mb.textContent = o ? 'Close' : 'Menu';
        mb.setAttribute('aria-expanded', String(o));
      }
    };
    const onMenu = () => setMenu(!menu?.classList.contains('open'));
    mb?.addEventListener('click', onMenu);
    $$('#menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

    // Postcard strip buttons
    const strip = $('#strip');
    const step = (d: number) => {
      const f = strip?.querySelector('figure') as HTMLElement | null;
      if (strip && f) strip.scrollBy({ left: d * f.offsetWidth * 1.05, behavior: 'smooth' });
    };
    const prev = () => step(-1);
    const next = () => step(1);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    $('#prev')?.addEventListener('click', prev);
    $('#next')?.addEventListener('click', next);
    strip?.addEventListener('keydown', onKey);

    const onScrollNav = () => nav?.classList.toggle('solid', window.scrollY > window.innerHeight * 0.7);
    onScrollNav();
    window.addEventListener('scroll', onScrollNav, { passive: true });

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let killed = false;

    if (reduce) {
      root.classList.add('no-motion');
    } else {
      (async () => {
        const [{ gsap }, { ScrollTrigger }, { default: Lenis }] = await Promise.all([
          import('gsap'),
          import('gsap/ScrollTrigger'),
          import('lenis'),
        ]);
        if (killed) return;
        gsap.registerPlugin(ScrollTrigger);
        // Phones: don't re-measure when the browser's address bar slides in and out (avoids jumps on iPhone).
        ScrollTrigger.config({ ignoreMobileResize: true });
        const fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

        let lenis: InstanceType<typeof Lenis> | null = null;
        let raf: ((t: number) => void) | null = null;
        if (fine) {
          lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
          lenis.on('scroll', ScrollTrigger.update);
          raf = (t: number) => lenis!.raf(t * 1000);
          gsap.ticker.add(raf);
          gsap.ticker.lagSmoothing(0);
          const onAnchor = (e: Event) => {
            const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null;
            const h = a?.getAttribute('href');
            if (h && h.length > 1 && document.querySelector(h)) {
              e.preventDefault();
              lenis!.scrollTo(h, { duration: 1.6 });
            }
          };
          document.addEventListener('click', onAnchor);
          cleanups.push(() => document.removeEventListener('click', onAnchor));
        }

        const mm = gsap.matchMedia();
        const ctx = gsap.context(() => {
          // Loader once per visit; later page views go straight to the hero.
          let seen = false;
          try {
            seen = sessionStorage.getItem('sff-loader') === '1';
            sessionStorage.setItem('sff-loader', '1');
          } catch {}
          const L = $('#loader');
          const count = L?.querySelector('.count') as HTMLElement | null;
          const intro = gsap.timeline({
            onComplete: () => {
              root.classList.add('ready');
              ScrollTrigger.refresh();
            },
          });
          const t0 = seen ? 0 : 1.95;
          if (seen) {
            gsap.set(L, { display: 'none' });
          } else {
            lenis?.stop();
            const cnt = { v: 0 };
            intro
              .to(cnt, { v: 100, duration: 1.3, ease: 'power2.inOut', onUpdate: () => { if (count) count.textContent = String(Math.round(cnt.v)); } }, 0)
              .to('#loader .sun', { scale: 1, duration: 1.3, ease: 'power3.inOut' }, 0)
              .to('#loader .sun', { scale: 22, duration: 0.9, ease: 'power3.in' }, 1.35)
              .to(L, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'power4.inOut' }, 1.95)
              .add(() => lenis?.start(), 2.4);
          }
          intro
            .from('#hero .media img', { scale: 1.25, duration: 2.2, ease: 'power3.out' }, t0)
            .from('#hero h1 .line>span', { yPercent: 110, duration: 1.2, stagger: 0.12, ease: 'power4.out' }, t0 + 0.25)
            .from('#hero .meta span', { opacity: 0, y: 14, duration: 0.8, stagger: 0.08 }, t0 + 0.55);
          // Safety net: if animation frames are throttled (background tab, battery saver), finish the intro anyway.
          const done = window.setTimeout(() => { if (intro.progress() < 1) intro.progress(1); }, (t0 + 3) * 1000);
          cleanups.push(() => window.clearTimeout(done));

          // Hero tucks into a framed card as you scroll away
          gsap
            .timeline({ scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } })
            .to('#hero .media', { clipPath: 'inset(6% 5% 10% 5% round 14px)', ease: 'none' }, 0)
            .to('#hero .media img', { yPercent: 12, scale: 1.08, ease: 'none' }, 0)
            .to('#hero .copy', { yPercent: -60, opacity: 0, ease: 'none' }, 0)
            .to('#hero .meta', { opacity: 0, ease: 'none' }, 0);

          // Manifesto lights up word by word
          gsap.to('#intro .w', { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '#intro p.big', start: 'top 80%', end: 'bottom 45%', scrub: true } });

          $$('.split').forEach((h) =>
            gsap.from(h.querySelectorAll('.line>span'), { yPercent: 115, rotate: 3, duration: 1.2, stagger: 0.1, ease: 'power4.out', scrollTrigger: { trigger: h, start: 'top 85%' } }),
          );
          $$('.fade').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }));

          // Mary: curtain reveal and inner parallax
          gsap.fromTo('#about .ph', { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.6, ease: 'power4.inOut', scrollTrigger: { trigger: '#about .ph', start: 'top 80%' } });
          gsap.fromTo('#about .ph img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'bottom top', scrub: true } });

          // Specialties: pinned sideways ride on desktop, stacked reveals on phones
          mm.add('(min-width:900px)', () => {
            const tr = $('#track')!;
            const dist = () => tr.scrollWidth - window.innerWidth;
            const ride = gsap.to(tr, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '#spec .ride', start: 'top top', end: () => '+=' + dist(), pin: true, anticipatePin: 1, scrub: 1, invalidateOnRefresh: true } });
            $$('.card .pic img').forEach((img) =>
              gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: img.closest('.card'), containerAnimation: ride, start: 'left right', end: 'right left', scrub: true } }),
            );
            $$('.card .txt').forEach((t) =>
              gsap.from(t.children, { y: 30, opacity: 0, stagger: 0.06, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: t, containerAnimation: ride, start: 'left 80%' } }),
            );
          });
          mm.add('(max-width:899px)', () => {
            $$('.card').forEach((c) =>
              gsap.fromTo(c.querySelector('.pic'), { clipPath: 'inset(18% 10% 18% 10% round 6px)' }, { clipPath: 'inset(0% 0% 0% 0% round 6px)', ease: 'none', scrollTrigger: { trigger: c, start: 'top 95%', end: 'top 35%', scrub: true } }),
            );
          });

          // Postcard wall: zoom through the grid until the centre photo fills the screen (desktop).
          // Phones get a plain grid with simple reveals.
          mm.add('(min-width:900px)', () => {
            const grid = $('#grid')!;
            const c = grid.querySelector('.c') as HTMLElement;
            const zs = () => Math.max(window.innerWidth / c.offsetWidth, window.innerHeight / c.offsetHeight) * 1.03;
            gsap.set(grid, { x: 0, y: 0, xPercent: -50, yPercent: -50 });
            gsap
              .timeline({ scrollTrigger: { trigger: '#wall', start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true } })
              .fromTo(grid, { scale: 0.62, rotate: -4 }, { scale: zs, rotate: 0, ease: 'power2.in', duration: 1 })
              .to('#wall .intro', { opacity: 0, y: -40, duration: 0.25 }, 0.05)
              .to('#wall .over', { opacity: 1, duration: 0.2 }, 0.85)
              .from('#wall .over h2', { y: 40, duration: 0.2 }, 0.85);
          });
          mm.add('(max-width:899px)', () => {
            $$('#wall .grid figure').forEach((f) => gsap.from(f, { y: 30, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: f, start: 'top 92%' } }));
          });

          // Steps rise in
          $$('#how .step b').forEach((b) => gsap.from(b, { yPercent: 60, opacity: 0, duration: 1, ease: 'power4.out', scrollTrigger: { trigger: b, start: 'top 90%' } }));

          // Final call to action: the photo drifts
          gsap.fromTo('#go img', { yPercent: -8, scale: 1.15 }, { yPercent: 8, scale: 1, ease: 'none', scrollTrigger: { trigger: '#go', start: 'top bottom', end: 'bottom top', scrub: true } });
        });

        // Marquee: runs on its own, speeds up and flips with your scroll
        const mIn = $('#marqIn');
        let mx = 0,
          dir = -1,
          boost = 0;
        const mst = ScrollTrigger.create({
          trigger: '#marq',
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: (s) => {
            dir = s.direction === 1 ? -1 : 1;
            boost = Math.min(Math.abs(s.getVelocity()) / 120, 14);
          },
        });
        const tick = () => {
          if (!mIn) return;
          const half = mIn.scrollWidth / 2;
          mx += dir * (1.1 + boost);
          boost *= 0.92;
          if (mx <= -half) mx += half;
          if (mx > 0) mx -= half;
          mIn.style.transform = `translate3d(${mx}px,0,0)`;
        };
        gsap.ticker.add(tick);

        const onLoad = () => ScrollTrigger.refresh();
        window.addEventListener('load', onLoad);

        cleanups.push(() => {
          window.removeEventListener('load', onLoad);
          gsap.ticker.remove(tick);
          if (raf) gsap.ticker.remove(raf);
          mst.kill();
          mm.revert();
          ctx.revert();
          lenis?.destroy();
          root.classList.remove('ready');
        });
      })();
    }

    return () => {
      killed = true;
      mb?.removeEventListener('click', onMenu);
      $('#prev')?.removeEventListener('click', prev);
      $('#next')?.removeEventListener('click', next);
      strip?.removeEventListener('keydown', onKey);
      cleanups.forEach((f) => f());
      window.removeEventListener('scroll', onScrollNav);
      document.body.style.overflow = '';
      root.classList.remove('no-motion');
    };
  }, []);

  return null;
}
