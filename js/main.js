/* Entry point. Sections register an init function here as they are built.
   Above-the-fold inits run first; the rest are set up one per task,
   yielding to the main thread in between, so startup stays responsive. */

import { ScrollTrigger, MQ, gsap } from './motion.js';
import { initHero } from './sections/hero.js';
import { initStatement } from './sections/statement.js';
import { initCollection } from './sections/collection.js';
import { initCraft } from './sections/craft.js';
import { initBuy } from './sections/buy.js';
import { initFooter } from './sections/footer.js';

/* Above the fold (filled in as sections land) */
const aboveTheFold = [initHero];

/* Below the fold, in page order */
const belowTheFold = [initStatement, initCollection, initCraft, initBuy, initFooter];

const yieldToMain = () => (globalThis.scheduler?.yield
  ? globalThis.scheduler.yield()
  : new Promise((resolve) => setTimeout(resolve, 0)));

aboveTheFold.forEach((init) => init());

(async () => {
  for (const init of belowTheFold) {
    await yieldToMain();
    init();
  }
  /* Measure once more so pins and positions agree after all setup. */
  ScrollTrigger.refresh();
})();

/* Reduced motion: make sure nothing stays hidden if GSAP reveals are off. */
gsap.matchMedia().add(`not ${MQ.motion}`, () => {
  gsap.set('[data-reveal]', { clearProps: 'all', opacity: 1 });
});
