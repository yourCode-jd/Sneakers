/* Section 02 — Brand statement.
   Rows rise out of their clip masks when the section enters; while the
   section crosses the viewport the first and last rows drift gently in
   opposite directions ("color in motion"). Eyebrow and copy use the
   shared [data-reveal] pattern.

   One GSAP owner per element:
     .statement__row-inner  rise reveal (y)
     .statement__row        horizontal drift scrub (x, on the outer)   */

import { gsap, EASE_OUT, MQ, revealOnScroll } from '../motion.js';

export function initStatement() {
  const section = document.querySelector('[data-statement]');
  if (!section) return;
  const q = gsap.utils.selector(section);
  const mm = gsap.matchMedia();

  mm.add(MQ.motion, () => {
    /* Eyebrow + supporting copy */
    revealOnScroll(section);

    /* Headline rows rise, top to bottom */
    gsap.to(q('.statement__row-inner'), {
      y: 0,
      duration: 1,
      ease: EASE_OUT,
      stagger: 0.12,
      scrollTrigger: { trigger: section, start: 'top 70%' },
    });

    /* Opposing horizontal drift while the section crosses the viewport */
    const drift = {
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.8,
      },
    };
    gsap.fromTo(q('.statement__row--start'), { x: '3vw' }, { x: '-3vw', ...drift });
    gsap.fromTo(q('.statement__row--end'), { x: '-3vw' }, { x: '3vw', ...drift });
  });
}
