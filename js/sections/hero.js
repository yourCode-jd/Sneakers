/* Hero — entrance choreography, idle float, scroll-driven shoe motion
   and the coral-card exit transition into the next section.

   One GSAP owner per element, so tweens never fight:
     [data-enter] inners      entrance only
     [data-exit="up|down"]    scroll scrub only (outers)
     .hero__shoe-move         scroll scrub only
     .hero__shoe-float        entrance drop + idle float
     .hero__frame             exit transition (scale + radius)          */

import { gsap, DUR, EASE_OUT, MQ } from '../motion.js';

export function initHero() {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;
  const q = gsap.utils.selector(hero);
  const mm = gsap.matchMedia();

  mm.add(MQ.motion, () => {
    /* ---------- Idle float (starts after the entrance settles) ---------- */
    const float = gsap.to(q('.hero__shoe-float'), {
      y: 14,
      rotation: 1.4,
      duration: 2.8,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      paused: true,
    });

    /* ---------- Entrance ---------- */
    const entrance = gsap.timeline({ defaults: { ease: EASE_OUT } });
    entrance
      /* title lines rise out of their clip */
      .to(q('.hero__line-inner'), { y: 0, duration: 1, stagger: 0.1 }, 0.15)
      /* shoe drops in, settling its tilt */
      .set(q('.hero__shoe'), { opacity: 1 }, 0.4)
      .fromTo(q('.hero__shoe-float'),
        { y: '20vh', rotation: 9, scale: 0.94 },
        { y: 0, rotation: 0, scale: 1, duration: DUR.slow }, 0.4)
      /* chrome fades up last */
      .to(q('[data-enter]'), { opacity: 1, y: 0, duration: DUR.base, stagger: 0.07 }, 0.8)
      .call(() => float.play());

    return () => float.kill();
  });

  /* ---------- Scroll: pinned scrub ----------
     The hero pins for 75% of a viewport; the shoe travels down and
     rotates toward the next section while the coral frame recedes
     into a card, revealing the ink backdrop underneath. Skipped on
     viewports shorter than the hero's 600px minimum, where pinning
     would trap the CTA row below the fold. */
  mm.add(`${MQ.motion} and (min-height: 600px)`, () => {
    const scrub = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: '+=75%',
        pin: true,
        scrub: 0.5,
        anticipatePin: 1,
      },
    });
    scrub
      .to(q('.hero__shoe-move'), { y: '30vh', rotation: -16, scale: 0.88 }, 0)
      .to(q('.hero__title'), { yPercent: -45, autoAlpha: 0 }, 0)
      .to(q('[data-exit="up"]'), { y: -30, autoAlpha: 0 }, 0)
      .to(q('[data-exit="down"]'), { y: 30, autoAlpha: 0 }, 0)
      .to(q('.hero__frame'),
        { scale: 0.94, y: '-2vh', borderRadius: 40, ease: 'power1.in' }, 0.3);
  });
}
