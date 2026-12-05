/* =========================================================
   Librairie de Noël · script.js
   1. Settings         6. Tear-off calendar
   2. Scene data       7. Pencil circle + note
   3. Day schedule     8. Wall sconces
   4. Which day?       9. Panorama on phones
   5. Interface       10. Snow
                      11. Start
   ========================================================= */

/* ---------- 1. Settings ---------- */

const START = { year: 2026, month: 12, day: 5 };   // Day 1 = 5 December 2026 (local time)
const TOTAL_DAYS = 21;                             // 5 → 25 December

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ---------- 2. Scene data (from assets/layers.json + layers-update.json) ----------
   All values are % of the scene: x = left, y = top, w = width, h = height.
   The ORDER of LAYERS is the stacking order: first = furthest back. */

const SCENE = { width: 2576, height: 1438 };       // the room picture in pixels
const WINDOW_GLASS = { x: 38.82, y: 7.3, w: 23.29, h: 61.89 };

// Lamps that are lit from Day 1. size = width of the glow in % of the scene.
// The two wall sconces can be switched off (see section 8).
const GLOWS = [
  { name: 'left wall sconce',    sconce: 'left',  x: 36.34, y: 41.45, size: 10, speed: 7.5, delay: 0 },
  { name: 'right wall sconce',   sconce: 'right', x: 64.56, y: 41.45, size: 10, speed: 8,   delay: -3 },
  { name: 'left shelf lamp',     x: 22.2,  y: 50.4,  size: 8,  speed: 6.5, delay: -1.5 },
  { name: 'right shelf lamp',    x: 79.66, y: 50.4,  size: 8,  speed: 7,   delay: -4.5 },
  { name: 'street lamp outside', x: 59.67, y: 51.6,  size: 5,  speed: 9,   delay: -2 },
];

// The sconces in their "off" state: pictures that fade in over the lit ones
const SCONCES = {
  left:  { x: 36.34, y: 41.45, off: { x: 29.736, y: 29.903, w: 13.199, h: 23.644 } },
  right: { x: 64.56, y: 41.45, off: { x: 57.958, y: 29.903, w: 13.199, h: 23.644 } },
};

const LAYERS = {
  // The reading corner now holds the rug, armchair, books, side table AND reading lamp
  corner:       { x: 24.689, y: 57.789, w: 67.857, h: 42.211, alt: 'A reading corner: a green velvet armchair on a faded purple rug, a pile of books, and a lit lamp on a small round table.',
                  glow: { x: 81.4, y: 62, size: 11 } },
  tree:         { x: 19.915, y: 18.15,  w: 26.165, h: 79.346, alt: 'A tall Christmas tree with warm lights, glass baubles and parcels wrapped in brown paper.' },
  recordplayer: { x: 1.475,  y: 56.05,  w: 19.759, h: 43.95,  alt: 'An old record player with its lid open, on a wooden cabinet.' },
  phone:        { x: 13.315, y: 60.918, w: 7.143,  h: 12.239, alt: 'A brass and wood rotary telephone.' },
  ladder:       { x: 85.908, y: 17.246, w: 9.278,  h: 76.773, alt: 'A wooden library ladder leaning on the shelves.' },
  cocoa:        { x: 75.621, y: 64.534, w: 5.784,  h: 11.544, alt: 'A cup of steaming hot chocolate on a saucer.' },
  candle:       { x: 81.444, y: 69.402, w: 3.067,  h: 6.885,  alt: 'A lit white candle.',
                  glow: { x: 83, y: 70.5, size: 5 } },
  cat:          { x: 45.536, y: 64.534, w: 8.89,   h: 7.163,  alt: 'A ginger cat asleep on a cushion on the windowsill.' },
  poinsettias:  { x: 43.168, y: 55.146, w: 18.828, h: 14.186, alt: 'Red poinsettias in pots on the windowsill.' },
  garland:      { x: 34.783, y: 1.53,   w: 30.823, h: 26.704, alt: 'A pine garland with small lights over the arched window.' },
  lights:       { x: 0,      y: 4.103,  w: 100,    h: 28.72,  alt: 'Strings of fairy lights along the top shelves.' },
};


/* ---------- 3. Day schedule ----------
   One entry per day. To add a new day later, you only edit its entry here.
   - layer:  name of the object that appears (a key of LAYERS), or null
   - mark:   the pencil circle around today's new thing, in % of the scene:
             x / y = its centre, w / h = its size. null = no circle.
   - title / text: what the note says                                    */

