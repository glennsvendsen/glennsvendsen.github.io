/* Notes: the "Lately" list in the hero and the /notes/ page. Posts come from the notes Worker
   (notes-worker/), fetched once per visit. If it is slow, down or empty, nothing shows and the page is as before. */
(() => {
  const site = window.site || { lang: () => 'en', tr: (k, e) => e, onLang: () => {}, reduceMotion: true };
  const { tr } = site;
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  const API = local ? 'http://localhost:8788' : 'https://notes.glennsvendsen.com';
  const lately = document.querySelector('.lately');
  const book = document.querySelector('#notebook');
  if (!lately && !book) return;

  /* ── fetching ─────────────────────────────── */
  const get = async (path) => {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 4000);   // a slow service never holds the page up
    try {
      const res = await fetch(API + path, { signal: ctrl.signal, cache: 'no-cache' });   // always ask; the Worker's edge cache keeps it cheap
      if (!res.ok) throw new Error(res.status);
      return await res.json();
    } finally { clearTimeout(t); }
  };
  // Asked fresh on every page load, so an edit shows up on the next reload (the Worker's edge cache keeps it cheap).
  const firstPage = () => get('/posts?limit=20');
  try { sessionStorage.removeItem('notes'); } catch (e) { /* ignore */ }   // the old 5-minute copy

  /* ── small helpers ────────────────────────── */
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const textOf = (html) => { const d = document.createElement('div'); d.innerHTML = html; return d.textContent.replace(/\s+/g, ' ').trim(); };
  const short = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
  const titleOf = (p) => p.title || short(textOf(p.html), 56) || `${tr('n.photos', 'Photos')} (${p.images.length})`;
  const fmtDate = (iso, withYear) => {
    const d = new Date(iso);
    const year = withYear || d.getFullYear() !== new Date().getFullYear();
    return d.toLocaleDateString(site.lang() === 'no' ? 'nb-NO' : 'en-GB', { day: 'numeric', month: 'short', ...(year ? { year: 'numeric' } : {}) }).replace('.', '');
  };
  const isNew = (iso) => Date.now() - new Date(iso) < 7 * 864e5;
  const imgSrc = (key) => `${API}/img/${key.split('/').map(encodeURIComponent).join('/')}`;
  const langLabel = (p) => {
    if (p.lang === 'no' && site.lang() !== 'no') return 'In Norwegian';
    if (p.lang === 'en' && site.lang() === 'no') return 'På engelsk';
    return '';
  };

  /* ── "Lately" in the hero ─────────────────── */
  const BULLET = '<svg class="lately-bullet" viewBox="0 0 12 12" aria-hidden="true"><path pathLength="1" d="M3.2 6.6C3.6 4.2 7.6 3.4 8.8 5.6C9.8 7.8 6.2 9.4 4.4 8.2C3.4 7.5 3.6 6 5 5.5"/></svg>';
  const UNDER = '<svg class="lately-under" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M1 4.2C18 2.4 40 5 62 3.4S90 2.8 99 4"/></svg>';

  const renderLately = (posts) => {
    const list = lately.querySelector('.lately-list');
    list.replaceChildren(...posts.slice(0, 3).map((p, i) => {
      const li = el('li', isNew(p.date) ? 'is-new' : '');
      li.style.setProperty('--i', i);
      li.innerHTML = `<a href="notes/#${encodeURIComponent(p.slug)}">${BULLET}<span class="lately-text">${esc(titleOf(p))}${UNDER}</span>` +
        `<time class="mono" datetime="${esc(p.date)}">${esc(fmtDate(p.date))}</time></a>`;
      return li;
    }));
  };

  if (lately) {
    firstPage().then(({ posts }) => {
      if (!posts || !posts.length) return;
      renderLately(posts);
      site.onLang(() => renderLately(posts));
      lately.hidden = false;
      // Written in after the signature (once per session, like it); straight away if that is already done.
      const sig = document.querySelector('.signature--hero');
      const go = () => requestAnimationFrame(() => lately.classList.add('is-in'));
      if (site.reduceMotion || !sig || sig.classList.contains('is-written')) { lately.classList.add('is-in', 'no-anim'); return; }
      const mo = new MutationObserver(() => { if (sig.classList.contains('is-written')) { mo.disconnect(); go(); } });
      mo.observe(sig, { attributes: true, attributeFilter: ['class'] });
    }).catch(() => { /* stays hidden */ });
  }

  if (!book) return;

  /* ── the lightbox ──────────────────────────── */
  let lightbox = null;
  const openLightbox = (images, start) => {
    if (!lightbox) {
      lightbox = el('dialog', 'lightbox');
      lightbox.innerHTML = `<figure><img alt=""><figcaption class="mono"></figcaption></figure>
        <button type="button" class="lb-btn lb-prev" aria-label="Previous photo">←</button>
        <button type="button" class="lb-btn lb-next" aria-label="Next photo">→</button>
        <button type="button" class="lb-btn lb-close" aria-label="Close">✕</button>`;
      document.body.append(lightbox);
      lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.close(); });
      lightbox.querySelector('.lb-close').onclick = () => lightbox.close();
      lightbox.querySelector('.lb-prev').onclick = () => lightbox.step(-1);
      lightbox.querySelector('.lb-next').onclick = () => lightbox.step(1);
      lightbox.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') lightbox.step(-1);
        if (e.key === 'ArrowRight') lightbox.step(1);
      });
    }
    let i = start;
    const show = () => {
      const im = images[i];
      const img = lightbox.querySelector('img');
      img.src = imgSrc(im.key); img.alt = im.alt || ''; img.width = im.w; img.height = im.h;
      lightbox.querySelector('figcaption').textContent = `${im.alt ? `${im.alt} · ` : ''}${i + 1}/${images.length}`;
      lightbox.querySelector('.lb-prev').hidden = images.length < 2;
      lightbox.querySelector('.lb-next').hidden = images.length < 2;
    };
    lightbox.step = (d) => { i = (i + d + images.length) % images.length; show(); };
    lightbox.querySelector('.lb-prev').setAttribute('aria-label', tr('n.prev', 'Previous photo'));
    lightbox.querySelector('.lb-next').setAttribute('aria-label', tr('n.next', 'Next photo'));
    lightbox.querySelector('.lb-close').setAttribute('aria-label', tr('n.close', 'Close'));
    show();
    lightbox.showModal();
  };

  /* ── the contact sheet: one big print, the roll of film below ── */
  // Photo corners hold the print down; a rose grease-pencil loop marks the chosen frame on the film.
  const CORNERS = '<span class="corner c-tl"></span><span class="corner c-tr"></span><span class="corner c-bl"></span><span class="corner c-br"></span>';
  const MARK = '<svg class="proof-mark" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" vector-effect="non-scaling-stroke" ' +
    'd="M14 40C4 22 34 4 64 6C92 8 102 30 88 46C74 60 30 60 12 46C4 38 10 22 28 13"/></svg>';
  const pad2 = (n) => String(n).padStart(2, '0');

  const proof = (images) => {
    const wrap = el('figure', `proof${images.length < 2 ? ' proof--single' : ''}`);
    wrap.style.setProperty('--tall', Math.max(...images.map((im) => (im.h || 3) / (im.w || 4))).toFixed(3));
    const stage = el('ul', 'proof-stage');
    stage.setAttribute('aria-label', tr('n.photosLabel', 'Photos'));
    images.forEach((im, i) => {
      const li = el('li', 'proof-frame');
      li.innerHTML = `<button type="button" class="proof-print" aria-label="${esc(tr('n.open', 'Open photo') + (im.alt ? `: ${im.alt}` : ''))}">` +
        `<img src="${imgSrc(im.key)}" alt="${esc(im.alt)}" width="${im.w}" height="${im.h}" loading="${i ? 'lazy' : 'eager'}" decoding="async">${CORNERS}</button>`;
      li.querySelector('button').onclick = () => openLightbox(images, i);
      stage.append(li);
    });
    const note = el('figcaption', 'proof-note');
    wrap.append(stage);

    const frames = [...stage.children];
    const develop = (li) => li.classList.add('is-developed');
    if (images.length < 2) {
      note.textContent = images[0].alt || '';
      if (note.textContent) wrap.append(note);
      if (site.reduceMotion) develop(frames[0]);
      else new IntersectionObserver((en, o) => { if (en[0].isIntersecting) { develop(frames[0]); o.disconnect(); } }, { threshold: 0.5 }).observe(frames[0]);
      return wrap;
    }

    // The film: every frame as a small positive on a dark strip with sprocket holes and edge numbers.
    stage.tabIndex = 0;
    const film = el('div', 'proof-film');
    film.innerHTML = `<button type="button" class="proof-btn" data-d="-1" aria-label="${esc(tr('n.prev', 'Previous photo'))}">←</button>` +
      `<div class="proof-roll"><ol class="proof-strip">${images.map((im, i) =>
        `<li><button type="button" class="proof-thumb" data-i="${i}" aria-label="${i + 1} / ${images.length}${im.alt ? `: ${esc(im.alt)}` : ''}">` +
        `<img src="${imgSrc(im.key)}" alt="" width="${im.w}" height="${im.h}" loading="lazy" decoding="async"></button>` +
        `<span class="proof-no mono" aria-hidden="true">▸${i + 1}A</span></li>`).join('')}</ol>${MARK}</div>` +
      `<button type="button" class="proof-btn" data-d="1" aria-label="${esc(tr('n.next', 'Next photo'))}">→</button>` +
      `<span class="proof-count mono" aria-live="polite"></span>`;
    wrap.append(film, note);
    const roll = film.querySelector('.proof-roll');
    const thumbs = [...film.querySelectorAll('.proof-thumb')];
    const mark = film.querySelector('.proof-mark');
    const count = film.querySelector('.proof-count');

    let cur = -1;
    const select = (i) => {
      if (i === cur) return;
      cur = i;
      thumbs.forEach((t, k) => t.toggleAttribute('aria-current', k === i));
      count.innerHTML = `${pad2(i + 1)}<span> / ${pad2(images.length)}</span>`;
      note.textContent = images[i].alt || '';
      develop(frames[i]);
      // The loop is drawn again around the new frame.
      place();
      mark.classList.remove('is-drawn'); void mark.offsetWidth; mark.classList.add('is-drawn');
    };
    // The loop sits a little outside the thumbnail, and the roll keeps the chosen frame in the middle.
    const place = () => {
      const t = thumbs[cur];
      mark.style.left = `${t.offsetLeft - t.offsetWidth * 0.22}px`;
      mark.style.top = `${t.offsetTop - t.offsetHeight * 0.24}px`;
      mark.style.width = `${t.offsetWidth * 1.44}px`;
      mark.style.height = `${t.offsetHeight * 1.48}px`;
      roll.scrollTo({ left: t.offsetLeft - (roll.clientWidth - t.offsetWidth) / 2, behavior: site.reduceMotion ? 'auto' : 'smooth' });
    };
    const go = (i) => {
      i = Math.max(0, Math.min(images.length - 1, i));
      stage.scrollTo({ left: frames[i].offsetLeft - frames[0].offsetLeft, behavior: site.reduceMotion ? 'auto' : 'smooth' });
      select(i);
    };
    film.addEventListener('click', (e) => {
      const t = e.target.closest('.proof-thumb'); if (t) return go(Number(t.dataset.i));
      const b = e.target.closest('[data-d]'); if (b) go(cur + Number(b.dataset.d));
    });
    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); go(cur + (e.key === 'ArrowLeft' ? -1 : 1)); }
    });
    // Swiping the big print: whichever frame is mostly in view becomes the chosen one.
    let st = 0;
    stage.addEventListener('scroll', () => {
      clearTimeout(st);
      st = setTimeout(() => select(Math.round(stage.scrollLeft / Math.max(stage.clientWidth, 1))), 90);
    }, { passive: true });
    select(0);
    new ResizeObserver(place).observe(roll);   // again once it is in the page and has a size
    return wrap;
  };

  /* ── the notebook (/notes/) ───────────────── */
  const entry = (p) => {
    // A short note with photos is shown as a post: the line needs the room a taped card doesn't have.
    const kind = p.kind === 'note' && p.images.length ? 'post' : p.kind;
    const a = el('article', `entry entry--${kind}${isNew(p.date) ? ' is-new' : ''}`);
    a.id = p.slug;
    if (p.lang !== 'both') a.lang = p.lang === 'no' ? 'nb' : 'en';
    const label = langLabel(p);
    a.innerHTML = `<p class="entry-meta mono"><time datetime="${esc(p.date)}">${esc(fmtDate(p.date, true))}</time>` +
      (label ? `<span class="entry-lang">${label}</span>` : '') +
      `<a class="entry-link" href="#${encodeURIComponent(p.slug)}">${esc(tr('n.link', 'Link'))}</a>` +
      `<button type="button" class="entry-share">${esc(tr('n.share', 'Share'))}</button></p>` +
      (p.title ? `<h2 class="entry-title">${esc(p.title)}</h2>` : '') +
      (p.html ? `<div class="entry-body">${p.html}</div>` : '');   // html is built from escaped text by the Worker
    // A drop cap opens a longer post (a few short lines don't need one).
    if (kind === 'post' && /^<p>/.test(p.html || '') && textOf(p.html).length > 280) a.classList.add('has-initial');
    if (p.images.length) a.append(proof(p.images));
    a.querySelector('.entry-share').onclick = async (e) => {
      const url = `${API}/p/${encodeURIComponent(p.slug)}`;
      try {
        if (navigator.share) await navigator.share({ title: titleOf(p), url });
        else { await navigator.clipboard.writeText(url); e.target.textContent = tr('n.copied', 'Link copied'); }
      } catch (err) { /* cancelled */ }
    };
    return a;
  };

  const list = book.querySelector('.notebook-list');
  const status = book.querySelector('.notebook-status');
  const more = book.querySelector('.notebook-more');
  const back = book.querySelector('.notebook-back');
  let posts = [];
  let hasMore = false;

  const render = () => {
    const slug = decodeURIComponent(location.hash.slice(1));
    const one = slug && posts.find((p) => p.slug === slug);
    list.replaceChildren(...(one ? [one] : posts).map(entry));
    back.hidden = !one;
    more.hidden = !!one || !hasMore;
    status.hidden = posts.length > 0;
    if (!posts.length) status.textContent = tr('n.empty', 'Nothing here yet.');
    if (one) window.scrollTo({ top: 0 });
  };

  const showOne = async () => {
    const slug = decodeURIComponent(location.hash.slice(1));
    if (slug && !posts.some((p) => p.slug === slug)) {
      try { const { post } = await get(`/posts/${encodeURIComponent(slug)}`); posts.push(post); } catch (e) { /* not found: show all */ }
    }
    render();
  };

  firstPage().then((data) => {
    posts = data.posts || [];
    hasMore = !!data.more;
    showOne();
  }).catch(() => {
    status.textContent = tr('n.down', 'The notes could not be fetched right now. Try again in a while.');
  });

  window.addEventListener('hashchange', () => { if (posts.length) showOne(); });
  site.onLang(() => { if (posts.length) render(); });
  more.addEventListener('click', async () => {
    more.disabled = true;
    try {
      const data = await get(`/posts?limit=20&before=${encodeURIComponent(posts[posts.length - 1].date)}`);
      posts = posts.concat(data.posts);
      hasMore = !!data.more;
      render();
    } catch (e) { /* try again later */ }
    more.disabled = false;
  });
})();
