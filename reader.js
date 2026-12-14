'use strict';
const byId = id => document.getElementById(id);
const editor = byId('script');
const viewport = byId('viewport');
const words = byId('words');
const pace = byId('manual');
const start = byId('start');
let tokens = [];
let position = 0;
let current = -1;
let frame = null;
let lastTick = 0;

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
  alignCue();
}

function pause() {
  cancelAnimationFrame(frame);
  frame = null;
  const complete = tokens.length && position >= tokens.length;
  byId('status').textContent = complete ? 'Script complete' : position ? 'Paused' : 'Ready when you are';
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
  if (!tokens.length) return;
  if (frame !== null) return pause();
  if (position >= tokens.length) seek(0);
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
  if (event.key === 'Escape') setFull(false);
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
editor.value = 'Every great story starts with a moment of curiosity.\n\nThink of the last time you saw something that made you stop and look twice. What caught your eye?\n\nStart there. Let the details come into focus, one sentence at a time.';
render();
