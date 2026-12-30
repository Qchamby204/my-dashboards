/* Communicator motion. Decorative layer only (page changes and save feedback; the pictures come from communicator-space.js): it reads the rendered page and never
   touches practice records. Everything it adds is aria-hidden and pointer-transparent,
   pauses when the page is hidden, and holds still under reduced motion.
   Shares its engine with shared/hud-core.js. */
(() => {
  'use strict';
  const root = document.documentElement;
  if (!root || root.dataset?.atlasApp !== 'communication-trainer' || !window.AtlasHUDCore || window.CommunicatorHUD) return;
  window.CommunicatorHUD = {};

  const hud = window.AtlasHUDCore.engine({title: 'Communicator', accentVars: ['--neo-accent']});
  const {still, startExtras, burstAt} = hud;

  /* ── Re-attach after every render ────────────────────────────────────────── */
  let pending = 0, mutating = false, lastView = '';
  function decorate() {
    pending = 0; mutating = true;
    try {
      const main = document.getElementById('main');
      const view = main?.firstElementChild?.className || '';
      if (lastView && view !== lastView && main && !still() && !document.documentElement.classList.contains('hud-native')) {
        main.classList.remove('hud-scan-in'); void main.offsetWidth; main.classList.add('hud-scan-in');
        setTimeout(() => main.classList.remove('hud-scan-in'), 620);
      }
      lastView = view;
    } finally { mutating = false; }
  }
  const schedule = () => { if (!pending) pending = requestAnimationFrame(decorate); };
  function watchApp(app) {
    new MutationObserver(records => {
      if (mutating) return;
      for (const r of records) {
        if (r.addedNodes.length) { schedule(); break; }
      }
    }).observe(app, {childList: true, subtree: true});
    window.addEventListener('resize', schedule);
    if (window.ResizeObserver) new ResizeObserver(schedule).observe(document.body);
  }

  /* ── Logging feedback: a shockwave from the control you pressed ──────────── */
  document.addEventListener('click', e => {
    const control = e.target.closest?.('#main :is(.btn,button.check)');
    if (!control || control.getAttribute('aria-pressed') === 'true') return;
    const text = (control.textContent + ' ' + (control.getAttribute('aria-label') || '')).trim().toLowerCase();
    if (control.matches('button.check')) burstAt(control, 'Lesson complete');
    else if (/^(save|complete|finish|mark|done)\b/.test(text)) burstAt(control, 'Saved');
  }, true);

  // The header is clear at the top of a page and tinted once the page moves under it.
  const moved = () => { root.toggleAttribute('data-moved', scrollY > 8); };
  addEventListener('scroll', moved, {passive: true});

  // Late styles can move the page tabs without resizing them, so measure once more when everything is in.
  addEventListener('load', () => window.AtlasPageNavigation?.reconcile(), {once: true});

  function init() {
    moved();
    root.classList.add('hud-on');
    startExtras();
    // Pages sweep in, cards build in, figures decode, bars fill (shared/hud-core.js).
    hud.native({scope: 'main', bars: '.bar i,.cg-dims i'});
    const app = document.getElementById('main');
    if (app) { watchApp(app); schedule(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true}); else init();
})();
