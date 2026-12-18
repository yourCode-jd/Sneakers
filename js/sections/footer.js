/* Section 07 — Footer.
   Statement lines rise from their clip masks; columns and bar use the
   shared [data-reveal] pattern; the giant wordmark parallaxes up as
   the footer finishes. Hover interactions are CSS-only.               */

import { gsap, EASE_OUT, MQ, revealOnScroll } from '../motion.js';

export function initFooter() {
  const footer = document.querySelector('[data-footer]');
  if (!footer) return;
  const q = gsap.utils.selector(footer);
  const mm = gsap.matchMedia();

  mm.add(MQ.motion, () => {
    gsap.to(q('.footer__line-inner'), {
      y: 0,
      duration: 1,
      ease: EASE_OUT,
      stagger: 0.12,
      scrollTrigger: { trigger: footer, start: 'top 75%' },
    });

    revealOnScroll(footer, '[data-reveal]', {
      scrollTrigger: { trigger: q('.footer__grid'), start: 'top 85%' },
    });

    gsap.fromTo(q('.footer__word'), { yPercent: 24 }, {
      yPercent: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: footer,
        start: 'top bottom',
        end: 'bottom bottom',
        scrub: 0.8,
      },
    });
  });
}