const DAYS = [
  { day: 1,  layer: null, mark: null,               // the snow itself is the new thing
    title: 'The snow has started',
    text: 'Over the rooftops of Paris the first flakes are drifting past the window. The shop is still empty, but every evening until Christmas something new will find its way inside.' },
  { day: 2,  layer: 'corner',       mark: { x: 71.5, y: 76, w: 32, h: 42 },
    title: 'A reading corner',
    text: 'A worn rug, a deep green armchair, a lamp on a little round table and a pile of books nobody has shelved yet. Every bookshop needs one seat that makes you stay.' },
  { day: 3,  layer: 'ladder',       mark: { x: 90.5, y: 55.6, w: 13, h: 82 },
    title: 'The library ladder',
    text: 'It rolls along a brass rail all the way to the top shelf, where the oldest books are kept.' },
  { day: 4,  layer: 'candle',       mark: { x: 83, y: 72.8, w: 6, h: 11 },
    title: 'A candle',
    text: 'It flickers every time the door opens and lets the cold in.' },
  { day: 5,  layer: 'cocoa',        mark: { x: 78.5, y: 70.3, w: 8.5, h: 15 },
    title: 'Hot chocolate',
    text: 'Thick, dark and still steaming, right next to the armchair. Careful, the cup is hot.' },
  { day: 6,  layer: 'cat',          mark: { x: 50, y: 68.1, w: 12, h: 11 },
    title: 'The shop cat',
    text: 'He came in from the snow, chose the warmest cushion on the windowsill and fell asleep. It looks like he is staying.' },
  { day: 7,  layer: 'poinsettias',  mark: { x: 52.6, y: 62.2, w: 23, h: 19 },
    title: 'Poinsettias',
    text: 'Red leaves on the windowsill, bright against the snow outside.' },
  { day: 8,  layer: 'recordplayer', mark: { x: 11.4, y: 77, w: 23, h: 42 },
    title: 'The record player',
    text: 'An old gramophone in the corner, an old record already under the needle.' },
  { day: 9,  layer: 'lights',       mark: { x: 12, y: 16, w: 20, h: 22 },
    title: 'Fairy lights',
    text: 'Strings of tiny lights along the shelves, so the whole shop glows from the street.' },
  { day: 10, layer: 'tree',         mark: { x: 33, y: 57.8, w: 30, h: 84 },
    title: 'The tree',
    text: 'A real fir, taller than the ladder, with parcels in brown paper waiting underneath.' },
  { day: 11, layer: 'garland',      mark: { x: 50.2, y: 14.9, w: 34, h: 28 },
    title: 'The garland',
    text: 'Pine, cones and small lights, all along the arch of the window.' },
  { day: 12, layer: 'phone',        mark: { x: 16.9, y: 67, w: 10, h: 16 },
    title: 'An old telephone',
    text: 'Brass and polished wood. It hasn’t rung in years. Not yet.' },

  // Days 13–21 are interactions we'll build later. For now: title and text only.
  { day: 13, layer: null, interaction: 'unwrap-parcels', mark: { x: 35, y: 88, w: 22, h: 18 },
    title: 'Parcels to unwrap',
    text: 'The parcels under the tree have names on them. One of them is yours.' },
  { day: 14, layer: null, interaction: 'book-of-day',    mark: { x: 56, y: 78.8, w: 8.5, h: 24 },
    title: 'The book of the day',
    text: 'From the pile beside the armchair, one book chosen just for tonight.' },
  { day: 15, layer: null, interaction: 'lights-out',     mark: { x: 81.4, y: 66, w: 8, h: 19 },
    title: 'Lights out',
    text: 'Turn the lamps off one by one, and watch the shop glow by the light of the tree alone.' },
  { day: 16, layer: null, interaction: 'decorate-tree',  mark: { x: 33, y: 50, w: 26, h: 60 },
    title: 'Decorate the tree',
    text: 'A box of glass baubles waits by the tree. Hang them wherever you like.' },
  { day: 17, layer: null, interaction: 'letter',         mark: { x: 50.45, y: 38, w: 27, h: 66 },
    title: 'A letter to Paris',
    text: 'Someone left paper and an envelope on the windowsill. Who would you write to in Paris tonight?' },
  { day: 18, layer: null, interaction: 'snowstorm',      mark: { x: 50.45, y: 38, w: 27, h: 66 },
    title: 'A snowstorm',
    text: 'The wind picks up and the snow comes down hard. A good night to stay inside.' },
  { day: 19, layer: null, interaction: 'carols',         mark: { x: 11.4, y: 77, w: 23, h: 42 },
    title: 'Carols on the record player',
    text: 'Lower the needle onto the old record, and the shop fills with carols.' },
  { day: 20, layer: null, interaction: 'santa-calls',    mark: { x: 16.9, y: 67, w: 10, h: 16 },
    title: 'Santa calls',
    text: 'The telephone is ringing. Who would call a bookshop this late on a winter night?' },
  { day: 21, layer: null, interaction: 'reader',         mark: { x: 67.4, y: 76, w: 22, h: 40 },
    title: 'Someone is reading in the armchair',
    text: 'Curled up by the lamp, turning the pages slowly. Merry Christmas from the Librairie de Noël.' },
];


/* ---------- 4. Which day is it? ---------- */

