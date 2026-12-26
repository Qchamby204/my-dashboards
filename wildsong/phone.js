'use strict';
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
    } else if (!offline) {
      sw.getRegistration(script).then(reg => reg?.update()).catch(() => {});
    }
    await waitDOM;
    // A navigation already in flight when a new worker takes control can
    // still be running the old page. Retry it once, before boot reads a slot.
    const page = new URL(location.href);
    const retry = page.searchParams.has('wf-retry');
    if (torn || typeof boot !== 'function' || typeof trailRun === 'undefined' ||
        typeof routeReady === 'undefined' || typeof routeBoard === 'undefined' ||
        typeof routeRematch === 'undefined') {
      if (retry) throw Error('The game update is incomplete.');
      await newer();
      page.searchParams.set('wf-retry', '1');
      location.replace(page.href);
      return;
    }
    if (retry) {
      page.searchParams.delete('wf-retry');
      history.replaceState(history.state, '', page.href);
    }
    boot();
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
