'use strict';

// Set the palette before the stylesheet loads, including in a compact OBS dock.
// Only this setting is persisted. Scripts and reading position stay in this tab.
(() => {
  const key = 'foliopacer-theme-v1';
  const valid = value => ['dark', 'light', 'system'].includes(value) ? value : 'dark';
  const media = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: light)') : null;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  let choice = 'dark';
  let controls = [];
  try { choice = valid(localStorage.getItem(key)); } catch { /* Session only. */ }

  function apply() {
    const light = choice === 'light' || (choice === 'system' && media?.matches);
    document.documentElement.dataset.palette = light ? 'light' : 'dark';
    if (themeColor) themeColor.content = light ? '#f5f3ed' : '#101923';
    for (const control of controls) {
      if (control.type === 'radio') control.checked = control.value === choice;
      else control.value = choice;
    }
  }
  function observeSystem() {
    if (choice === 'system') apply();
  }
  if (media?.addEventListener) media.addEventListener('change', observeSystem);
  else if (media?.addListener) media.addListener(observeSystem);
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    choice = valid(event.newValue);
    apply();
  });
  apply();

  function mount() {
    controls = document.querySelectorAll('[name="appearance"]');
    for (const control of controls) {
      control.addEventListener('change', () => {
        choice = valid(control.value);
        apply();
        try { localStorage.setItem(key, choice); } catch { /* Keep this tab usable. */ }
      });
    }
    apply();
    initializeReader();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, {once: true});
  } else {
    mount();
  }
})();

