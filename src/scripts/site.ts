// Small progressive enhancements. The page works without this file:
// links still scroll, the FAQ still opens, the header is simply solid.

const SALES_EMAIL = 'sales@nusaoceanic.com';

/* Header: transparent over the hero photo, solid once the hero is passed */
function initHeader() {
  const header = document.querySelector<HTMLElement>('.site-header');
  const hero = document.getElementById('top');
  if (!header || !hero || !header.hasAttribute('data-over-hero')) return;
  const io = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        header.setAttribute('data-over-hero', '');
        header.removeAttribute('data-floating');
      } else {
        header.removeAttribute('data-over-hero');
        header.setAttribute('data-floating', '');
      }
    },
    { rootMargin: `-${header.offsetHeight}px 0px 0px 0px` },
  );
  io.observe(hero);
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
  const boxes = [...form.querySelectorAll<HTMLInputElement>('input[name="products"]')];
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
    if (el.name === 'products') checkBoxes();
    else if (el.getAttribute('aria-invalid') === 'true' && el.checkValidity()) el.removeAttribute('aria-invalid');
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    setStatus('', '');
    checkBoxes();
    const fields = [...form.querySelectorAll<HTMLInputElement>('input, select, textarea')];
    fields.forEach((f) => {
      if (f.name !== 'products' && f.name !== '_gotcha') {
        if (f.checkValidity()) f.removeAttribute('aria-invalid');
        else f.setAttribute('aria-invalid', 'true');
      }
    });
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const data = new FormData(form);
    // Honeypot filled: almost certainly a bot. Show success, send nothing.
    if (String(data.get('_gotcha') ?? '').trim()) return showDone();

    if (!endpoint) {
      setStatus('error', `This form is not connected yet. Please email ${SALES_EMAIL} with your inquiry.`);
      return;
    }

    submit.disabled = true;
    submit.textContent = 'Sending…';
    setStatus('sending', 'Sending your inquiry…');
    try {
      const res = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      showDone();
    } catch {
      setStatus('error', `We could not send your inquiry. Please try again, or email ${SALES_EMAIL}.`);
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

initHeader();
initMenu();
initForm();
initCarousels();
initTurnstile();
