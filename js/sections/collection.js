/* Section 03 — Featured collection.
   Head reveals via the shared [data-reveal] pattern; cards rise in a
   stagger as the grid enters. Hover interactions are CSS-only.        */

import { gsap, EASE_OUT, MQ, revealOnScroll } from '../motion.js';

export function initCollection() {
  const section = document.querySelector('[data-collection]');
  if (!section) return;
  const q = gsap.utils.selector(section);
  const mm = gsap.matchMedia();

  mm.add(MQ.motion, () => {
    revealOnScroll(section, '.collection__head [data-reveal]');

    gsap.fromTo(q('.product-card'),
      { opacity: 0, y: 56 },
      {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: EASE_OUT,
        stagger: 0.1,
        scrollTrigger: { trigger: q('.collection__grid'), start: 'top 78%' },
      });
  });
}
