'use client';

import { useEffect } from 'react';

/**
 * Top bar behaviour, shared by every public page: the full-screen menu
 * (Escape closes it) and the light "solid" bar once the visitor scrolls past
 * the hero. Pages without a dark hero render the nav with data-static so it
 * stays solid.
 */
export default function NavBehavior() {
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>('.sff nav');
    const menu = document.getElementById('menu');
    const mb = document.getElementById('menuBtn') as HTMLButtonElement | null;
    if (!nav) return;

    const setMenu = (o: boolean) => {
      menu?.classList.toggle('open', o);
      nav.classList.toggle('menu-open', o);
      document.body.style.overflow = o ? 'hidden' : '';
      if (mb) {
        mb.textContent = o ? 'Close' : 'Menu';
        mb.setAttribute('aria-expanded', String(o));
      }
    };
    const onMenu = () => setMenu(!menu?.classList.contains('open'));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menu?.classList.contains('open')) {
        setMenu(false);
        mb?.focus();
      }
    };
    const close = () => setMenu(false);
    const menuLinks = Array.from(menu?.querySelectorAll('a') ?? []);
    mb?.addEventListener('click', onMenu);
    menuLinks.forEach((a) => a.addEventListener('click', close));
    document.addEventListener('keydown', onKey);

    const fixed = nav.hasAttribute('data-static');
    const onScroll = () => {
      if (!fixed) nav.classList.toggle('solid', window.scrollY > window.innerHeight * 0.7);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      mb?.removeEventListener('click', onMenu);
      menuLinks.forEach((a) => a.removeEventListener('click', close));
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
      document.body.style.overflow = '';
    };
  }, []);

  return null;
}