function getCurrentDay() {
  // 1) A ?day=N in the address wins (handy for previewing)
  const param = new URLSearchParams(window.location.search).get('day');
  const asked = parseInt(param, 10);
  if (!Number.isNaN(asked)) {
    return { day: clamp(asked, 1, TOTAL_DAYS), isPreview: true };
  }

  // 2) Otherwise count calendar days since 5 December, in the visitor's own time zone.
  //    We compare dates with Date.UTC so clock changes (DST) can't shift the count.
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const start = Date.UTC(START.year, START.month - 1, START.day);
  const daysSinceStart = Math.floor((today - start) / 86400000);

  // Before 5 Dec → day 1. After 25 Dec → day 21.
  return { day: clamp(daysSinceStart + 1, 1, TOTAL_DAYS), isPreview: false };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

// The calendar date that belongs to day N (day 1 = 5 Dec)
function dateOfDay(n) {
  return new Date(START.year, START.month - 1, START.day + n - 1);
}

// "Saturday 5 December"
function formatDate(date) {
  return date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

// The note's date: "5 December"
function formatShortDate(date) {
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
}


/* ---------- 5. Build the scene and the interface ---------- */

// Helper: put an element at a % position inside the scene
function placeInScene(el, box) {
  el.style.left = box.x + '%';
  el.style.top = box.y + '%';
  if (box.w !== undefined) el.style.width = box.w + '%';
  if (box.h !== undefined) el.style.height = box.h + '%';
}

function buildLayers(currentDay) {
  const container = document.getElementById('layers');

  // Which objects are in the room today? Every layer from day 1 up to today.
  const visible = DAYS
    .filter(entry => entry.day <= currentDay && entry.layer)
    .map(entry => entry.layer);
  const todaysLayer = DAYS[currentDay - 1].layer;

  // Walk LAYERS in stacking order, so the candle always sits in front of the corner, etc.
  Object.entries(LAYERS).forEach(([name, layer]) => {
    if (!visible.includes(name)) return;

    const img = document.createElement('img');
    img.className = 'layer';
    img.src = `assets/objects/${name}.webp`;
    img.alt = layer.alt;
    img.decoding = 'async';
    placeInScene(img, layer);
    if (name === todaysLayer) img.classList.add('is-new');
    container.appendChild(img);

    // Some objects bring their own light (the reading lamp, the candle)
    if (layer.glow) addGlow({ ...layer.glow, speed: 6, delay: -2 });
  });
}

// A glow is two boxes: .light (position, blending, on/off, hover)
// and .glow inside it (the slow breathing). Splitting them means the
// breathing animation never fights the on/off fade.
function addGlow(glow) {
  const light = document.createElement('div');
  light.className = 'light';
  light.style.left = glow.x + '%';
  light.style.top = glow.y + '%';
  light.style.setProperty('--size', glow.size + '%');

  const inner = document.createElement('div');
  inner.className = 'glow';
  inner.style.setProperty('--speed', glow.speed + 's');
  inner.style.setProperty('--delay', glow.delay + 's');

  light.appendChild(inner);
  document.getElementById('glows').appendChild(light);
  return light;
}

function buildInterface(currentDay, isPreview) {
  document.getElementById('dayNum').textContent = currentDay;
  document.getElementById('dayTotal').textContent = TOTAL_DAYS;
  document.getElementById('previewTag').hidden = !isPreview;
  document.title = `Day ${currentDay} · Librairie de Noël`;
}


/* ---------- 6. The tear-off day calendar ----------
   A little paper pad: one sheet per day. The pad gets thinner as December
   passes, and on a new day yesterday's sheet tears off and falls.        */

const TORN_KEY = 'librairie-de-noel:last-sheet';   // the last day whose sheet was shown

// Fill one sheet with a day: "Saturday / 5 / December"
function fillSheet(sheet, day) {
  const date = dateOfDay(day);
  sheet.querySelector('.sheet__weekday').textContent =
    date.toLocaleDateString('en-GB', { weekday: 'long' });
  sheet.querySelector('.sheet__day').textContent = date.getDate();
  sheet.querySelector('.sheet__month').textContent =
    date.toLocaleDateString('en-GB', { month: 'long' });
}

function buildCalendar(currentDay) {
  const pad = document.getElementById('pad');
  const today = document.getElementById('sheetToday');
  const torn = document.getElementById('sheetTorn');
  const nights = TOTAL_DAYS - currentDay;

  fillSheet(today, currentDay);

  // Sheets left underneath: 3 → 2 → 1 → 0, so the pad visibly thins out
  pad.dataset.under = nights >= 14 ? 3 : nights >= 7 ? 2 : nights >= 1 ? 1 : 0;

  // Handwritten countdown next to the pad
  document.getElementById('countdown').textContent =
    nights === 0 ? 'Merry Christmas' :
    nights === 1 ? '1 more night…' :
    `${nights} more nights…`;

  // One full sentence for screen readers (the pad itself is aria-hidden)
  document.getElementById('dateText').textContent =
    `${formatDate(dateOfDay(currentDay))}, day ${currentDay} of ${TOTAL_DAYS}, ` +
    (nights === 0 ? 'Christmas Day' : `${nights} night${nights === 1 ? '' : 's'} until Christmas`);

  // Tear yesterday's sheet off — only when the day has moved forward since the last visit.
  // (A ?day= preview counts too, but only if it's a later day than the one you saw last.)
  let lastShown = null;
  try { lastShown = parseInt(localStorage.getItem(TORN_KEY), 10); } catch { /* ignore */ }
  try { localStorage.setItem(TORN_KEY, String(currentDay)); } catch { /* ignore */ }

  if (!reduceMotion && Number.isInteger(lastShown) && lastShown < currentDay) {
    fillSheet(torn, currentDay - 1);
    torn.hidden = false;
    torn.classList.add('is-tearing');     // the CSS animation starts after the intro
    torn.addEventListener('animationend', () => { torn.hidden = true; }, { once: true });
  }
}


/* ---------- 7. Pencil circle + the bookseller's note ----------
   Today's new object gets a hand-drawn pencil loop and a little "new".
   The note is on screen by itself. "close" folds it into a small paper tab;
   the tab or the pencil circle opens it again. The folded state is kept per day. */

const FOLDED_KEY = 'librairie-de-noel:folded';      // days whose note was folded away

// An uneven loop that doesn't quite close, in a 0–100 box (it may overshoot a little).
// Each "C" is one curve: two control points, then the point it ends on.
const PENCIL_LOOP = [
  [22, 14],
  [40, 1], [79, 3], [93, 23],
  [104, 41], [98, 73], [79, 89],
  [59, 102], [21, 97], [7, 77],
  [-4, 57], [5, 25], [27, 10],
  [33, 6], [41, 4], [49, 5],
];

function setupPencil(entry, onOpen) {
  const pencil = document.getElementById('pencil');
  if (!entry.mark) return;                       // Day 1: no circle

  const { x, y, w, h } = entry.mark;
  placeInScene(pencil, { x: x - w / 2, y: y - h / 2, w, h });

  // Draw the SVG in the object's own proportions (scene pixels), so the loop isn't squashed
  const W = (w / 100) * SCENE.width;
  const H = (h / 100) * SCENE.height;
  const pts = PENCIL_LOOP.map(([px, py]) => `${(px / 100 * W).toFixed(1)} ${(py / 100 * H).toFixed(1)}`);
  let d = `M ${pts[0]}`;
  for (let i = 1; i < pts.length; i += 3) d += ` C ${pts[i]}, ${pts[i + 1]}, ${pts[i + 2]}`;

  const svg = pencil.querySelector('svg');
  svg.setAttribute('viewBox', `0 0 ${W.toFixed(1)} ${H.toFixed(1)}`);
  pencil.querySelectorAll('path').forEach(path => path.setAttribute('d', d));

  // Labels on the right, unless the object is near the right edge
  if (x + w / 2 > 88) pencil.classList.add('pencil--label-left');

  document.getElementById('pencilLabel').textContent = `New today: ${entry.title}. Open today’s note`;
  pencil.hidden = false;
  pencil.addEventListener('click', onOpen);

  // Keep the line about 2px wide on screen: 1 scene pixel = (scene width on screen / 2576) px
  const scene = document.getElementById('scene');
  const line = pencil.querySelector('.pencil__line');
  const hit = pencil.querySelector('.pencil__hit');
  new ResizeObserver(() => {
    const unit = SCENE.width / scene.offsetWidth;   // scene pixels per screen pixel
    line.setAttribute('stroke-width', (2 * unit).toFixed(2));
    hit.setAttribute('stroke-width', (22 * unit).toFixed(2));   // a fat, invisible click area
  }).observe(scene);
}

function setupNote(currentDay) {
  const entry = DAYS[currentDay - 1];
  const note = document.getElementById('note');
  const tab = document.getElementById('noteTab');
  const close = document.getElementById('noteClose');

  // Fill the note: handwritten date + title, then the printed text
  document.getElementById('noteDate').textContent = formatShortDate(dateOfDay(currentDay));
  document.getElementById('noteTitle').textContent = withFullStop(entry.title);
  document.getElementById('noteText').textContent = entry.text;
  const next = DAYS[currentDay];   // tomorrow's entry (undefined on the last day)
  document.getElementById('noteNext').textContent = next
    ? `Tomorrow: ${lowerFirst(next.title)}.`
    : '';

  // byHand = the visitor folded it. Only then do we move focus and remember it;
  // the automatic fold on phones (below) stays quiet and is forgotten next visit.
  function fold(byHand = true) {
    if (note.classList.contains('is-folded')) return;
    note.classList.add('is-folded');
    tab.hidden = false;
    if (byHand) {
      tab.focus({ preventScroll: true });   // keep keyboard users where the note was
      setFolded(currentDay, true);
    }
  }
  function unfold() {
    note.classList.remove('is-folded', 'is-entering');
    tab.hidden = true;
    note.focus({ preventScroll: true });
    setFolded(currentDay, false);
  }
  function open() {
    if (note.classList.contains('is-folded')) unfold();
    else note.focus({ preventScroll: true });
  }

  // Start folded if you folded today's note before; otherwise it arrives after the intro
  if (getFolded().includes(currentDay)) {
    note.classList.add('is-folded');
    tab.hidden = false;
  } else {
    note.classList.add('is-entering');
  }

  close.addEventListener('click', () => fold());
  tab.addEventListener('click', unfold);

  // Phones: the note covers a lot of the room, so it folds itself away
  // after ~6 seconds on screen, or on the first swipe — unless you're reading it.
  if (window.matchMedia('(max-width: 639px)').matches && !note.classList.contains('is-folded')) {
    let reading = false;
    note.addEventListener('pointerdown', () => { reading = true; });
    note.addEventListener('focusin', () => { reading = true; });
    const autoFold = () => { if (!reading) fold(false); };
    setTimeout(autoFold, 1200 + 6000);              // 1.2s intro + 6s on screen
    document.addEventListener('room:swiped', autoFold, { once: true });
    document.addEventListener('window:wrote', autoFold, { once: true });
  }
  // Esc while the note has focus folds it, like closing a dialog
  note.addEventListener('keydown', event => {
    if (event.key === 'Escape') fold();
  });

  setupPencil(entry, open);
}

// Small text helpers for the note: "The snow has started" → "The snow has started."
function withFullStop(text) {
  return /[.!?]$/.test(text) ? text : text + '.';
}
// "A reading corner" → "a reading corner" (for "Tomorrow: …"), but keep names like "Santa"
function lowerFirst(text) {
  if (/^(Santa|Paris)\b/.test(text)) return text;
  return text.charAt(0).toLowerCase() + text.slice(1);
}

// localStorage can be blocked (private mode), so every access is wrapped in try/catch
function getFolded() {
  try { return JSON.parse(localStorage.getItem(FOLDED_KEY)) || []; }
  catch { return []; }
}
function setFolded(day, folded) {
  try {
    const days = getFolded().filter(d => d !== day);
    if (folded) days.push(day);
    localStorage.setItem(FOLDED_KEY, JSON.stringify(days));
  } catch { /* nothing to do */ }
}


/* ---------- 8. Wall sconces ----------
   The two lamps beside the curtains are switches. Each one is an invisible
   <button> over the lamp: hover makes the glow flicker, click fades in the
   "off" picture and fades out the glow. Both off = the room dims a little. */

function setupSconces(lights) {
  const scene = document.getElementById('scene');
  const offLayer = document.getElementById('sconcesOff');
  const state = { left: true, right: true };      // true = on

  Object.entries(SCONCES).forEach(([side, sconce]) => {
    // The "off" picture, invisible until switched off
    const img = document.createElement('img');
    img.className = 'sconce-off';
    img.src = `assets/objects/sconce-${side}-off.webp`;
    img.alt = '';                                   // decorative: the button says what happens
    img.decoding = 'async';
    placeInScene(img, sconce.off);
    offLayer.appendChild(img);

    // The switch
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sconce';
    button.style.left = sconce.x + '%';
    button.style.top = sconce.y + '%';
    scene.querySelector('.scene__inner').appendChild(button);

    const light = lights[side];
    const label = () => `Switch the ${side} wall light ${state[side] ? 'off' : 'on'}`;
    button.setAttribute('aria-label', label());
    button.setAttribute('aria-pressed', 'false');  // pressed = switched off

    button.addEventListener('pointerenter', () => light.classList.add('is-hover'));
    button.addEventListener('pointerleave', () => light.classList.remove('is-hover'));
    button.addEventListener('focus', () => light.classList.add('is-hover'));
    button.addEventListener('blur', () => light.classList.remove('is-hover'));

    button.addEventListener('click', () => {
      state[side] = !state[side];
      light.classList.toggle('is-off', !state[side]);
      img.classList.toggle('is-shown', !state[side]);
      button.setAttribute('aria-label', label());
      button.setAttribute('aria-pressed', String(!state[side]));
      scene.classList.toggle('is-dim', !state.left && !state.right);
      clickSound();
    });
  });
}

// A very quiet, tiny "click", made by the browser itself (no sound file).
// Browsers only allow sound after the visitor has clicked, which is exactly when we play it.
let audio = null;
function clickSound() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1400, t);
    osc.frequency.exponentialRampToValueAtTime(500, t + 0.03);
    gain.gain.setValueAtTime(0.03, t);                       // very quiet
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.06);
  } catch { /* no sound, no problem */ }
}


