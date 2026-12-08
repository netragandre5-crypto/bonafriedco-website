/* ==========================================================================
   BonaFried Co. — student project website
   Vanilla JavaScript, no build step. Sections:
   1 Helpers · 2 Smooth scroll · 3 Loader · 4 Scroll effects · 5 Navigation
   6 Reveal & counters · 7 Hero pointer effects · 8 Opening hours · 9 Menu
   10 Gallery & lightbox · 11 Reviews marquee · 12 Form · 13 Floating UI
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- 1. HELPERS ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;
  const nav = $('#nav');

  /* ---------- 2. SMOOTH SCROLL (Lenis is optional; the page works without it) ---------- */
  let lenis = null;
  if (window.Lenis && !reduceMotion) {
    lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true });
    root.classList.add('has-lenis');
    const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }

  const lockScroll = (locked) => {
    document.body.classList.toggle('no-scroll', locked);
    if (lenis) (locked ? lenis.stop() : lenis.start());
  };

  const scrollToTarget = (target) => {
    const offset = -(nav ? nav.offsetHeight : 0) - 6;
    if (lenis) {
      lenis.scrollTo(target, { offset, duration: 1.3 });
    } else {
      const y = target.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  };

  // In-page links (#about, #menu …)
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href');
    if (id.length < 2) return;
    const target = document.getElementById(id.slice(1));
    if (!target) return;
    e.preventDefault();
    closeMenu();
    scrollToTarget(target);
    history.replaceState(null, '', id);
  });

  /* ---------- 3. LOADER ---------- */
  const finishLoading = () => {
    if (document.body.classList.contains('is-ready')) return;
    document.body.classList.remove('is-loading');
    document.body.classList.add('is-ready');
  };
  const minShow = new Promise((r) => setTimeout(r, reduceMotion ? 0 : 900));
  const loaded = new Promise((r) => {
    if (document.readyState === 'complete') r();
    else window.addEventListener('load', r, { once: true });
  });
  const maxWait = new Promise((r) => setTimeout(r, 2800));
  Promise.all([minShow, Promise.race([loaded, maxWait])]).then(finishLoading);

  /* ---------- 4. SCROLL EFFECTS (one rAF-throttled handler) ---------- */
  const progressBar = $('#progress');
  const toTop = $('#toTop');
  const stepsWrap = $('#stepsWrap');
  const stepsFill = $('#stepsFill');
  const parallaxEls = $$('[data-speed]');
  let ticking = false;

  const update = () => {
    ticking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;

    if (progressBar) progressBar.style.transform = `scaleX(${max > 0 ? clamp(y / max, 0, 1) : 0})`;
    if (nav) nav.classList.toggle('is-stuck', y > 40);
    if (toTop) toTop.classList.toggle('is-visible', y > 700);

    // "From brine to box" progress line fills as the section scrolls through
    if (stepsWrap && stepsFill) {
      const r = stepsWrap.getBoundingClientRect();
      const p = clamp((window.innerHeight * 0.75 - r.top) / (r.height + window.innerHeight * 0.15), 0, 1);
      stepsFill.style.transform = `scaleX(${p})`;
    }

    // Gentle parallax on decorative glows
    if (!reduceMotion) {
      parallaxEls.forEach((el) => {
        const r = el.getBoundingClientRect();
        const offset = r.top + r.height / 2 - window.innerHeight / 2;
        el.style.translate = `0 ${(offset * parseFloat(el.dataset.speed)).toFixed(1)}px`;
      });
    }
  };
  const requestUpdate = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  update();

  toTop?.addEventListener('click', () => {
    if (lenis) lenis.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  /* ---------- 5. NAVIGATION ---------- */
  const burger = $('#burger');
  const openMenu = () => { nav.classList.add('is-open'); burger.setAttribute('aria-expanded', 'true'); burger.setAttribute('aria-label', 'Close menu'); lockScroll(true); };
  function closeMenu() {
    if (!nav || !nav.classList.contains('is-open')) return;
    nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-label', 'Open menu'); lockScroll(false);
  }
  burger?.addEventListener('click', () => (nav.classList.contains('is-open') ? closeMenu() : openMenu()));
  window.addEventListener('resize', () => { if (window.innerWidth > 860) closeMenu(); });

  // Highlight the link of the section currently in view
  const sectionLinks = new Map($$('.nav__links a[href^="#"]').filter((a) => !a.classList.contains('btn')).map((a) => [a.getAttribute('href').slice(1), a]));
  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        sectionLinks.forEach((a) => a.classList.remove('is-active'));
        sectionLinks.get(en.target.id)?.classList.add('is-active');
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sectionLinks.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---------- 6. REVEAL ON SCROLL + COUNTERS ---------- */
  // Children of [data-stagger] reveal one after another
  $$('[data-stagger]').forEach((parent) => {
    Array.from(parent.children).forEach((child, i) => {
      if (!child.hasAttribute('data-reveal')) child.setAttribute('data-reveal', 'up');
      child.style.setProperty('--d', `${i * 90}ms`);
    });
  });
  $$('[data-reveal][data-delay]').forEach((el) => el.style.setProperty('--d', `${el.dataset.delay}ms`));

  const revealEls = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); obs.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-in'));
  }

  const runCounter = (el) => {
    const to = parseFloat(el.dataset.to);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    if (reduceMotion || Number.isNaN(to)) { el.textContent = to.toFixed(decimals); return; }
    const start = performance.now();
    const dur = 1500;
    const tick = (now) => {
      const t = clamp((now - start) / dur, 0, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (to * eased).toFixed(decimals);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const counters = $$('.count');
  if ('IntersectionObserver' in window) {
    const co = new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => { if (en.isIntersecting) { runCounter(en.target); obs.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach((c) => co.observe(c));
  }

  /* ---------- 7. POINTER EFFECTS (hero parallax, card tilt, magnetic buttons) ---------- */
  if (canHover && !reduceMotion) {
    const collage = $('#collage');
    const hero = $('#home');
    if (collage && hero) {
      hero.addEventListener('pointermove', (e) => {
        const r = hero.getBoundingClientRect();
        collage.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        collage.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
      hero.addEventListener('pointerleave', () => { collage.style.setProperty('--mx', 0); collage.style.setProperty('--my', 0); });
    }

    $$('[data-tilt]').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', `${(px * 7).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${(-py * 7).toFixed(2)}deg`);
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });

    $$('[data-magnetic]').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const y = (e.clientY - (r.top + r.height / 2)) * 0.3;
        btn.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  /* ---------- 8. OPENING HOURS (Mon closed · Tue–Sun 6:00 PM – 10:30 PM, India time) ---------- */
  const OPEN_MIN = 18 * 60;          // 6:00 PM
  const CLOSE_MIN = 22 * 60 + 30;    // 10:30 PM
  const CLOSED_DAY = 1;              // Monday (Sunday = 0)
  const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const nowInIndia = () => {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const get = (type) => parts.find((p) => p.type === type)?.value;
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
    return { day, minutes: parseInt(get('hour'), 10) * 60 + parseInt(get('minute'), 10) };
  };

  const getStatus = ({ day, minutes }) => {
    if (day !== CLOSED_DAY && minutes >= OPEN_MIN && minutes < CLOSE_MIN) {
      return { state: 'open', text: 'Open now · until 10:30 PM' };
    }
    if (day !== CLOSED_DAY && minutes < OPEN_MIN) {
      return { state: 'closed', text: 'Closed now · opens today at 6:00 PM' };
    }
    let next = (day + 1) % 7;
    if (next === CLOSED_DAY) next = (next + 1) % 7;
    const when = next === (day + 1) % 7 ? 'tomorrow' : DAY_NAMES[next];
    const prefix = day === CLOSED_DAY ? 'Closed on Mondays' : 'Closed now';
    return { state: 'closed', text: `${prefix} · opens ${when} at 6:00 PM` };
  };

  const paintStatus = () => {
    const now = nowInIndia();
    const s = getStatus(now);
    [['#openChip', '#openText'], ['#openChip2', '#openText2']].forEach(([chip, text]) => {
      const c = $(chip); const t = $(text);
      if (c && t) { c.dataset.state = s.state; t.textContent = s.text; }
    });
    $$('.hours tr').forEach((tr) => tr.classList.toggle('is-today', parseInt(tr.dataset.day, 10) === now.day));
  };
  paintStatus();
  setInterval(paintStatus, 60 * 1000);

  /* ---------- 9. MENU: filters + size/flavour price pickers ---------- */
  const filterBtns = $$('.filter');
  const cards = $$('#cards .card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;
      filterBtns.forEach((b) => { const on = b === btn; b.classList.toggle('is-active', on); b.setAttribute('aria-pressed', String(on)); });
      let i = 0;
      cards.forEach((card) => {
        const show = f === 'all' || card.dataset.cat === f;
        card.hidden = !show;
        card.classList.remove('pop');
        if (show) {
          card.style.setProperty('--pd', `${i * 70}ms`);
          void card.offsetWidth; // restart the animation
          card.classList.add('pop');
          i += 1;
        }
      });
    });
  });

  $$('.options').forEach((group) => {
    const priceEl = group.closest('.card__body')?.querySelector('.price__val');
    $$('.opt', group).forEach((opt) => {
      opt.addEventListener('click', () => {
        $$('.opt', group).forEach((o) => { const on = o === opt; o.classList.toggle('is-active', on); o.setAttribute('aria-pressed', String(on)); });
        if (priceEl) {
          priceEl.textContent = opt.dataset.price;
          priceEl.classList.remove('bump'); void priceEl.offsetWidth; priceEl.classList.add('bump');
        }
      });
    });
  });

  /* ---------- 10. GALLERY (drag / arrows) + LIGHTBOX ---------- */
  const track = $('#galTrack');
  const galBar = $('#galBar');
  const galItems = $$('.g-item');
  let dragMoved = false;

  if (track) {
    const updateBar = () => {
      const max = track.scrollWidth - track.clientWidth;
      const ratio = track.clientWidth / track.scrollWidth;
      if (galBar) {
        galBar.style.width = `${clamp(ratio * 100, 8, 100)}%`;
        galBar.style.transform = `translateX(${max > 0 ? (track.scrollLeft / max) * ((1 / ratio) - 1) * 100 : 0}%)`;
      }
    };
    track.addEventListener('scroll', updateBar, { passive: true });
    window.addEventListener('resize', updateBar);
    updateBar();

    const step = () => Math.max(260, track.clientWidth * 0.7);
    $('#galPrev')?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    $('#galNext')?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));

    // Mouse drag (touch screens already scroll natively)
    let down = false; let startX = 0; let startLeft = 0;
    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      down = true; dragMoved = false; startX = e.clientX; startLeft = track.scrollLeft;
    });
    window.addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 5) { dragMoved = true; track.classList.add('is-dragging'); }
      if (dragMoved) track.scrollLeft = startLeft - dx;
    });
    window.addEventListener('pointerup', () => { down = false; track.classList.remove('is-dragging'); });
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') track.scrollBy({ left: step(), behavior: 'smooth' });
      if (e.key === 'ArrowLeft') track.scrollBy({ left: -step(), behavior: 'smooth' });
    });
  }

  // Lightbox
  const lb = $('#lightbox');
  const lbImg = $('#lbImg');
  const lbCap = $('#lbCap');
  let lbList = [];
  let lbIndex = 0;
  let lastFocus = null;

  const showSlide = (i) => {
    lbIndex = (i + lbList.length) % lbList.length;
    const item = lbList[lbIndex];
    lbImg.classList.remove('swap');
    lbImg.src = item.src; lbImg.alt = item.alt;
    lbCap.textContent = item.cap;
    lbImg.style.animation = 'none'; void lbImg.offsetWidth; lbImg.style.animation = '';
  };
  const openLightbox = (list, index) => {
    lbList = list; lastFocus = document.activeElement;
    lb.classList.toggle('is-single', list.length < 2);
    lb.hidden = false; lockScroll(true); showSlide(index);
    $('#lbClose').focus();
  };
  const closeLightbox = () => {
    if (lb.hidden) return;
    lb.hidden = true; lockScroll(false); lbImg.removeAttribute('src');
    lastFocus?.focus?.();
  };

  const galleryList = galItems.map((btn) => {
    const img = $('img', btn);
    return { src: img.getAttribute('src'), alt: img.alt, cap: btn.dataset.cap || '' };
  });
  galItems.forEach((btn, i) => btn.addEventListener('click', () => { if (!dragMoved) openLightbox(galleryList, i); }));

  $('#openMenuCard')?.addEventListener('click', () => {
    openLightbox([{ src: 'assets/images/menu-card.jpg', alt: 'The printed BonaFried Co. menu card showing dips and sides, fried chicken, and the combo deal', cap: 'The printed menu card' }], 0);
  });

  $('#lbClose')?.addEventListener('click', closeLightbox);
  $('#lbPrev')?.addEventListener('click', () => showSlide(lbIndex - 1));
  $('#lbNext')?.addEventListener('click', () => showSlide(lbIndex + 1));
  lb?.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lb-fig')) closeLightbox(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeLightbox(); closeMenu(); closeNote(); }
    if (lb && !lb.hidden && lbList.length > 1) {
      if (e.key === 'ArrowRight') showSlide(lbIndex + 1);
      if (e.key === 'ArrowLeft') showSlide(lbIndex - 1);
    }
  });

  /* ---------- 11. MARQUEES (duplicate content so the loop is seamless) ---------- */
  const ribbonGroup = $('.ribbon__group');
  if (ribbonGroup && !reduceMotion) {
    const clone = ribbonGroup.cloneNode(true);
    ribbonGroup.parentNode.appendChild(clone);
    root.classList.add('marquees-on');
  }
  if (!reduceMotion) {
    $$('.marquee__row').forEach((row) => {
      Array.from(row.children).forEach((card) => {
        const c = card.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        row.appendChild(c);
      });
    });
  }

  /* ---------- 12. ENQUIRY FORM → WhatsApp (validated) ---------- */
  const form = $('#enquiryForm');
  if (form) {
    const nameEl = $('#fName'); const topicEl = $('#fTopic'); const msgEl = $('#fMsg');
    const eName = $('#eName'); const eMsg = $('#eMsg'); const counter = $('#msgCount');
    const ok = $('#formOk');
    const waNumber = form.dataset.wa;

    const setError = (field, el, text) => { field.closest('.field').classList.toggle('is-invalid', Boolean(text)); el.textContent = text; field.setAttribute('aria-invalid', String(Boolean(text))); };
    const validName = () => {
      const v = nameEl.value.trim();
      const msg = v.length < 2 ? 'Please enter your name (at least 2 characters).' : (/[<>]/.test(v) ? 'Please use letters and numbers only.' : '');
      setError(nameEl, eName, msg); return !msg;
    };
    const validMsg = () => {
      const v = msgEl.value.trim();
      const msg = v.length < 10 ? 'Please write at least 10 characters so the shop knows what you need.' : '';
      setError(msgEl, eMsg, msg); return !msg;
    };
    const buildMessage = () => `Hi BonaFried Co.! I'm ${nameEl.value.trim()}. (${topicEl.value}) ${msgEl.value.trim()}`;

    msgEl.addEventListener('input', () => { counter.textContent = msgEl.value.length; if (msgEl.closest('.field').classList.contains('is-invalid')) validMsg(); });
    nameEl.addEventListener('input', () => { if (nameEl.closest('.field').classList.contains('is-invalid')) validName(); });
    nameEl.addEventListener('blur', () => { if (nameEl.value) validName(); });
    msgEl.addEventListener('blur', () => { if (msgEl.value) validMsg(); });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const a = validName(); const b = validMsg();
      if (!a || !b) { (a ? msgEl : nameEl).focus(); ok.hidden = true; return; }
      const url = `https://wa.me/${waNumber}?text=${encodeURIComponent(buildMessage())}`;
      window.open(url, '_blank', 'noopener');
      ok.hidden = false;
    });

    $('#copyMsg')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      try { await navigator.clipboard.writeText(buildMessage()); btn.textContent = 'copied ✓'; }
      catch { btn.textContent = 'select and copy the text from the box above'; }
    });
  }

  /* ---------- 13. FLOATING UI: student-project sticker ---------- */
  const noteBtn = $('#fabNoteBtn');
  const notePop = $('#fabNotePop');
  function closeNote() { if (notePop && !notePop.hidden) { notePop.hidden = true; noteBtn.setAttribute('aria-expanded', 'false'); } }
  noteBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = notePop.hidden;
    notePop.hidden = !open; noteBtn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('#fabNote')) closeNote(); });
})();
