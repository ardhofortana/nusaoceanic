// Small progressive enhancements. The page works without this file:
// links still scroll, the FAQ still opens, the header is simply solid.

// Fallback when the form cannot send: WhatsApp (no email address is shown on the site)
const FALLBACK = 'message us on WhatsApp (see the details beside this form)';

/* Header: clear at the very top, frosted glass as soon as the page scrolls */
function initHeader() {
  const header = document.querySelector<HTMLElement>('.site-header');
  if (!header) return;
  let queued = false;
  const update = () => {
    queued = false;
    header.toggleAttribute('data-scrolled', window.scrollY > 8);
  };
  window.addEventListener('scroll', () => {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
}

/* Mobile menu: labelled button, Escape closes, focus returns to the button */
function initMenu() {
  const btn = document.querySelector<HTMLButtonElement>('.menu-btn');
  const sheet = document.getElementById('mobile-menu');
  if (!btn || !sheet) return;
  const root = document.documentElement;

  const focusables = () =>
    [btn, ...sheet.querySelectorAll<HTMLElement>('a[href]')];

  const open = () => {
    sheet.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    root.classList.add('menu-open');
    sheet.querySelector<HTMLElement>('a')?.focus();
  };
  const close = (returnFocus = true) => {
    sheet.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    root.classList.remove('menu-open');
    if (returnFocus) btn.focus();
  };

  btn.addEventListener('click', () => (sheet.hidden ? open() : close()));
  sheet.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('a')) close(false);
  });
  document.addEventListener('keydown', (e) => {
    if (sheet.hidden) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'Tab') {
      const items = focusables();
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
  window.matchMedia('(min-width: 68rem)').addEventListener('change', (e) => {
    if (e.matches && !sheet.hidden) close(false);
  });
}

/* Inquiry form: validation, sending, success and error states */
function initForm() {
  const form = document.querySelector<HTMLFormElement>('#inquiry-form');
  const done = document.getElementById('inquiry-done');
  if (!form || !done) return;
  const status = form.querySelector<HTMLElement>('.form__status')!;
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const boxes = [...form.querySelectorAll<HTMLInputElement>('input[name="products[]"]')];
  const boxError = document.getElementById('products-error')!;
  const endpoint = form.dataset.endpoint ?? '';

  const setStatus = (state: '' | 'sending' | 'error', text: string) => {
    status.dataset.state = state;
    status.textContent = text;
  };

  const checkBoxes = () => {
    const ok = boxes.some((b) => b.checked);
    boxes[0].setCustomValidity(ok ? '' : 'Choose at least one product.');
    boxError.hidden = ok;
    boxes.forEach((b) => b.setAttribute('aria-invalid', String(!ok)));
    return ok;
  };

  form.addEventListener('input', (e) => {
    const el = e.target as HTMLInputElement;
    if (el.name === 'products[]') checkBoxes();
    else if (el.getAttribute('aria-invalid') === 'true' && el.checkValidity()) el.removeAttribute('aria-invalid');
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus('', '');
    checkBoxes();
    const fields = [...form.querySelectorAll<HTMLInputElement>('input, select, textarea')];
    fields.forEach((f) => {
      if (f.name !== 'products[]' && f.name !== '_gotcha') {
        if (f.checkValidity()) f.removeAttribute('aria-invalid');
        else f.setAttribute('aria-invalid', 'true');
      }
    });
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const data = new FormData(form);
    data.set('_e', String(Math.round(performance.now()))); // time on page, for the server's spam check
    // Honeypot filled: almost certainly a bot. Show success, send nothing.
    if (String(data.get('_gotcha') ?? '').trim()) return showDone();

    if (!endpoint) {
      setStatus('error', `This form is not connected yet. Please ${FALLBACK}.`);
      return;
    }

    submit.disabled = true;
    submit.textContent = 'Sending…';
    setStatus('sending', 'Sending your inquiry…');
    try {
      const res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) {
        let msg = '';
        try { msg = (await res.json()).error ?? ''; } catch { /* not JSON */ }
        throw new Error(msg);
      }
      showDone();
    } catch (err) {
      const msg = err instanceof Error && err.message ? err.message : `We could not send your inquiry. Please try again, or ${FALLBACK}.`;
      setStatus('error', msg);
      submit.disabled = false;
      submit.textContent = 'Send inquiry';
    }
  });

  function showDone() {
    form!.hidden = true;
    done!.hidden = false;
    done!.focus();
  }
}