/* ---------- 9. Panorama on phones ----------
   On a portrait screen the room is wider than the screen. The stage is a
   normal horizontal scroll area, so swiping just works. We only:
   a) open it centred on the window — but only once the room picture is
      decoded and laid out (iOS Safari ignores scrollLeft set any earlier),
   b) re-centre on resize / rotation until the visitor scrolls themselves,
   c) show the hint for 5 seconds or until the first swipe,
   d) tell the rest of the page about that first swipe ("room:swiped").   */

function setupPanorama() {
  const stage = document.getElementById('stage');
  const hint = document.getElementById('hint');
  const base = document.querySelector('.scene__base');
  const windowCentre = (WINDOW_GLASS.x + WINDOW_GLASS.w / 2) / 100;   // ≈ 0.505 of the room
  let programmatic = null;         // scrollLeft we set ourselves (not a swipe)
  let userHasScrolled = false;
  let focus = windowCentre;        // the share of the room at the centre of the screen

  function centreOn(share) {
    const max = stage.scrollWidth - stage.clientWidth;
    if (max <= 0) return;                               // nothing to pan (wide screens)
    programmatic = Math.round(clamp(share * stage.scrollWidth - stage.clientWidth / 2, 0, max));
    stage.scrollLeft = programmatic;
  }

  // Wait until the picture is decoded, then one more frame so the layout is final
  function whenRoomIsReady(callback) {
    const ready = base.decode ? base.decode() : Promise.resolve();
    ready
      .catch(() => new Promise(resolve =>                 // decode() can fail: fall back to "load"
        base.complete ? resolve() : base.addEventListener('load', resolve, { once: true })))
      .then(() => requestAnimationFrame(() => requestAnimationFrame(callback)));
  }

  // --- The hint ---
  let hintDone = false;
  function dismissHint() {
    if (hintDone) return;
    hintDone = true;
    hint.classList.add('is-gone');
    setTimeout(() => { hint.hidden = true; }, 700);
  }
  function showHintIfPannable() {
    const canPan = stage.scrollWidth > stage.clientWidth * 1.4;   // portrait phones
    if (canPan && !hintDone) {
      hint.hidden = false;
      setTimeout(dismissHint, 5000);
    }
  }

  // --- Open on the window ---
  whenRoomIsReady(() => {
    centreOn(windowCentre);
    showHintIfPannable();
  });

  // Re-centre after resize or rotation — unless the visitor has already looked around,
  // in which case we keep the spot they were looking at.
  function onResize() {
    requestAnimationFrame(() => centreOn(userHasScrolled ? focus : windowCentre));
  }
  window.addEventListener('resize', onResize);
  window.addEventListener('orientationchange', onResize);

  // Only scrolling that follows a touch, wheel or key press counts as a swipe
  // (the browser also scrolls by itself, e.g. when the window is resized).
  let userIsPanning = false;
  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(type =>
    stage.addEventListener(type, () => { userIsPanning = true; }, { passive: true }));

  stage.addEventListener('scroll', () => {
    if (!userIsPanning || programmatic === null) return;
    if (Math.abs(stage.scrollLeft - programmatic) < 24) return;   // not a real swipe yet

    focus = (stage.scrollLeft + stage.clientWidth / 2) / stage.scrollWidth;
    if (!userHasScrolled) {
      userHasScrolled = true;
      dismissHint();
      document.dispatchEvent(new CustomEvent('room:swiped'));     // the note listens for this
    }
  }, { passive: true });
}


