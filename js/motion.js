/* Shared motion helpers. GSAP and ScrollTrigger are vendored (js/vendor)
   and loaded as deferred classic scripts before main.js. */

export const gsap = window.gsap;
export const ScrollTrigger = window.ScrollTrigger;
gsap.registerPlugin(ScrollTrigger);

/* Motion tokens (mirror css/tokens.css --duration-* / --ease-*) */
export const DUR = { fast: 0.3, base: 0.6, slow: 1.2 };
export const EASE_OUT = 'expo.out';     /* entrances */
export const EASE_IN_OUT = 'power3.inOut'; /* moves, pins */

/* gsap.matchMedia conditions shared by every section.
   Every scroll animation is registered inside mm.add(MQ.motion, ...) so
   reduced-motion users get a static page with all content visible. */
export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  desktop: '(min-width: 1024px)',
  mobile: '(max-width: 1023px)',
};

/* Composition unit — same as CSS --u: 1u = 1 design px at 1440. */
export const unit = (el) => Math.max(0.5, Math.min(el.clientWidth, 1920) / 1440);

/* Standard scroll reveal for [data-reveal] children of a section.
   Calm by default: short travel, soft ease, unhurried. */
export function revealOnScroll(section, targets = '[data-reveal]', vars = {}) {
  const els = gsap.utils.toArray(targets, section);
  if (!els.length) return null;
  return gsap.fromTo(els,
    { opacity: 0, y: 24 },
    {
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.08,
      scrollTrigger: { trigger: section, start: 'top 75%' },
      ...vars,
    });
}