function initializeReader() {
  const byId = id => document.getElementById(id);
  const editor = byId('script');
  const viewport = byId('viewport');
  const words = byId('words');
  const pace = byId('manual');
  const start = byId('start');
  const dock = new URLSearchParams(location.search).get('dock') === '1';
  const switchView = byId('dock-switch');
  const settings = byId('settings');
  let countdown = null;
  let tokens = [];
  let position = 0;
  let current = -1;
  let frame = null;
  let lastTick = 0;

  function drawDock() {
    if (!dock) return;
    const seconds = Math.ceil(Math.max(0, tokens.length - position) * 60 / Number(pace.value));
    byId('remaining').textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0') + ' left';
    byId('meter').firstElementChild.style.width = (tokens.length ? 100 * position / tokens.length : 0) + '%';
  }

  function showEditor(open) {
    pause();
    settings.hidden = !open;
    byId('viewport').closest('.stage').hidden = open;
    switchView.setAttribute('aria-expanded', String(open));
    switchView.textContent = open ? 'Reader' : 'Edit script';
    if (open) {
      editor.focus();
      settings.scrollTop = 0;
    } else {
      viewport.focus();
      alignCue();
    }
  }

  function alignCue() {
    const cue = tokens[Math.min(current, tokens.length - 1)];
    if (!cue) return;
    const distance = cue.getBoundingClientRect().top - viewport.getBoundingClientRect().top;
    viewport.scrollTo({top: viewport.scrollTop + distance - viewport.clientHeight * 0.3,
                       behavior: frame === null ? 'instant' : 'auto'});
  }

  function paint() {
    const next = Math.floor(position);
    if (current === next) return;
    for (let i = Math.max(current, 0); i < next; i++) tokens[i].className = 'read';
    for (let i = next + 1; i <= Math.min(current, tokens.length - 1); i++) tokens[i].className = '';
    current = next;
    if (tokens[current]) tokens[current].className = 'current';
    const percent = tokens.length ? Math.floor(position / tokens.length * 100) : 0;
    byId('progress').textContent = percent + '% READ';
    drawDock();
    alignCue();
  }

  function pause() {
    clearInterval(countdown);
    countdown = null;
    byId('dot').classList.remove('waiting');
    cancelAnimationFrame(frame);
    frame = null;
    const complete = tokens.length && position >= tokens.length;
    byId('status').textContent = complete ? 'Script complete' : position ? 'Paused' : 'Ready when you are';
    if (dock && !tokens.length) byId('status').textContent = 'Edit script to add text';
    byId('dot').classList.remove('active');
    start.textContent = complete ? '↶ Read again' : position ? '▶ Resume' : '▶ Start reading';
  }

  function seek(index) {
    position = index;
    pause();
    paint();
    alignCue();
  }

  function tick(now) {
    position = Math.min(tokens.length, position + Math.max(0, now - lastTick) * Number(pace.value) / 60000);
    lastTick = now;
    paint();
    if (position >= tokens.length) pause();
    else frame = requestAnimationFrame(tick);
  }

  function toggle() {
    if (!tokens.length || (dock && !settings.hidden)) return;
    if (frame !== null || countdown !== null) return pause();
    if (position >= tokens.length) seek(0);
    if (!dock || !byId('count-in').checked) return play();
    let count = 3;
    const announce = () => { byId('status').textContent = 'Starting in ' + count + '…'; };
    start.textContent = 'Cancel';
    byId('dot').classList.add('waiting');
    announce();
    countdown = setInterval(() => {
      if (--count > 0) return announce();
      clearInterval(countdown);
      countdown = null;
      byId('dot').classList.remove('waiting');
      play();
    }, 1000);
  }

  function play() {
    lastTick = performance.now();
    start.textContent = 'Ⅱ Pause';
    byId('status').textContent = 'Manual pace';
    byId('dot').classList.add('active');
    alignCue();
    frame = requestAnimationFrame(tick);
  }

  function updatePace() {
    byId('manualval').textContent = pace.value + ' WPM';
    byId('wpm').textContent = pace.value;
    if (dock) {
      byId('dock-rate').textContent = pace.value + ' WPM';
      byId('slower').disabled = pace.value === pace.min;
      byId('faster').disabled = pace.value === pace.max;
      drawDock();
    }
    const seconds = Math.ceil(tokens.length * 60 / Number(pace.value));
    byId('wordcount').textContent = tokens.length + (tokens.length === 1 ? ' word' : ' words') +
      ' · ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  }

  function render() {
    const fragment = document.createDocumentFragment();
    tokens = [];
    current = -1;
    for (const chunk of editor.value.match(/\s+|\S+/gu) || []) {
      if (/^\s/u.test(chunk)) {
        fragment.append(chunk);
        continue;
      }
      const span = document.createElement('span');
      span.textContent = chunk;
      const index = tokens.length;
      span.onclick = () => seek(index);
      tokens.push(span);
      fragment.append(span);
    }
    words.replaceChildren(fragment);
    start.disabled = !tokens.length;
    byId('notice').hidden = true;
    byId('heard').textContent = tokens.length ? 'Click a word, or focus the script and use Left or Right to choose a restart point.' : 'Paste a script to begin.';
    seek(0);
    updatePace();
  }

  viewport.addEventListener('keydown', event => {
    if (event.target !== viewport || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !tokens.length) return;
    const last = tokens.length - 1;
    const anchor = Math.min(Math.floor(position), last);
    const destinations = {ArrowLeft: Math.max(0, anchor - 1), ArrowRight: Math.min(last, anchor + 1), Home: 0, End: last};
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    seek(destinations[event.key]);
    byId('status').textContent = 'Word ' + (destinations[event.key] + 1) + ' of ' + tokens.length + ': ' + tokens[destinations[event.key]].textContent;
  });

  function setFull(active) {
    const wasFull = document.body.classList.contains('full');
    document.body.classList.toggle('full', active);
    byId('leave').hidden = !active;
    if (active) viewport.focus();
    else if (wasFull) byId('fullscreen').focus();
    alignCue();
  }

  byId('fullscreen').onclick = async () => {
    setFull(true);
    try { await document.documentElement.requestFullscreen(); }
    catch { /* The reader can still fill the tab. */ }
  };
  byId('leave').onclick = () => {
    setFull(false);
    if (document.fullscreenElement) document.exitFullscreen();
  };
  document.onfullscreenchange = () => setFull(Boolean(document.fullscreenElement));
  document.onkeydown = event => {
    if (event.target.closest('select')) return;
    if (event.key === 'Escape') {
      if (!dock) setFull(false);
      else if (!settings.hidden) showEditor(false);
      else pause();
    }
    if (event.code !== 'Space' || event.altKey || event.ctrlKey || event.metaKey ||
        event.target.closest('textarea, input, button, a')) return;
    event.preventDefault();
    if (!event.repeat) toggle();
  };
  document.onvisibilitychange = () => { if (document.hidden) pause(); };
  window.onresize = alignCue;
  start.onclick = toggle;
  byId('reset').onclick = () => seek(0);
  byId('mirror').onchange = event => byId('textwrap').classList.toggle('mirror', event.target.checked);
  byId('size').oninput = event => {
    words.style.fontSize = event.target.value + 'px';
    byId('sizeval').textContent = words.style.fontSize;
    alignCue();
  };
  pace.oninput = updatePace;
  let importRevision = 0;
  editor.oninput = () => {
    importRevision++;
    render();
  };
  byId('import').onchange = async event => {
    const file = event.target.files[0];
    if (!file) return;
    const revision = ++importRevision;
    event.target.value = '';
    pause();
    try {
      const script = await file.text();
      if (revision !== importRevision) return;
      editor.value = script;
      render();
    } catch {
      if (revision !== importRevision) return;
      byId('notice').textContent = 'Unable to read this file. Paste plain text into the editor.';
      byId('notice').hidden = false;
    }
  };
  if (dock) {
    document.body.classList.add('dock');
    document.title = 'FolioPacer Lite · OBS dock';
    byId('fullscreen').hidden = byId('open-dock').hidden = settings.hidden = true;
    switchView.hidden = byId('dock-pace').hidden = byId('meter').hidden = byId('lead-setting').hidden = false;
    settings.insertBefore(byId('notice'), settings.querySelector('.scriptmeta'));
    switchView.onclick = () => showEditor(settings.hidden);
    byId('size').min = '16';
    byId('size').max = '56';
    byId('size').value = '26';
    byId('size').dispatchEvent(new Event('input'));
    pace.value = '120';
    for (const [id, step] of [['slower', -5], ['faster', 5]]) {
      byId(id).onclick = () => { pace.value = Number(pace.value) + step; updatePace(); };
    }
  }
  const practice = /^#camera-test-(\d{2,3})$/.exec(location.hash);
  if (practice && Number(practice[1]) >= 40 && Number(practice[1]) <= 260) {
    editor.value = "The first time I tried to film a tutorial, I put a sticky note beside the camera. It had three words on it. Slow down. Breathe.\n\nHalfway through the first take, the note fell off. I forgot my next line, laughed, and started again.\n\nThat little interruption taught me something useful. A pause gives the audience time to think. It also gives me time to find my place.\n\nNow I start each recording with one simple question. What should my viewer be able to do when this video ends?\n\nWhen I can answer that question in one sentence, I know I am ready to record.";
    pace.value = practice[1];
  } else editor.value = 'Every great story starts with a moment of curiosity.\n\nThink of the last time you saw something that made you stop and look twice. What caught your eye?\n\nStart there. Let the details come into focus, one sentence at a time.';
  render();
}