/* ---------- 10. Snow ----------
   Each flake has a depth "z" from 0 (far) to 1 (near).
   Far flakes: small, faint, slow. Near flakes: bigger, brighter, faster.
   Every flake also sways left-right on its own sine wave.            */

function setupSnow(isNew) {
  const canvas = document.getElementById('snow');
  const ctx = canvas.getContext('2d');
  placeInScene(canvas, WINDOW_GLASS);
  if (isNew) canvas.classList.add('is-new');

  // One soft flake, drawn once, then stamped many times (much faster than drawing circles)
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 32;
  const s = sprite.getContext('2d');
  const g = s.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.75)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  s.fillStyle = g;
  s.fillRect(0, 0, 32, 32);

  let width = 0, height = 0, unit = 1;
  let flakes = [];

  function makeFlake(randomY) {
    const z = Math.pow(Math.random(), 1.6);        // more far flakes than near ones
    return {
      z,
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -10,
      size: (1.2 + z * 4.2) * unit,                // diameter of the soft dot
      speed: (14 + z * 46) * unit,                 // px per second, falling
      swayAmp: (3 + z * 9) * unit,
      swayFreq: 0.25 + Math.random() * 0.6,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.25 + z * 0.7,
    };
  }

  // Size the canvas to its box on screen (sharp on retina, capped at 2× for speed)
  function resize() {
    // offsetWidth = layout size, unaffected by the intro zoom (getBoundingClientRect would be)
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.offsetWidth;
    height = canvas.offsetHeight;
    unit = height / 600;                           // scale flakes with the window size
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = clamp(Math.round((width * height) / 1100), 70, 240);
    flakes = Array.from({ length: count }, () => makeFlake(true));
    if (reduceMotion) draw(0);                     // a still snowy frame
  }

  function draw(time) {
    ctx.clearRect(0, 0, width, height);
    for (const f of flakes) {
      const sway = Math.sin(time * f.swayFreq + f.phase) * f.swayAmp;
      ctx.globalAlpha = f.alpha;
      ctx.drawImage(sprite, f.x + sway - f.size / 2, f.y - f.size / 2, f.size, f.size);
    }
    ctx.globalAlpha = 1;
  }

  let last = performance.now();
  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.05);  // seconds since last frame (capped)
    last = now;
    const wind = 6 * unit;                           // a very light breeze to the right

    for (const f of flakes) {
      f.y += f.speed * dt;
      f.x += wind * f.z * dt;
      if (f.y - f.size > height) Object.assign(f, makeFlake(false));
      if (f.x > width + 10) f.x = -10;
    }
    draw(now / 1000);
    requestAnimationFrame(tick);                     // the browser pauses this in hidden tabs
  }

  new ResizeObserver(resize).observe(canvas);
  resize();
  if (!reduceMotion) requestAnimationFrame(tick);
}


/* ---------- 10b. Day 1: a steamy window you can write on ----------
   Three canvases work together:
   - texture (off screen): the condensation itself. A blurred copy of the street,
     a milky cream layer (thicker at the edges and the bottom, where it gathers)
     and a little grain. Built once per size.
   - wipe (off screen): where a fingertip has wiped. Opaque = clear glass.
   - fog (on screen): texture minus wipe. Redrawn only while something changes.
   After the last stroke the wipe slowly fades (~20s), so the fog comes back.  */

const WROTE_KEY = 'librairie-de-noel:wrote-on-window';
const FOG_HOLD = 1200;        // ms the writing stays sharp after the last stroke
const FOG_REGROW = 20000;     // ms for the fog to cover it again

