/* Hero — entrance choreography, idle float, scroll-driven shoe motion
   and the coral-card exit transition into the next section.

   One GSAP owner per element, so tweens never fight:
     [data-enter] inners      entrance only
     [data-exit="up|down"]    scroll scrub only (outers)
     .hero__shoe-move         scroll scrub only
     .hero__shoe-float        entrance drop + idle float
     .hero__slide             colorway slider swap (per stacked layer)
     .hero__frame             exit transition (scale + radius)          */

import { gsap, ScrollTrigger, DUR, EASE_OUT, MQ } from '../motion.js';

export function initHero() {
  const hero = document.querySelector('[data-hero]');
  if (!hero) return;
  const q = gsap.utils.selector(hero);
  const mm = gsap.matchMedia();

  /* Mobile browsers fire resize when the URL bar collapses; recalculating
     the pin there causes visible jumps. Dimensions still refresh on
     orientation change. */
  ScrollTrigger.config({ ignoreMobileResize: true });

  /* ---------- Colorway slider ----------
     Selection always works (instant under reduced motion); autoplay and
     the animated swap only run inside the motion context below. */
  const slides = gsap.utils.toArray('.hero__slide', hero);
  const dots = gsap.utils.toArray('.hero__dot', hero);
  const colorwayLabel = hero.querySelector('[data-hero-colorway]');
  const AUTOPLAY_DELAY = 5;
  let index = 0;
  let motionOn = false;
  let swapping = false;
  let inView = true;
  let holdAuto = false;
  let timer = null;

  function stopTimer() {
    timer?.kill();
    timer = null;
  }

  function schedule() {
    stopTimer();
    if (!motionOn || !inView || holdAuto || document.hidden) return;
    timer = gsap.delayedCall(AUTOPLAY_DELAY, () => {
      goTo((index + 1) % slides.length);
      schedule();
    });
  }

  function goTo(i) {
    if (i === index || swapping) return;
    const current = slides[index];
    const next = slides[i];
    index = i;
    dots.forEach((d, n) => {
      if (n === i) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });
    colorwayLabel.textContent = next.dataset.colorway;
    if (motionOn) {
      swapping = true;
      gsap.timeline({ onComplete: () => { swapping = false; } })
        .to(current, {
          opacity: 0, y: -30, rotation: 4, duration: 0.35, ease: 'power2.in',
          onComplete: () => {
            current.classList.remove('is-active');
            current.setAttribute('aria-hidden', 'true');
            gsap.set(current, { clearProps: 'all' });
          },
        })
        .fromTo(next,
          { opacity: 0, y: 44, rotation: -7 },
          {
            opacity: 1, y: 0, rotation: 0, duration: 0.75, ease: EASE_OUT, clearProps: 'all',
            onStart: () => {
              next.classList.add('is-active');
              next.removeAttribute('aria-hidden');
            },
          });
    } else {
      current.classList.remove('is-active');
      current.setAttribute('aria-hidden', 'true');
      next.classList.add('is-active');
      next.removeAttribute('aria-hidden');
    }
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      goTo(i);
      schedule(); /* restart the clock after a manual pick */
    });
  });

  /* Hold autoplay while the user is on the controls, off-screen or away */
  const meta = hero.querySelector('.hero__meta');
  meta.addEventListener('pointerenter', () => { holdAuto = true; stopTimer(); });
  meta.addEventListener('pointerleave', () => { holdAuto = false; schedule(); });
  meta.addEventListener('focusin', () => { holdAuto = true; stopTimer(); });
  meta.addEventListener('focusout', () => { holdAuto = false; schedule(); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopTimer();
    else schedule();
  });
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView) schedule();
    else stopTimer();
  }, { threshold: 0.25 }).observe(hero);

  mm.add(MQ.motion, () => {
    /* ---------- Idle float ----------
       Two desynchronised oscillators (unequal periods), so bob and tilt
       drift in and out of phase instead of ticking like a metronome. */
    const floatY = gsap.to(q('.hero__shoe-float'), {
      y: 8,
      duration: 3.4,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      paused: true,
    });
    const floatR = gsap.to(q('.hero__shoe-float'), {
      rotation: 1.1,
      duration: 5.2,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      paused: true,
    });

    /* ---------- Entrance ---------- */
    const entrance = gsap.timeline({ defaults: { ease: EASE_OUT } });
    entrance
      /* title lines rise out of their clip */
      .to(q('.hero__line-inner'), { y: 0, duration: 1.1, stagger: 0.12 }, 0.1)
      /* shoe glides in from below, overshooting its tilt slightly… */
      .set(q('.hero__shoe'), { opacity: 1 }, 0.35)
      .fromTo(q('.hero__shoe-float'),
        { y: '24vh', rotation: 10, scale: 0.92 },
        { y: 0, rotation: 0, scale: 1, duration: 1.6, ease: 'expo.out' }, 0.35)
      /* …then settles with a breath of counter-rotation before floating */
      .to(q('.hero__shoe-float'), { rotation: -0.8, duration: 0.5, ease: 'sine.out' }, 1.6)
      .to(q('.hero__shoe-float'), { rotation: 0, duration: 0.7, ease: 'sine.inOut' }, 2.1)
      /* chrome fades up while the shoe is still settling */
      .to(q('[data-enter]'), { opacity: 1, y: 0, duration: DUR.base, stagger: 0.06 }, 0.95)
      .call(() => {
        floatY.play();
        floatR.play();
        schedule(); /* autoplay starts once the hero has settled */
      });

    motionOn = true;

    return () => {
      motionOn = false;
      stopTimer();
      floatY.kill();
      floatR.kill();
    };
  });

  /* ---------- Scroll: pinned scrub ----------
     The hero pins for 75% of a viewport. Layers exit at different rates
     for a coordinated parallax: typography leaves first (0–55%), chrome
     close behind (0–45%), the shoe travels the full range on a falling
     arc, and the coral frame recedes into a card from 40%, revealing
     the ink backdrop. Skipped on viewports shorter than the hero's
     600px minimum, where pinning would trap the CTA row below the fold. */
  mm.add({
    motionTall: `${MQ.motion} and (min-height: 600px)`,
    desktop: MQ.desktop,
  }, (ctx) => {
    if (!ctx.conditions.motionTall) return;
    const desktop = ctx.conditions.desktop;

    const scrub = gsap.timeline({
      defaults: { ease: 'none', duration: 1 },
      scrollTrigger: {
        trigger: hero,
        start: 'top top',
        end: '+=75%',
        pin: true,
        scrub: 0.7,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });
    scrub
      /* shoe: stays the focal point — it rises to the receding card's
         centre and comes slightly forward while the frame falls back,
         so the card never empties out or crops the product */
      .to(q('.hero__shoe-move'), { y: desktop ? '-7vh' : '-5vh' }, 0)
      .to(q('.hero__shoe-move'), { x: desktop ? '-2vw' : '-1vw', ease: 'sine.in' }, 0)
      .to(q('.hero__shoe-move'), { rotation: desktop ? -8 : -6, ease: 'power1.in' }, 0)
      .to(q('.hero__shoe-move'), { scale: desktop ? 1.05 : 1.03, ease: 'sine.out' }, 0)
      /* typography exits early, shrinking slightly as it lifts away */
      .to(q('.hero__title'), { yPercent: -36, scale: 0.97, autoAlpha: 0, duration: 0.55, ease: 'power1.in' }, 0)
      .to(q('[data-exit="up"]'), { y: -26, autoAlpha: 0, duration: 0.45 }, 0.02)
      .to(q('[data-exit="down"]'), { y: 26, autoAlpha: 0, duration: 0.45 }, 0)
      /* frame recedes last, handing off to the ink section */
      .to(q('.hero__frame'), { scale: 0.94, y: '-2.5vh', borderRadius: 40, duration: 0.6, ease: 'power2.in' }, 0.4);
  });
}
