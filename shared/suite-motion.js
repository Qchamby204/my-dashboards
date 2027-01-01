/* Suite motion: the page move between apps, so the suite feels like one app.
   Each app opts in with shared/suite-motion.css and this script, both in <head>; the
   browser's cross-document view transition does the work, and a browser without it
   simply opens the next page. This script only picks the direction before the first
   frame: Atlas opens an app (it grows out of the map), an app closes back to Atlas,
   and one app slides into another (Back slides the other way, because the direction
   comes from the two pages, not from the button). It never reads or writes records;
   the one thing it keeps is the page you just left, for a few seconds, in sessionStorage. */
(() => {
  'use strict';
  if (window.SuiteMotion) return;
  const root = document.documentElement;
  // The everyday apps first. A slide goes right for a later app and left for an earlier one.
  const ORDER = ['index', 'life-ledger', 'meridian', 'workout-forge', 'communication-trainer', 'the-hourglass', 'the-chef', 'the-library', 'the-herald', 'united-way', 'biz-for-climate'];
  const KEY = 'suite:motion:v1';
  const slug = href => {
    try {
      const url = new URL(href, location.href);
      if (url.origin !== location.origin) return null;
      const m = url.pathname.match(/([a-z0-9-]+)\.html$/i);
      return m ? m[1].toLowerCase() : /\/$/.test(url.pathname) ? 'index' : null;
    } catch { return null; }
  };
  const here = slug(location.href);

  function kind(from, to) {
    if (!from || !to || from === to) return 'fade';
    if (from === 'index') return 'open';
    if (to === 'index') return 'close';
    const a = ORDER.indexOf(from), b = ORDER.indexOf(to);
    return a < 0 || b < 0 || b > a ? 'next' : 'prev';
  }

  // Where did we come from? The Navigation API knows, back and forward included.
  // Otherwise the last page's note, then the referrer.
  function origin() {
    const act = window.navigation?.activation;
    const known = act?.from?.url;
    if (known) return slug(known);
    try {
      const note = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      sessionStorage.removeItem(KEY);
      if (note && note.to === here && Date.now() - note.at < 10000) return note.from;
    } catch {}
    return document.referrer ? slug(document.referrer) : null;
  }
  let from = origin(), revealed = false;
  root.dataset.suiteMove = kind(from, here);
  // ?motion=slow plays every move ten times slower (?motion=30, thirty times) until
  // ?motion=normal, to look at it closely.
  let slow = 0;
  try {
    const want = new URLSearchParams(location.search).get('motion');
    if (want === 'normal') sessionStorage.removeItem(KEY + ':slow');
    else if (want) { const f = want === 'slow' ? 10 : Math.min(60, Math.max(2, +want || 0)); if (f) sessionStorage.setItem(KEY + ':slow', String(f)); }
    slow = +sessionStorage.getItem(KEY + ':slow') || 0;
    if (slow) root.style.setProperty('--suite-move-slow', String(slow));
  } catch {}

  // A cancelled transition (a reload, a page restored from cache) is harmless; settle it quietly.
  const settle = vt => { if (vt) for (const p of [vt.ready, vt.finished, vt.updateCallbackDone]) p?.catch(() => {}); };
  const note = to => { try { sessionStorage.setItem(KEY, JSON.stringify({from: here, to, at: Date.now()})); } catch {} };

  addEventListener('pagereveal', e => {
    settle(e.viewTransition);
    // A page restored from the back/forward cache keeps its old direction; work it out again.
    if (revealed) { from = origin(); root.dataset.suiteMove = kind(from, here); }
    revealed = true;
    if (!e.viewTransition) return;
    // A page opening itself again (an update) or arriving from outside the suite just appears,
    // and so does every page in an automated test browser, unless ?motion=slow asked to watch.
    const automated = navigator.webdriver === true && !slow;
    if (!from || from === here || automated) e.viewTransition.skipTransition();
  });
  addEventListener('pageswap', e => {
    settle(e.viewTransition);
    const to = slug(e.activation?.entry?.url || '');
    if (to) note(to);
    if (e.viewTransition && (!to || to === here)) e.viewTransition.skipTransition();
  });
  // Browsers without pageswap still leave a note from the link that was tapped.
  addEventListener('click', e => {
    const link = e.target.closest?.('a[href]');
    if (!link || link.target === '_blank') return;
    const to = slug(link.href);
    if (to && to !== here) note(to);
  });

  window.SuiteMotion = Object.freeze({kind, here, get from() { return from; }});
})();