function setupFog(currentDay) {
  const canvas = document.getElementById('fog');
  const ctx = canvas.getContext('2d');
  const snow = document.getElementById('snow');
  const base = document.querySelector('.scene__base');
  const hint = document.getElementById('windowHint');
  const save = document.getElementById('saveWindow');
  const tokens = getComputedStyle(document.documentElement);
  const cream = tokens.getPropertyValue('--cream').trim();
  const cream70 = tokens.getPropertyValue('--cream-70').trim();
  const plum = tokens.getPropertyValue('--plum').trim();
  const paper = tokens.getPropertyValue('--paper').trim();
  const ink = tokens.getPropertyValue('--ink').trim();
  const binding = tokens.getPropertyValue('--binding').trim();

  placeInScene(canvas, WINDOW_GLASS);
  canvas.hidden = false;

  const texture = document.createElement('canvas');
  const wipe = document.createElement('canvas');
  const wctx = wipe.getContext('2d');
  let dpr = 1;
  let wiped = false;              // is anything wiped right now?
  let lastStroke = -Infinity;     // when the finger last moved

  // How clear the wiped parts are: 1 = fully clear, 0 = fogged over again.
  // Eased (slow start, slow end); with reduced motion it simply returns, linearly.
  function clearness(now) {
    const t = clamp((now - lastStroke - FOG_HOLD) / FOG_REGROW, 0, 1);
    return reduceMotion ? 1 - t : 1 - t * t * (3 - 2 * t);
  }

  // --- The fog texture ---
  function buildTexture() {
    const w = canvas.width, h = canvas.height;
    texture.width = w;
    texture.height = h;
    const t = texture.getContext('2d');

    // 1. The street, out of focus: shrink it a lot, then scale it back up
    //    in two steps (a cheap, smooth blur that works in every browser, iOS too).
    const sx = base.naturalWidth * WINDOW_GLASS.x / 100;
    const sy = base.naturalHeight * WINDOW_GLASS.y / 100;
    const sw = base.naturalWidth * WINDOW_GLASS.w / 100;
    const sh = base.naturalHeight * WINDOW_GLASS.h / 100;
    const tiny = sizedCanvas(Math.max(8, w / 24), Math.max(8, h / 24));
    tiny.getContext('2d').drawImage(base, sx, sy, sw, sh, 0, 0, tiny.width, tiny.height);
    const mid = sizedCanvas(w / 6, h / 6);
    mid.getContext('2d').drawImage(tiny, 0, 0, mid.width, mid.height);
    t.globalAlpha = 0.35;
    t.drawImage(mid, 0, 0, w, h);

    // 2. The milky layer: cream, a little thicker at the edges and the bottom
    t.globalAlpha = 1;
    t.fillStyle = rgbaFromHex(cream, 0.3);
    t.fillRect(0, 0, w, h);
    const edges = t.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.25, w / 2, h * 0.45, Math.max(w, h) * 0.65);
    edges.addColorStop(0, rgbaFromHex(cream, 0));
    edges.addColorStop(1, rgbaFromHex(cream, 0.12));
    t.fillStyle = edges;
    t.fillRect(0, 0, w, h);
    const bottom = t.createLinearGradient(0, h * 0.65, 0, h);
    bottom.addColorStop(0, rgbaFromHex(cream, 0));
    bottom.addColorStop(1, rgbaFromHex(cream, 0.12));
    t.fillStyle = bottom;
    t.fillRect(0, h * 0.65, w, h * 0.35);

    // 3. Grain: tiny light and dark specks, so it reads as a surface, not a tint
    t.fillStyle = t.createPattern(makeGrain(cream), 'repeat');
    t.fillRect(0, 0, w, h);

    // 4. Behind the curtains, low on both sides, the window mask is rough and blocky.
    //    The faint snow hides that, a milky fog doesn't, so the fog fades out there.
    const cut = sizedCanvas(w, h);
    const c = cut.getContext('2d');
    const sides = c.createLinearGradient(0, 0, w, 0);
    sides.addColorStop(0, '#000');
    sides.addColorStop(0.2, '#000');
    sides.addColorStop(0.255, 'transparent');
    sides.addColorStop(0.745, 'transparent');
    sides.addColorStop(0.8, '#000');
    sides.addColorStop(1, '#000');
    c.fillStyle = sides;
    c.fillRect(0, 0, w, h);
    const low = c.createLinearGradient(0, h * 0.36, 0, h * 0.46);   // only the lower part
    low.addColorStop(0, 'transparent');
    low.addColorStop(1, '#000');
    c.globalCompositeOperation = 'destination-in';
    c.fillStyle = low;
    c.fillRect(0, 0, w, h);
    t.globalCompositeOperation = 'destination-out';
    t.drawImage(cut, 0, 0);
    t.globalCompositeOperation = 'source-over';
  }

  // --- Drawing the fog on screen ---
  function render(now) {
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(texture, 0, 0);
    if (!wiped) return;

    const c = clearness(now);
    if (c <= 0) {                                     // fully fogged again: forget the wipe
      wctx.clearRect(0, 0, wipe.width, wipe.height);
      wiped = false;
      return;
    }
    ctx.globalCompositeOperation = 'destination-out'; // cut the wiped parts out of the fog
    ctx.globalAlpha = c;
    ctx.drawImage(wipe, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  // Only animate while there's something to animate
  let looping = false;
  function loop(now) {
    render(now);
    if (wiped) requestAnimationFrame(loop);
    else looping = false;
  }
  function startLoop() {
    if (!looping) { looping = true; requestAnimationFrame(loop); }
  }

  // Before a new stroke, "bake" how far the old writing has already fogged over,
  // so it doesn't jump back to fully clear when the new stroke resets the timer.
  function bake(now) {
    const c = clearness(now);
    if (!wiped || c >= 1) return;
    wctx.globalCompositeOperation = 'destination-in';  // keeps the wipe, times c
    wctx.globalAlpha = c;
    wctx.fillRect(0, 0, wipe.width, wipe.height);
    wctx.globalCompositeOperation = 'source-over';
    wctx.globalAlpha = 1;
  }

  // --- The fingertip: a soft round brush with a feathered edge ---
  const brush = sizedCanvas(64, 64);
  const b = brush.getContext('2d');
  const soft = b.createRadialGradient(32, 32, 0, 32, 32, 32);
  soft.addColorStop(0, 'rgba(0,0,0,1)');
  soft.addColorStop(0.55, 'rgba(0,0,0,0.9)');
  soft.addColorStop(1, 'rgba(0,0,0,0)');
  b.fillStyle = soft;
  b.fillRect(0, 0, 64, 64);

  const coarse = window.matchMedia('(pointer: coarse)');
  function brushSize() {                              // in canvas pixels; the soft edge adds a bit
    return (coarse.matches ? 22 : 28) * dpr * 1.3;
  }
  function stamp(x, y) {
    const d = brushSize();
    wctx.drawImage(brush, x - d / 2, y - d / 2, d, d);
  }
  let px = 0, py = 0;
  function strokeTo(x, y) {                           // stamp along the line, so fast moves stay smooth
    const dist = Math.hypot(x - px, y - py);
    const step = Math.max(1, brushSize() * 0.15);
    for (let i = step; i < dist; i += step) {
      stamp(px + (x - px) * i / dist, py + (y - py) * i / dist);
    }
    stamp(x, y);
    px = x;
    py = y;
  }
  function toCanvas(e) {                              // pointer position → canvas pixels
    const r = canvas.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width * canvas.width, (e.clientY - r.top) / r.height * canvas.height];
  }

  let drawing = false;
  canvas.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    const now = performance.now();
    bake(now);
    drawing = true;
    try { canvas.setPointerCapture(e.pointerId); } catch {}   // keep the stroke even outside the glass
    [px, py] = toCanvas(e);
    stamp(px, py);
    wiped = true;
    lastStroke = now;
    ready = null;                                     // the old picture is out of date
    startLoop();
    firstStroke();
  });
  canvas.addEventListener('pointermove', e => {
    if (!drawing) return;
    const many = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
    (many.length ? many : [e]).forEach(ev => strokeTo(...toCanvas(ev)));
    lastStroke = performance.now();
  });
  function endStroke() {
    if (!drawing) return;
    drawing = false;
    lastStroke = performance.now();
    prepareImage();
  }
  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);
  // iOS: make extra sure a drag on the glass never scrolls the room
  canvas.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

  // --- Size: match the canvas to its box (sharp on retina, max 2×) ---
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(canvas.offsetWidth * dpr);
    const h = Math.round(canvas.offsetHeight * dpr);
    if (!w || !h || (w === canvas.width && h === canvas.height)) return;
    const old = wiped ? copyCanvas(wipe) : null;      // keep the writing, stretched to the new size
    canvas.width = wipe.width = w;
    canvas.height = wipe.height = h;
    if (old) wctx.drawImage(old, 0, 0, w, h);
    buildTexture();
    render(performance.now());
  }

  // The blur needs the room picture, so wait until it's decoded
  (base.decode ? base.decode() : Promise.resolve())
    .catch(() => {})
    .then(() => {
      new ResizeObserver(resize).observe(canvas);
      resize();                                       // don't wait for the observer's first call
    });

  // --- The first time: a handwritten hint; after the first stroke, the save button ---
  let started = false;
  try { if (!localStorage.getItem(WROTE_KEY)) hint.hidden = false; } catch { hint.hidden = false; }
  function firstStroke() {
    if (started) return;
    started = true;
    try { localStorage.setItem(WROTE_KEY, '1'); } catch {}
    hint.classList.add('is-gone');
    setTimeout(() => { hint.hidden = true; }, 600);
    save.hidden = false;
    document.dispatchEvent(new CustomEvent('window:wrote'));   // on phones the note folds away
  }

  /* --- "save my window": a 1080×1920 story picture ---
     The window (room picture + the snow as it is now + the fog with the
     writing) centred on night plum, the shop name and the date under it.
     Every image is from this site, so the canvas can be exported. */
  const maskImg = new Image();
  maskImg.src = 'assets/window-mask.png';
  let glassMask = null;
  function getGlassMask() {                           // the mask is greyscale: turn white into "opaque"
    if (glassMask) return glassMask;
    const c = sizedCanvas(maskImg.naturalWidth, maskImg.naturalHeight);
    const m = c.getContext('2d');
    m.drawImage(maskImg, 0, 0);
    const img = m.getImageData(0, 0, c.width, c.height);
    for (let i = 0; i < img.data.length; i += 4) {
      img.data[i + 3] = img.data[i];
      img.data[i] = img.data[i + 1] = img.data[i + 2] = 255;
    }
    m.putImageData(img, 0, 0);
    return (glassMask = c);
  }

  const date = dateOfDay(currentDay);
  const dateText = formatShortDate(date);                                          // "5 December"
  const stampDate = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });  // "5 Dec"
  document.getElementById('stampPlace').textContent = `Paris · ${stampDate}`;
  const fileName = `librairie-de-noel-${dateText.toLowerCase().replace(/\s+/g, '-')}.png`;

  async function renderStory() {
    await Promise.all([
      document.fonts.load('92px Gloock'),
      document.fonts.load('italic 52px "Instrument Serif"'),
      document.fonts.load('38px "Homemade Apple"'),
      maskImg.decode().catch(() => {}),
    ]);
    const W = 1080, H = 1920;
    const out = sizedCanvas(W, H);
    const o = out.getContext('2d');
    o.fillStyle = plum;
    o.fillRect(0, 0, W, H);

    // The window: the glass plus a little of its frame around it
    const nx = base.naturalWidth / 100, ny = base.naturalHeight / 100;
    const gx = WINDOW_GLASS.x * nx, gy = WINDOW_GLASS.y * ny;
    const gw = WINDOW_GLASS.w * nx, gh = WINDOW_GLASS.h * ny;
    const frame = gw * 0.06;
    const sw = gw + frame * 2, sh = gh + frame * 2;
    const dw = 860, dh = dw * sh / sw, k = dw / sw;   // k: room pixels → story pixels
    const dx = (W - dw) / 2, dy = 200;                // clear of Instagram's top and bottom bars
    o.drawImage(base, gx - frame, gy - frame, sw, sh, dx, dy, dw, dh);

    // Snow + fog, cut to the glass like on the page
    render(performance.now());                        // make sure the fog shows the latest stroke
    const glass = sizedCanvas(gw * k, gh * k);
    const g = glass.getContext('2d');
    g.drawImage(snow, 0, 0, glass.width, glass.height);
    g.drawImage(canvas, 0, 0, glass.width, glass.height);
    if (maskImg.naturalWidth) {
      g.globalCompositeOperation = 'destination-in';
      g.drawImage(getGlassMask(), 0, 0, glass.width, glass.height);
    }
    o.drawImage(glass, dx + frame * k, dy + frame * k);

    // The shop name and the date
    o.textAlign = 'center';
    o.fillStyle = cream;
    o.font = '92px Gloock';
    o.fillText('Librairie de Noël', W / 2, dy + dh + 140);
    o.fillStyle = cream70;
    o.font = 'italic 52px "Instrument Serif"';
    o.fillText(dateText, W / 2, dy + dh + 215);

    // The stamp in the top-right corner, a little crooked, with a Paris postmark over it
    const stamp = makeStamp();
    const stampX = W - 56 - stamp.width, stampY = 70;
    o.save();
    o.translate(stampX + stamp.width / 2, stampY + stamp.height / 2);
    o.rotate(-4 * Math.PI / 180);
    o.drawImage(stamp, -stamp.width / 2, -stamp.height / 2);
    o.restore();

    // The postmark: cream where it lands on the dark card, ink where it lands on the stamp
    const pmX = stampX + 18, pmY = stampY + 168;
    drawPostmark(o, pmX, pmY, cream, 0.5);
    o.save();
    o.translate(stampX + stamp.width / 2, stampY + stamp.height / 2);
    o.rotate(-4 * Math.PI / 180);
    o.beginPath();
    o.rect(-stamp.width / 2 + 7, -stamp.height / 2 + 7, stamp.width - 14, stamp.height - 14);
    o.rotate(4 * Math.PI / 180);
    o.translate(-(stampX + stamp.width / 2), -(stampY + stamp.height / 2));
    o.clip();
    o.fillStyle = paper;                                  // hide the cream pass under the stamp...
    o.fillRect(0, 0, W, H);
    o.restore();
    o.save();                                             // ...then redraw the stamp and ink it
    o.translate(stampX + stamp.width / 2, stampY + stamp.height / 2);
    o.rotate(-4 * Math.PI / 180);
    o.drawImage(stamp, -stamp.width / 2, -stamp.height / 2);
    o.beginPath();
    o.rect(-stamp.width / 2 + 7, -stamp.height / 2 + 7, stamp.width - 14, stamp.height - 14);
    o.rotate(4 * Math.PI / 180);
    o.translate(-(stampX + stamp.width / 2), -(stampY + stamp.height / 2));
    o.clip();
    drawPostmark(o, pmX, pmY, ink, 0.62);
    o.restore();

    return new Promise(resolve => out.toBlob(resolve, 'image/png'));
  }

  // The postage stamp, drawn for the postcard: the same design as the button
  function makeStamp() {
    const w = 190, h = 206;
    const c = sizedCanvas(w, h);
    const s = c.getContext('2d');
    s.fillStyle = paper;
    s.fillRect(0, 0, w, h);

    // Perforations: punch little half-circles out of every edge
    s.globalCompositeOperation = 'destination-out';
    const hole = 6.5;
    const nx = Math.round(w / 19), ny = Math.round(h / 19);
    for (let i = 0; i < nx; i++) {
      const x = (i + 0.5) * w / nx;
      [0, h].forEach(y => { s.beginPath(); s.arc(x, y, hole, 0, Math.PI * 2); s.fill(); });
    }
    for (let i = 0; i < ny; i++) {
      const y = (i + 0.5) * h / ny;
      [0, w].forEach(x => { s.beginPath(); s.arc(x, y, hole, 0, Math.PI * 2); s.fill(); });
    }
    s.globalCompositeOperation = 'source-over';

    // The thin dark-red inner frame, the place and date, and "send it"
    s.strokeStyle = binding;
    s.lineWidth = 3;
    s.strokeRect(18, 18, w - 36, h - 36);
    s.textAlign = 'center';
    s.textBaseline = 'middle';
    s.fillStyle = binding;
    s.font = 'italic 30px "Instrument Serif"';
    s.fillText(`Paris · ${stampDate}`, w / 2, 72);
    s.fillStyle = ink;
    s.font = '34px "Homemade Apple"';
    s.fillText('send it', w / 2, 138);
    return c;
  }

  // A round "Paris" postmark in ink, with three wavy cancel lines
  function drawPostmark(o, cx, cy, colour, alpha) {
    o.save();
    o.translate(cx, cy);
    o.rotate(-0.14);
    o.globalAlpha = alpha;
    o.strokeStyle = o.fillStyle = colour;
    o.lineWidth = 4;
    o.beginPath(); o.arc(0, 0, 88, 0, Math.PI * 2); o.stroke();
    o.lineWidth = 2.5;
    o.beginPath(); o.arc(0, 0, 64, 0, Math.PI * 2); o.stroke();

    o.font = 'italic 28px "Instrument Serif"';
    textOnCircle(o, 'Paris', 76, -Math.PI / 2, true);
    textOnCircle(o, String(date.getFullYear()), 76, Math.PI / 2, false);
    o.textAlign = 'center';
    o.textBaseline = 'middle';
    o.font = 'italic 34px "Instrument Serif"';
    o.fillText(stampDate, 0, 0);

    o.lineWidth = 4;
    for (let i = -1; i <= 1; i++) {
      o.beginPath();
      for (let x = -320; x <= -98; x += 4) {
        const y = i * 26 + Math.sin(x / 13) * 6;
        if (x === -320) o.moveTo(x, y); else o.lineTo(x, y);
      }
      o.stroke();
    }
    o.restore();
  }

  // The picture is made just after each stroke, while the writing is clearest.
  // That way a phone can open the share sheet the moment the button is tapped.
  let ready = null, prepTimer = 0;
  function prepareImage() {
    clearTimeout(prepTimer);
    prepTimer = setTimeout(() => { ready = renderStory(); }, 300);
  }

  save.addEventListener('click', async () => {
    const blob = await (ready || renderStory());
    if (!blob) return;
    const file = new File([blob], fileName, { type: 'image/png' });

    // Phones: the share sheet, so it can go straight into a story
    if (coarse.matches && navigator.canShare && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return confirmSaved();
      } catch (err) {
        if (err.name === 'AbortError') return;      // they closed the share sheet
      }
    }
    // Everywhere else: a plain download
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    confirmSaved();
  });

  // A quiet "done": the handwritten line changes for a moment (and screen readers hear it)
  const line = document.getElementById('postcardLine');
  const status = document.getElementById('postcardStatus');
  function confirmSaved() {
    line.textContent = 'your postcard is ready';
    status.textContent = 'Postcard saved';
    setTimeout(() => {
      line.textContent = 'turn your window into a postcard';
      status.textContent = '';
    }, 2500);
  }
}

