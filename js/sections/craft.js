/* Section 04 — Product details & craftsmanship.
   Head + captions use the shared [data-reveal] pattern; features rise
   in a ledger stagger; macro frames wipe open bottom-to-top; the stage
   shoe and the framed macros drift on independent parallax scrubs.

   One GSAP owner per element:
     .craft__stage img   stage parallax scrub
     .craft__frame       clip-path wipe reveal
     .craft__frame img   inner parallax scrub (yPercent)              */

import { gsap, EASE_OUT, MQ, revealOnScroll } from '../motion.js';

export function initCraft() {
  const section = document.querySelector('[data-craft]');
  if (!section) return;
  const q = gsap.utils.selector(section);
  const mm = gsap.matchMedia();

  mm.add(MQ.motion, () => {
    /* Eyebrow + title */
    revealOnScroll(section, '.craft__head [data-reveal]');

    /* Captions reveal with the details block, after the frame wipes */
    revealOnScroll(section, '.craft-detail__caption', {
      scrollTrigger: { trigger: q('.craft__details'), start: 'top 70%' },
      delay: 0.5,
    });

    /* Feature ledger rises row by row */
    gsap.fromTo(q('.craft-feature'),
      { opacity: 0, y: 40 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        ease: EASE_OUT,
        stagger: 0.1,
        scrollTrigger: { trigger: q('.craft__features'), start: 'top 78%' },
      });

    /* Stage shoe: slow parallax drift with a settling tilt */
    gsap.fromTo(q('.craft__stage img'),
      { y: '6%', rotation: 3 },
      {
        y: '-6%',
        rotation: -2,
        ease: 'none',
        scrollTrigger: {
          trigger: q('.craft__anatomy'),
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.8,
        },
      });

    /* Macro frames wipe open, staggered */
    gsap.to(q('.craft__frame'), {
      clipPath: 'inset(0% 0 0 0)',
      duration: 1.1,
      ease: EASE_OUT,
      stagger: 0.14,
      scrollTrigger: { trigger: q('.craft__details'), start: 'top 78%' },
    });

    /* Inner parallax inside each frame (image has 12% headroom) */
    q('.craft__frame img').forEach((img) => {
      gsap.fromTo(img, { yPercent: 0 }, {
        yPercent: -10,
        ease: 'none',
        scrollTrigger: {
          trigger: img.closest('.craft__frame'),
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.8,
        },
      });
    });
  });
}
