/* Section 06 — Final purchase CTA.
   Selection and cart logic run unconditionally (they are functionality,
   not decoration); GSAP provides the entrance, idle float, background-
   word drift and colorway swap flourishes under the motion media query.

   One GSAP owner per element:
     .buy__shoe-rise    entrance rise
     .buy__shoe-float   idle float
     .buy__shoe         colorway crossfade (per stacked layer)
     .buy__bgword       horizontal scrub                                */

import { gsap, DUR, EASE_OUT, MQ, revealOnScroll } from '../motion.js';
import { addItem } from '../modules/cart.js';

const money = (n) => `$${n.toLocaleString('en-US')}`;

export function initBuy() {
  const section = document.querySelector('[data-buy]');
  if (!section) return;
  const q = gsap.utils.selector(section);

  const form = section.querySelector('[data-buy-form]');
  const toast = section.querySelector('[data-buy-toast]');
  const error = section.querySelector('[data-buy-error]');
  const addBtn = section.querySelector('.buy__add');
  const shoes = gsap.utils.toArray('.buy__shoe', section);
  const product = {
    name: form.dataset.name,
    price: Number(form.dataset.price),
  };

  let motionOn = false;
  let toastTimer;
  let addedTimer;
  const defaultLabel = addBtn.textContent;

  /* ---------- Colorway swap ---------- */
  function activeShoe() {
    return shoes.find((el) => el.classList.contains('is-active'));
  }

  function swapShoe(value) {
    const next = shoes.find((el) => el.dataset.color === value);
    const current = activeShoe();
    if (!next || next === current) return;
    if (motionOn && current) {
      gsap.timeline()
        .to(current, {
          opacity: 0, y: -24, rotation: 4, duration: 0.3, ease: 'power2.in',
          onComplete: () => {
            current.classList.remove('is-active');
            gsap.set(current, { clearProps: 'all' });
          },
        })
        .fromTo(next,
          { opacity: 0, y: 36, rotation: -6 },
          {
            opacity: 1, y: 0, rotation: 0, duration: 0.65, ease: EASE_OUT,
            onStart: () => next.classList.add('is-active'),
            clearProps: 'all',
          });
    } else {
      current?.classList.remove('is-active');
      next.classList.add('is-active');
    }
  }

  form.addEventListener('change', (e) => {
    if (e.target.name === 'color') swapShoe(e.target.value);
    if (e.target.name === 'size') error.hidden = true;
  });

  /* ---------- Add to cart ---------- */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const color = form.elements.color.value;
    const size = form.elements.size.value;
    if (!size) {
      error.hidden = false;
      form.elements.size[0].focus();
      return;
    }
    const colorway = form.querySelector(`input[name="color"][value="${color}"]`)
      .closest('.buy__option').querySelector('span').textContent.trim();
    const cart = addItem({
      sku: `drift01-${color}-us${size}`,
      name: product.name,
      colorway,
      size: `US ${size}`,
      price: product.price,
    });

    /* Feedback: button state + toast (role=status announces it) */
    clearTimeout(addedTimer);
    addBtn.classList.add('is-added');
    addBtn.textContent = 'Added to cart ✓';
    addedTimer = setTimeout(() => {
      addBtn.classList.remove('is-added');
      addBtn.textContent = defaultLabel;
    }, 1800);

    toast.innerHTML = `<strong>${product.name} — ${colorway}, US ${size}</strong><br>` +
      `Cart: ${cart.count} item${cart.count === 1 ? '' : 's'} · ${money(cart.total)}`;
    toast.classList.add('is-open');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-open'), 4000);
  });

  /* ---------- Motion ---------- */
  const mm = gsap.matchMedia();
  mm.add(MQ.motion, () => {
    motionOn = true;

    revealOnScroll(section, '.buy__panel [data-reveal]', {
      scrollTrigger: { trigger: section, start: 'top 70%' },
    });

    /* Shoe rises in once, then floats */
    const float = gsap.to(q('.buy__shoe-float'), {
      y: 8,
      rotation: 0.8,
      duration: 3.4,
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
      paused: true,
    });
    gsap.timeline({ scrollTrigger: { trigger: section, start: 'top 65%' } })
      .set(q('.buy__visual'), { opacity: 1 })
      .fromTo(q('.buy__shoe-rise'),
        { y: '22vh', rotation: 7, scale: 0.95 },
        { y: 0, rotation: 0, scale: 1, duration: DUR.slow, ease: EASE_OUT })
      .call(() => float.play());

    /* Background word drifts sideways across the section's scroll range */
    gsap.fromTo(q('.buy__bgword'), { xPercent: -56 }, {
      xPercent: -44,
      ease: 'none',
      scrollTrigger: {
        trigger: section,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.8,
      },
    });


    return () => {
      motionOn = false;
      float.kill();
    };
  });
}