// Small canvas helpers

// Write text around a circle (centred on angle `centre`), upright on top or at the bottom
function textOnCircle(o, text, r, centre, onTop) {
  o.textAlign = 'center';
  o.textBaseline = 'middle';
  const chars = [...text];
  const widths = chars.map(ch => o.measureText(ch).width * 1.18);   // a little letter-spacing
  const total = widths.reduce((a, b) => a + b, 0) / r;              // in radians
  let a = onTop ? centre - total / 2 : centre + total / 2;
  chars.forEach((ch, i) => {
    const step = widths[i] / r;
    const mid = onTop ? a + step / 2 : a - step / 2;
    o.save();
    o.rotate(mid);
    o.translate(r, 0);
    o.rotate(onTop ? Math.PI / 2 : -Math.PI / 2);
    o.fillText(ch, 0, 0);
    o.restore();
    a = onTop ? a + step : a - step;
  });
}
function sizedCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}
function copyCanvas(source) {
  const c = sizedCanvas(source.width, source.height);
  c.getContext('2d').drawImage(source, 0, 0);
  return c;
}
// "#f4ead8" + 0.3 → "rgba(244, 234, 216, 0.3)" (canvas gradients need the alpha inside the colour)
function rgbaFromHex(hex, alpha) {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
// A 96×96 tile of faint light and dark specks
function makeGrain(lightHex) {
  const tile = sizedCanvas(96, 96);
  const t = tile.getContext('2d');
  const img = t.createImageData(96, 96);
  const n = parseInt(lightHex.replace('#', ''), 16);
  for (let i = 0; i < img.data.length; i += 4) {
    const light = Math.random() < 0.5;
    img.data[i] = light ? (n >> 16) & 255 : 0;
    img.data[i + 1] = light ? (n >> 8) & 255 : 0;
    img.data[i + 2] = light ? n & 255 : 0;
    img.data[i + 3] = Math.random() * (light ? 26 : 16);
  }
  t.putImageData(img, 0, 0);
  return tile;
}


/* ---------- 11. Start ---------- */

const { day: currentDay, isPreview } = getCurrentDay();

// Light every lamp; keep the two sconces' lights so their switches can reach them
const sconceLights = {};
GLOWS.forEach(glow => {
  const light = addGlow(glow);
  if (glow.sconce) sconceLights[glow.sconce] = light;
});
buildLayers(currentDay);
buildInterface(currentDay, isPreview);
setupSnow(currentDay === 1);       // on Day 1 the snow itself is the new thing
if (currentDay === 1) setupFog(currentDay);   // Day 1's interaction: write on the steamy window
buildCalendar(currentDay);
setupNote(currentDay);
setupSconces(sconceLights);
setupPanorama();

// On phones the open note sits just above the calendar. The calendar's height
// depends on the font and the countdown, so we measure it and hand it to CSS.
// (We measure the pad + countdown only: the tab beside the pad doesn't add height.)
const calendar = document.querySelector('.calendar');
new ResizeObserver(() => {
  document.documentElement.style.setProperty('--calendar-h', `${Math.ceil(calendar.offsetHeight)}px`);
}).observe(calendar);
