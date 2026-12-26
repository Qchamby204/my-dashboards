'use strict';
// From the Home Screen, iOS lays the page out one status bar too short and
// leaves a dead strip below it. When the shortfall is exactly that bar, use
// the whole screen. Everything in the game measures itself with innerHeight.
(() => {
  const real = Object.getOwnPropertyDescriptor(window, 'innerHeight')?.get;
  if (!real || !(navigator.standalone || window.matchMedia?.('(display-mode: standalone)').matches)) return;
  let bar = null;
  const inset = () => {
    if (bar) return bar;
    const probe = document.createElement('i');
    probe.style.cssText = 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top)';
    document.documentElement.append(probe);
    bar = parseFloat(getComputedStyle(probe).paddingTop) || 0;
    probe.remove();
    return bar;
  };
  const tall = () => {
    const h = real.call(window), gap = screen.height - h;
    return h > window.innerWidth && screen.height > screen.width && gap > 8 && gap <= inset() + 2 ? screen.height : h;
  };
  Object.defineProperty(window, 'innerHeight', {configurable:true, get:tall});
  const fit = () => {
    const h = tall(), on = h !== real.call(window), root = document.documentElement;
    root.classList.toggle('tallScreen', on);
    if (on) root.style.setProperty('--tall', h + 'px');
  };
  fit();
  window.addEventListener('resize', () => { bar = null; fit() }, true);
  window.addEventListener('pageshow', fit);
})();
(() => {
  const sw = navigator.serviceWorker;
  const script = new URL('sw.js', location.href).href;
  const active = () => sw?.controller?.scriptURL === script;
  // A script that fails to arrive usually means a release is landing now.
  let torn = false;
  document.addEventListener('error', e => { if (e.target?.tagName === 'SCRIPT') torn = true }, true);
  async function newer() {
    const reg = await sw.getRegistration(script);
    await new Promise(done => {
      setTimeout(done, 15000);
      sw.addEventListener('controllerchange', done, {once:true});
      reg?.update().then(r => { if (!(r || reg).installing && !(r || reg).waiting) setTimeout(done, 1500) }, done);
    });
  }
  // The newest release should be what opens. Look for it before the game
  // starts, wait briefly while it takes over, then load it once.
  async function freshen() {
    const reg = await sw.getRegistration(script);
    if (!reg) return false;
    let found = false;
    reg.addEventListener('updatefound', () => { found = true });
    const taken = new Promise(done => sw.addEventListener('controllerchange', () => done(true), {once:true}));
    const wait = ms => new Promise(done => setTimeout(() => done(false), ms));
    await Promise.race([reg.update().catch(() => {}), wait(4000)]);
    if (!found && !reg.installing && !reg.waiting) return false;
    const note = document.getElementById('launchNote');
    if (note) note.textContent = 'Getting the newest version…';
    if (await Promise.race([taken, wait(6000)])) return true;
    // A browser may hold the new worker back until the old one's downloads
    // end. Once it is ready, start clean instead of waiting for that.
    if (!reg.waiting) return false;
    await reg.unregister().catch(() => {});
    return true;
  }
  // Coming back to an app left open: offer the new version, never force it.
  sw?.addEventListener('message', e => { if (e.data?.type === 'wildfront-alive') e.ports[0]?.postMessage(1) });
  let ready = false, lastLook = Date.now();
  function offer() {
    if (!ready || document.getElementById('newRelease')) return;
    const b = document.createElement('button');
    b.id = 'newRelease'; b.type = 'button'; b.textContent = 'New version ready · Tap to update';
    b.onclick = () => {
      try { if (typeof S !== 'undefined' && S && typeof save === 'function') save() } catch {}
      location.reload();
    };
    document.body.append(b);
  }
  const serving = () => new Promise(done => {
    const line = new MessageChannel();
    line.port1.onmessage = e => done(String(e.data || ''));
    setTimeout(() => done(''), 1200);
    try { sw.controller.postMessage({type:'wildfront-version'}, [line.port2]) } catch { done('') }
  });
  async function look(force) {
    if (!sw || !navigator.onLine || !force && Date.now() - lastLook < 60000) return;
    lastLook = Date.now();
    try { await (await sw.getRegistration(script))?.update() } catch {}
  }
  const label = () => document.querySelector('meta[name=wildfront-version]')?.content || '';
  window.gameVersion = () => '<section class="offlineRow"><div><strong>Version</strong><small id="versionNote" role="status">' + label() +
    '</small></div><button type="button" class="btn small sea" onclick="gameUpdate()">Check for updates</button></section>';
  window.gameUpdate = async () => {
    const say = t => { const n = document.getElementById('versionNote'); if (n) n.textContent = t };
    if (!navigator.onLine) return say(label() + ' · You are offline');
    say('Checking…');
    await look(true);
    const reg = await sw?.getRegistration(script).catch(() => null);
    if (ready) return offer();
    if (reg?.installing || reg?.waiting) return say('Downloading the new version…');
    say(label() + ' · Up to date');
  };
  let progress = 0, state = 'checking', run = 0;
  function draw() {
    const action = document.getElementById('offlineAction');
    if (!action) return;
    const status = document.getElementById('offlineNote');
    action.disabled = ['checking', 'busy', 'ready'].includes(state);
    action.textContent = ({
      checking:'Checking…', online:'Download for offline play', ready:'Ready offline',
      busy:'Downloading · ' + progress + '%', storage:'Check again', retry:'Resume download'
    })[state];
    status.textContent = ({
      checking:'Checking this device.', online:'All islands and wildlings · about 261 MB',
      ready:'All eight islands are on this device. Export saves separately.',
      busy:'Keep Wildfront open until the download finishes.',
      storage:'Some files could not be saved. Free up space or allow website storage and try again.',
      retry:'The download stopped. Reconnect and resume to get the remaining files.'
    })[state];
  }
  function check(start) {
    if (state === 'busy') return draw();
    const id = ++run, channel = new MessageChannel();
    state = start ? 'busy' : 'checking';
    progress = 0;
    draw();
    let timer;
    function finish(result) {
      clearTimeout(timer);
      channel.port1.close();
      if (run !== id) return;
      state = result;
      draw();
    }
    function renewTimer() {
      clearTimeout(timer);
      timer = setTimeout(() => finish('retry'), start ? 120000 : 12000);
    }
    channel.port1.onmessage = e => finish(e.data);
    renewTimer();
    window.wildfrontProgress = n => { progress = n; renewTimer(); draw() };
    if (!active()) return finish('retry');
    sw.controller.postMessage({ type: start ? 'wildfront-install' : 'wildfront-check' }, [channel.port2]);
  }
  window.gameDownload = () => check(true);
  window.offlineControls = () => {
    setTimeout(() => check(false), 0);
    return '<section class="offlineRow"><div><strong>Offline play</strong><small id="offlineNote" role="status">Checking this device.</small></div><button type="button" class="btn small sea" id="offlineAction" onclick="gameDownload()" disabled>Checking…</button></section>';
  };
  const waitDOM = new Promise(resolve => document.addEventListener('DOMContentLoaded', resolve, {once:true}));
  async function launch() {
    const offline = !navigator.onLine;
    if (!sw) throw Error('Open Wildfront in Safari or another browser that supports web apps.');
    sw.addEventListener('message', event => {
      if (event.source?.scriptURL === script && event.data?.type === 'wildfront-progress' && state === 'busy')
        window.wildfrontProgress(event.data.percent);
    });
    if (!active()) {
      await sw.register(script, {scope:new URL('./', script).href, updateViaCache:'none'});
      if (!active()) await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(Error('Could not start the game. Check your connection and try again.')), 20000);
        const changed = () => {
          if (!active()) return;
          clearTimeout(timer);
          sw.removeEventListener('controllerchange', changed);
          resolve();
        };
        sw.addEventListener('controllerchange', changed);
        changed();
      });
    } else if (!offline && !new URL(location.href).searchParams.has('wf-fresh')) {
      if (await freshen().catch(() => false)) {
        const next = new URL(location.href);
        next.searchParams.set('wf-fresh', String(Date.now()));
        location.replace(next.href);
        return;
      }
    }
    await waitDOM;
    // A navigation already in flight when a new worker takes control can
    // still be running the old page. Retry it once, before boot reads a slot.
    const page = new URL(location.href);
    const retry = page.searchParams.has('wf-retry');
    // The page and the worker serving its files must be the same release.
    const mixed = !offline && await serving().then(v => !!v && /·/.test(label()) && !label().endsWith(v.slice(0, 7)));
    if (mixed && !retry) {
      page.searchParams.set('wf-retry', '1');
      location.replace(page.href);
      return;
    }
    if (torn || typeof boot !== 'function' || typeof trailRun === 'undefined' ||
        typeof routeReady === 'undefined' || typeof routeBoard === 'undefined' ||
        typeof routeRematch === 'undefined') {
      if (retry) throw Error('The game update is incomplete.');
      await newer();
      page.searchParams.set('wf-retry', '1');
      location.replace(page.href);
      return;
    }
    if (retry || page.searchParams.has('wf-fresh')) {
      page.searchParams.delete('wf-fresh');
      page.searchParams.delete('wf-retry');
      history.replaceState(history.state, '', page.href);
    }
    boot();
    try { sessionStorage.removeItem('wf.rescue') } catch {}
    sw.addEventListener('controllerchange', () => { ready = true; offer() });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) look() });
    window.addEventListener('pageshow', () => look());
    document.getElementById('launch').remove();
  }
  launch().catch(async error => {
    await waitDOM;
    const note = document.getElementById('launchNote');
    note.textContent = !sw ? error.message : 'Reconnect to the internet and reopen Wildfront. If you’re in another app, open this page in Safari.';
    document.getElementById('launchRetry').hidden = false;
    console.error(error);
  });
})();
