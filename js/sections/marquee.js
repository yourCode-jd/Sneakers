/* Section 05 — Marquee band.
   Each row holds two identical chunks, so tweening xPercent to −50 and
   wrapping loops seamlessly. The two rows run in opposite directions,
   and scroll velocity feeds their timeScale (clamped, easing back to 1),
   so the band reacts to how hard the user scrolls.
   Reduced motion: no loop — rows sit as a static lockup.               */

import { gsap, MQ, revealOnScroll } from '../motion.js';

export function initMarquee() {
  const section = document.querySelector('[data-marquee]');
  if (!section) return;
  const q = gsap.utils.selector(section);
  const mm = gsap.matchMedia();

  mm.add(MQ.motion, () => {
    revealOnScroll(section, '.marquee__eyebrow');

    /* Slow, steady cruise — calm-motion pass removed the velocity boost */
    const rows = q('.marquee__row');
    const loops = rows.map((row, i) => gsap.fromTo(row,
      { xPercent: i % 2 ? -50 : 0 },
      {
        xPercent: i % 2 ? 0 : -50,
        duration: 46,
        ease: 'none',
        repeat: -1,
      }));

    return () => loops.forEach((loop) => loop.kill());
  });
}