/* Product carousel: arrow buttons appear only when the cards overflow */
function initCarousels() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((root) => {
    const track = root.querySelector<HTMLElement>('[data-carousel-track]');
    const bar = root.querySelector<HTMLElement>('[data-carousel-controls]');
    if (!track || !bar) return;
    const [prev, next] = [...bar.querySelectorAll<HTMLButtonElement>('button')];

    const update = () => {
      const overflow = track.scrollWidth > track.clientWidth + 2;
      bar.hidden = !overflow;
      prev.disabled = track.scrollLeft <= 2;
      next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
    };
    const step = () => {
      const card = track.querySelector<HTMLElement>('li');
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      return card ? card.getBoundingClientRect().width + gap : track.clientWidth;
    };
    bar.addEventListener('click', (e) => {
      const btn = (e.target as HTMLElement).closest('button');
      if (!btn) return;
      track.scrollBy({ left: step() * Number(btn.dataset.dir), behavior: reduce.matches ? 'auto' : 'smooth' });
    });
    track.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(track);
    update();
  });
}

/* Load Cloudflare Turnstile only when the form comes near the screen */
function initTurnstile() {
  const widget = document.querySelector('.cf-turnstile');
  if (!widget) return;
  const io = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
      s.async = true;
      s.defer = true;
      document.head.appendChild(s);
    },
    { rootMargin: '600px 0px' },
  );
  io.observe(widget);
}

/* ---------- Motion (owner request: smooth, minimal, elegant) ---------- */
// html.motion-ok is set in <head> unless the visitor prefers reduced motion.
const motionOK = () => document.documentElement.classList.contains('motion-ok');
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

/* Scroll reveal: one short rise-and-fade, once per element */
function initReveal() {
  if (!motionOK()) return;
  document.documentElement.classList.add('reveal-live');
  // Position check on scroll (not IntersectionObserver alone), so elements that a
  // fast scroll or an anchor jump skips past are shown too.
  const pending = new Set(document.querySelectorAll<HTMLElement>('[data-reveal], [data-reveal-line]'));
  let queued = false;
  const check = () => {
    queued = false;
    const bottom = window.innerHeight * 0.92;
    pending.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top < bottom && r.left < window.innerWidth && r.right > 0) {
        el.classList.add('is-in');
        pending.delete(el);
      }
    });
    if (!pending.size) {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    }
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(check); } };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue, { passive: true });
  // cards that sit off to the side in a carousel appear as they slide in
  document.querySelectorAll('[data-carousel-track]').forEach((t) => t.addEventListener('scroll', queue, { passive: true }));
  queue();
}

/* Hero: the photo drifts slower than the page (its entrance is CSS, in Hero.astro) */
function initHeroMotion() {
  const hero = document.querySelector<HTMLElement>('.hero');
  const media = hero?.querySelector<HTMLElement>('.hero__media');
  if (!hero || !media || !motionOK()) return;
  const wide = window.matchMedia('(min-width: 64rem)');
  let ticking = false;
  const update = () => {
    ticking = false;
    const y = window.scrollY;
    media.style.transform = wide.matches && y < hero.offsetHeight ? `translate3d(0, ${(y * 0.18).toFixed(1)}px, 0)` : '';
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  wide.addEventListener('change', update);
}

/* FAQ: answers open and close smoothly; the details element stays native */
function initFaqMotion() {
  if (!motionOK()) return;
  document.querySelectorAll<HTMLDetailsElement>('.faq__item').forEach((d) => {
    const summary = d.querySelector('summary');
    const body = d.querySelector<HTMLElement>('.faq__a');
    if (!summary || !body) return;
    let anim: Animation | null = null;
    summary.addEventListener('click', (e) => {
      e.preventDefault();
      anim?.cancel();
      if (d.open) {
        d.classList.add('is-closing');
        anim = body.animate(
          [{ height: `${body.offsetHeight}px`, opacity: 1 }, { height: '0px', opacity: 0 }],
          { duration: 320, easing: EASE },
        );
        anim.onfinish = () => { d.open = false; d.classList.remove('is-closing'); anim = null; };
      } else {
        d.open = true;
        anim = body.animate(
          [{ height: '0px', opacity: 0 }, { height: `${body.offsetHeight}px`, opacity: 1 }],
          { duration: 460, easing: EASE },
        );
        anim.onfinish = () => { anim = null; };
      }
    });
  });
}

/* WebGL backgrounds: Three.js loads only when such a section comes near */
function initSea() {
  const hosts = document.querySelectorAll<HTMLElement>('[data-sea]');
  if (!hosts.length || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      import('./sea-gl')
        .then((m) => m.mountSea(e.target as HTMLElement))
        .catch(() => { /* the CSS background stays */ });
    }),
    { rootMargin: '600px 0px' },
  );
  hosts.forEach((h) => io.observe(h));
}

initHeader();
initMenu();
initForm();
initCarousels();
initTurnstile();
initReveal();
initHeroMotion();
initFaqMotion();
initSea();
