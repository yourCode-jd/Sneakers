/* Section 03 — Featured collection.
   Head reveals via the shared [data-reveal] pattern; cards rise in a
   stagger as the grid enters; on desktop, alternating cards drift on a
   scrub for grid depth. Hover interactions are CSS-only.

   One GSAP owner per element:
     .product-card__link   rise reveal                                 */

import { gsap, MQ, revealOnScroll } from '../motion.js';

export function initCollection() {
  const section = document.querySelector('[data-collection]');
  if (!section) return;
  const q = gsap.utils.selector(section);
  const mm = gsap.matchMedia();

  mm.add(MQ.motion, () => {
    revealOnScroll(section, '.collection__head [data-reveal]');

    /* Cards rise quietly; hover carries the life (CSS) */
    gsap.fromTo(q('.product-card__link'),
      { opacity: 0, y: 32 },
      {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.09,
        scrollTrigger: { trigger: q('.collection__grid'), start: 'top 78%' },
      });
  });
}
