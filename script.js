/* =========================================================
   Librairie de Noël · script.js
   1. Settings         6. Tear-off calendar
   2. Scene data       7. The bookseller's note
   3. Day schedule     8. Wall sconces
   4. Which day?       9. Panorama on phones
   5. Interface       10. Snow, steamy window, side table, bookmarks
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
  // From the back to the front: the fairy lights (unlit bulbs under the lit ones), the ladder,
  // the reading corner, its side table, the blown-out candle, then the armchair's velvets.
  // v = a version number, bumped when the picture is replaced (so browsers fetch the new one)
  'lights-left-off':  { x: 0,      y: 4.172,  w: 31.056, h: 30.598, v: 10, alt: '' },
  'lights-right-off': { x: 72.205, y: 15.299, w: 27.795, h: 19.471, v: 10, alt: '' },
  // The lit bulbs, in three groups per side that twinkle on their own (see 10e)
  'lights-left-a':    { x: 0,      y: 4.172,  w: 31.056, h: 30.598, v: 20, alt: 'Fairy lights along the top shelves on the left.' },
  'lights-left-b':    { x: 0,      y: 4.172,  w: 31.056, h: 30.598, v: 20, alt: '' },
  'lights-left-c':    { x: 0,      y: 4.172,  w: 31.056, h: 30.598, v: 20, alt: '' },
  'lights-right-a':   { x: 72.205, y: 15.299, w: 27.795, h: 19.471, v: 20, alt: 'Fairy lights along the top shelves on the right.' },
  'lights-right-b':   { x: 72.205, y: 15.299, w: 27.795, h: 19.471, v: 20, alt: '' },
  'lights-right-c':   { x: 72.205, y: 15.299, w: 27.795, h: 19.471, v: 20, alt: '' },
  'ladder-static':    { x: 83.307, y: 17.038, w: 12.267, h: 76.565, v: 13, alt: 'A wooden library ladder leaning on the shelves.' },
  // The reading corner holds the rug, armchair, books, and the side table with
  // the reading lamp, the cup of hot chocolate and the candle (all in one picture)
  corner:      { x: 24.689, y: 57.789, w: 67.857, h: 42.211, v: 10, alt: 'A reading corner: a green velvet armchair on a faded purple rug, a pile of books, and a lit lamp on a small round table.',
                  glow: { x: 81.4, y: 62, size: 11 } },
  // The side table again, cut out whole (all its legs and the book shelf underneath), over the corner
  'side-table': { x: 75.311, y: 75.243, w: 11.297, h: 24.131, v: 14, alt: '' },
  // The candle blown out: hidden until someone blows (see 10c)
  'candle-off': { x: 81.366, y: 68.150, w: 3.727,  h: 8.206,  v: 10, alt: '' },
  // The armchair in four other velvets, laid exactly over the green one, hidden until chosen (see 10f)
  'armchair-bordeaux': { x: 57.531, y: 58.136, w: 19.488, h: 33.102, v: 13, alt: '' },
  'armchair-midnight': { x: 57.531, y: 58.136, w: 19.488, h: 33.102, v: 13, alt: '' },
  'armchair-mustard':  { x: 57.531, y: 58.136, w: 19.488, h: 33.102, v: 13, alt: '' },
  'armchair-plum':     { x: 57.531, y: 58.136, w: 19.488, h: 33.102, v: 13, alt: '' },
  tree:         { x: 19.915, y: 18.15,  w: 26.165, h: 79.346, alt: 'A tall Christmas tree with warm lights, glass baubles and parcels wrapped in brown paper.' },
  recordplayer: { x: 1.592,  y: 55.981, w: 19.682, h: 44.159, v: 19, alt: 'An old record player with its lid open, on a wooden cabinet.' },
  phone:        { x: 13.315, y: 60.918, w: 7.143,  h: 12.239, alt: 'A brass and wood rotary telephone.' },
  cat:          { x: 45.846, y: 64.534, w: 8.463,  h: 7.371,  v: 18, alt: 'A ginger cat asleep on a cushion on the windowsill.' },
  // The two poinsettias stand in front of the cat (each one moves on its own, see 10l)
  'poinsettia-left':  { x: 43.168, y: 58.484, w: 5.512, h: 10.640, v: 19, alt: 'A red poinsettia in a pot on the windowsill.' },
  'poinsettia-right': { x: 53.416, y: 55.424, w: 8.463, h: 13.700, v: 19, alt: 'A second red poinsettia on the windowsill.' },
  // The garland over the arch: the pine with unlit bulbs, then three groups of lit bulbs
  'garland-base':   { x: 34.394, y: 1.182, w: 31.910, h: 27.816, v: 20, alt: 'A pine garland with small lights over the arched window.' },
  'garland-glow-a': { x: 34.394, y: 1.182, w: 31.910, h: 27.816, v: 20, alt: '' },
  'garland-glow-b': { x: 34.394, y: 1.182, w: 31.910, h: 27.816, v: 20, alt: '' },
  'garland-glow-c': { x: 34.394, y: 1.182, w: 31.910, h: 27.816, v: 20, alt: '' },
};


/* ---------- 3. Day schedule ----------
   One entry per day. To add a new day later, you only edit its entry here.
   - layer:  name of the object that appears (a key of LAYERS), or null
   - also:   more layers that come with it, without the "arrive" glow
   - interaction: something that becomes touchable from that day on
   - title / text: what the note says (the note is the only thing that
                   introduces today's new thing: there's no circle or label) */

const DAYS = [
  { day: 1,  layer: null,               // the snow itself is the new thing
    title: 'The snow has started',
    text: 'Over the rooftops of Paris the first flakes are drifting past the window. The shop is still empty, but every evening until Christmas something new will find its way inside.' },
  { day: 2,  layer: 'corner', with: ['side-table'],   // with: layers that arrive together with it
    title: 'A reading corner',
    text: 'A worn rug, a deep green armchair, a lamp on a little round table and a pile of books nobody has shelved yet. Every bookshop needs one seat that makes you stay.' },
  { day: 3,  layer: null, also: ['lights-left-off', 'lights-right-off', 'lights-left-a', 'lights-left-b', 'lights-left-c', 'lights-right-a', 'lights-right-b', 'lights-right-c', 'ladder-static'],   // also: layers that arrive quietly
    title: 'Fairy lights',
    text: 'Fairy lights along the top shelves tonight. Touch a bulb to switch them off, and again to switch them back on.' },
  { day: 4,  layer: null, interaction: 'candle',
    also: ['candle-off', 'armchair-bordeaux', 'armchair-midnight', 'armchair-mustard', 'armchair-plum'],
    title: 'A candle to wish on',
    text: 'Blow out the candle and make a wish. Then fold it into the paper plane on the windowsill and send it off over Paris. Oh, and the upholsterer left a few velvet swatches tucked in the armchair.' },
  { day: 5,  layer: null, interaction: 'tonights-read',
    title: 'Tonight’s read',
    text: 'The stack of books by the armchair always knows what you should read tonight. Just ask it.' },
  { day: 6,  layer: 'cat',
    title: 'The shop cat',
    text: 'The shop cat has claimed the windowsill, and the cushion with it. Be gentle: she likes a pet or three.' },
  { day: 7,  layer: 'recordplayer', with: ['poinsettia-left', 'poinsettia-right'], interaction: 'record-player',
    title: 'A song and a star',
    text: 'The old record player in the corner works again. Drop the needle and let it play. And two étoiles de Noël have arrived for the windowsill.' },
  { day: 8,  layer: 'garland-base', with: ['garland-glow-a', 'garland-glow-b', 'garland-glow-c'], interaction: 'globe',
    title: 'Around the world',
    text: 'Give the old globe on the shelf a spin and see where Christmas takes you tonight. And a pine garland now hangs over the window.' },
  // Day 9 is free since the fairy lights moved to day 3 (placeholder until it gets its own thing)
  { day: 9,  layer: null,
    title: 'A quiet evening',
    text: 'Nothing new tonight. Just the snow, the lamps and the fairy lights, and a good book by the window.' },
  { day: 10, layer: 'tree',
    title: 'The tree',
    text: 'A real fir, nearly up to the top shelves, with parcels in brown paper waiting underneath.' },
  // Day 11 is free since the garland moved to day 8 (placeholder until it gets its own thing)
  { day: 11, layer: null,
    title: 'Snow on the rooftops',
    text: 'Nothing new tonight. Watch the snow settle over the rooftops of Paris, and stay a little longer.' },
  { day: 12, layer: 'phone',
    title: 'An old telephone',
    text: 'Brass and polished wood. It hasn’t rung in years. Not yet.' },

  // Days 13–21 are interactions we'll build later. For now: title and text only.
  { day: 13, layer: null, interaction: 'unwrap-parcels',
    title: 'Parcels to unwrap',
    text: 'The parcels under the tree have names on them. One of them is yours.' },
  { day: 14, layer: null, interaction: 'book-of-day',
    title: 'The book of the day',
    text: 'From the pile beside the armchair, one book chosen just for tonight.' },
  { day: 15, layer: null, interaction: 'lights-out',
    title: 'Lights out',
    text: 'Turn the lamps off one by one, and watch the shop glow by the light of the tree alone.' },
  { day: 16, layer: null, interaction: 'decorate-tree',
    title: 'Decorate the tree',
    text: 'A box of glass baubles waits by the tree. Hang them wherever you like.' },
  { day: 17, layer: null, interaction: 'letter',
    title: 'A letter to Paris',
    text: 'Someone left paper and an envelope on the windowsill. Who would you write to in Paris tonight?' },
  { day: 18, layer: null, interaction: 'snowstorm',
    title: 'A snowstorm',
    text: 'The wind picks up and the snow comes down hard. A good night to stay inside.' },
  { day: 19, layer: null, interaction: 'carols',
    title: 'Carols on the record player',
    text: 'Lower the needle onto the old record, and the shop fills with carols.' },
  { day: 20, layer: null, interaction: 'santa-calls',
    title: 'Santa calls',
    text: 'The telephone is ringing. Who would call a bookshop this late on a winter night?' },
  { day: 21, layer: null, interaction: 'reader',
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
    .filter(entry => entry.day <= currentDay)
    .flatMap(entry => [entry.layer, ...(entry.with || []), ...(entry.also || [])])
    .filter(Boolean);
  const today = DAYS[currentDay - 1];
  const arriving = [today.layer, ...(today.with || [])];

  // Walk LAYERS in stacking order, so the corner always sits in front of the fairy lights, etc.
  Object.entries(LAYERS).forEach(([name, layer]) => {
    if (!visible.includes(name)) return;

    const img = document.createElement('img');
    img.className = 'layer';
    img.src = `assets/objects/${name}.webp${layer.v ? `?v=${layer.v}` : ''}`;   // v = bumped when a picture is replaced
    img.alt = layer.alt;
    img.decoding = 'async';
    img.id = `layer-${name}`;
    placeInScene(img, layer);
    if (arriving.includes(name)) img.classList.add('is-new');
    container.appendChild(img);

    // Some objects bring their own light (the reading lamp)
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


/* ---------- 7. The bookseller's note ----------
   The note is on screen by itself and is the only thing that introduces
   today's new thing. "close" folds it into a small paper tab; the tab opens
   it again. The folded state is kept per day. */

const FOLDED_KEY = 'librairie-de-noel:folded';      // days whose note was folded away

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
  // From day 2, a whispered hint about the bookmarks at the end of the note
  document.getElementById('notePsst').hidden = currentDay < 2;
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

  // Start folded on phones (the note would cover the window: there it's just the
  // tab by the calendar, opened with a tap) and if you folded today's note before.
  // Otherwise it arrives after the intro.
  const isPhone = window.matchMedia('(max-width: 639px)').matches;
  if (isPhone || getFolded().includes(currentDay)) {
    note.classList.add('is-folded');
    tab.hidden = false;
  } else {
    note.classList.add('is-entering');
  }

  close.addEventListener('click', () => fold());
  tab.addEventListener('click', unfold);

  // Esc while the note has focus folds it, like closing a dialog
  note.addEventListener('keydown', event => {
    if (event.key === 'Escape') fold();
  });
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

// Every sound is made by the browser itself (Web Audio, no sound files) and goes
// through one master volume, so the speaker toggle (top right) silences them all:
// the sconces, and later the record player and Santa's call.
// Browsers only allow sound after the visitor has clicked or touched something,
// and that's the only time we ever start one.
const SOUND_KEY = 'librairie-de-noel:sound';
const sound = { ctx: null, master: null, on: true };
try { sound.on = localStorage.getItem(SOUND_KEY) !== 'off'; } catch { /* blocked: default on */ }

// The output to connect a sound to, or null when sound is off / not possible
function soundOut() {
  if (!sound.on) return null;
  try {
    if (!sound.ctx) {
      sound.ctx = new (window.AudioContext || window.webkitAudioContext)();
      sound.master = sound.ctx.createGain();
      sound.master.connect(sound.ctx.destination);
    }
    if (sound.ctx.state === 'suspended') sound.ctx.resume();
    return sound.master;
  } catch { return null; }
}

function setupSoundToggle() {
  const button = document.getElementById('soundToggle');
  const label = document.getElementById('soundLabel');
  const show = () => {
    label.textContent = sound.on ? 'sound on' : 'sound off';
    button.classList.toggle('is-off', !sound.on);
  };
  show();
  button.addEventListener('click', () => {
    sound.on = !sound.on;
    try { localStorage.setItem(SOUND_KEY, sound.on ? 'on' : 'off'); } catch { /* fine */ }
    if (sound.master) sound.master.gain.setTargetAtTime(sound.on ? 1 : 0, sound.ctx.currentTime, 0.05);
    show();
    if (sound.on) clickSound();
  });
}

// A very quiet, tiny "click"
function clickSound() {
  const out = soundOut();
  if (!out) return;
  const ctx = sound.ctx;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1400, t);
  osc.frequency.exponentialRampToValueAtTime(500, t + 0.03);
  gain.gain.setValueAtTime(0.03, t);                       // very quiet
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
  osc.connect(gain).connect(out);
  osc.start(t);
  osc.stop(t + 0.06);
}

// Soft noise through a band-pass filter: the base of the "puff" and the "whoosh".
// from / to = the filter's pitch at the start and the end, peak = loudness.
function airSound({ duration, from, to, peak, attack }) {
  const out = soundOut();
  if (!out) return;
  const ctx = sound.ctx;
  const t = ctx.currentTime;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(peak, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  noise.connect(filter).connect(gain).connect(out);
  noise.start(t);
  noise.stop(t + duration);
}

// Blowing out the candle: a short, soft breath
const puffSound = () => airSound({ duration: 0.32, from: 900, to: 420, peak: 0.09, attack: 0.03 });
// A paper plane taking off: a slow rising swish
const whooshSound = () => airSound({ duration: 0.9, from: 380, to: 1500, peak: 0.05, attack: 0.25 });
// A page turning: a quick papery flick, then the page settling
function pageSound() {
  airSound({ duration: 0.22, from: 3200, to: 1400, peak: 0.05, attack: 0.02 });
  setTimeout(() => airSound({ duration: 0.3, from: 1600, to: 700, peak: 0.03, attack: 0.04 }), 140);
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


/* ---------- 10b. Every day: a steamy window you can write on ----------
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

function setupFog(currentDay, isPreview) {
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
  // A thin fingertip line: ~14px with a mouse, ~12px on a phone (fingers are less precise,
  // but a thinner line lets you write smaller words on the small glass).
  function brushSize() {                              // in canvas pixels; the soft edge adds a bit
    return (coarse.matches ? 12 : 14) * dpr * 1.3;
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

  /* --- The postcard: a 1080×1920 story picture ---
     The window (room picture + the snow as it is now + the fog with the
     writing) centred on night plum, the shop name and the date under it.
     Every image is from this site, so the canvas can be exported. */
  const maskImg = new Image();                        // alpha PNG: opaque only on the glass
  maskImg.src = 'assets/window-mask.png?v=17';
  // Today's real date (a ?day= preview shows the date of the day you're previewing)
  const date = isPreview ? dateOfDay(currentDay) : new Date();
  const dateText = formatShortDate(date);                                         // "5 December"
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
      g.drawImage(maskImg, 0, 0, glass.width, glass.height);   // alpha PNG: keeps only the glass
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


/* ---------- 10c. The side table: the candle (from day 4) and the cup (from day 5) ----------
   Both are painted into the reading corner picture (corner.webp). Here we only add
   what moves: the candle's warm glow and the steam over the cup.
   From day 4 the candle can be blown out: a picture of the blown-out candle
   (candle-off.webp) fades in over the lit one, a thread of smoke rises from the
   wick, and a little handwritten line suggests making a wish. Click it again to
   light it. Positions are % of the scene, measured on corner.webp. */

const TABLE = {
  flame: { x: 83.11, y: 71.55 },    // the middle of the candle flame (its glow)
  wick: { x: 83.15, y: 71.6 },      // the wick: the button and the smoke start here
  cup: { x: 78.46, y: 71.7 },       // the rim of the cup (the steam starts here)
};
const WISH_LINE = 'Close your eyes & make a Christmas wish… then send it to Paris.';

function setupTable(currentDay) {
  if (currentDay < 2) return;                          // the table arrives with the reading corner
  const scene = document.getElementById('scene');
  const inner = scene.querySelector('.scene__inner');

  // Always on, from day 2: the candle flame glows and flickers, the cup steams
  const glow = addGlow({ x: TABLE.flame.x, y: TABLE.flame.y, size: 3.2, speed: 3.7, delay: 0 });
  glow.classList.add('light--candle');
  const steam = document.getElementById('steam');
  placeInScene(steam, TABLE.cup);
  steam.hidden = false;

  // Day 4 on: click the candle to blow it out, and again to light it
  if (currentDay >= 4) {
    const smoke = candleSmoke();
    const line = document.createElement('p');
    line.className = 'wish-line';
    line.textContent = WISH_LINE;
    line.setAttribute('role', 'status');               // read out once, when it appears
    placeInScene(line, { x: TABLE.wick.x, y: TABLE.wick.y + 6 });
    let lineTimer = 0;

    // A round button about 28px around the wick (56px across: easy to hit, even with a finger)
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'candle-spot';
    placeInScene(button, TABLE.wick);
    let lit = true;
    const label = () => button.setAttribute('aria-label', lit ? 'Blow out the candle' : 'Light the candle');
    label();

    // Hover (or keyboard focus): the flame's glow grows a little, while it's lit
    const hover = on => glow.classList.toggle('is-hover', on && lit);
    button.addEventListener('pointerenter', () => hover(true));
    button.addEventListener('pointerleave', () => hover(false));
    button.addEventListener('focus', () => hover(true));
    button.addEventListener('blur', () => hover(false));

    button.addEventListener('click', () => {
      lit = !lit;
      scene.classList.toggle('is-candle-out', !lit);   // shows candle-off.webp (style.css)
      glow.classList.toggle('is-off', !lit);
      glow.classList.remove('is-hover');
      clearTimeout(lineTimer);
      if (!lit) {
        smoke.puff();
        puffSound();
        line.textContent = WISH_LINE;
        line.classList.add('is-shown');
        lineTimer = setTimeout(() => line.classList.remove('is-shown'), 6000);
      } else {
        line.classList.remove('is-shown');
      }
      label();
    });
    glow.after(smoke.canvas);                          // over the candle, under the interface
    inner.append(line, button);
  }

  // Day 5 on: a hand over the cup makes the steam rise a little more
  if (currentDay >= 5) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'table-spot';
    button.setAttribute('aria-label', 'Hold your hand over the hot chocolate');
    placeInScene(button, { x: TABLE.cup.x, y: TABLE.cup.y + 1.6 });
    const strong = on => steam.classList.toggle('is-strong', on);
    button.addEventListener('pointerenter', () => strong(true));
    button.addEventListener('pointerleave', () => strong(false));
    button.addEventListener('focus', () => strong(true));
    button.addEventListener('blur', () => strong(false));
    let tapTimer = 0;                                  // phones have no hover: a tap = 3 seconds
    button.addEventListener('click', () => {
      strong(true);
      clearTimeout(tapTimer);
      tapTimer = setTimeout(() => { if (document.activeElement !== button) strong(false); }, 3000);
    });
    inner.append(button);
  }
}

// The smoke of a blown-out candle: a thin grey thread that rises slowly, sways and
// fades (about 2.5s). Drawn on a small canvas above the wick, only while it moves.
function candleSmoke() {
  const canvas = document.createElement('canvas');
  canvas.className = 'candle-smoke';
  canvas.setAttribute('aria-hidden', 'true');
  placeInScene(canvas, { x: TABLE.wick.x - 3, y: TABLE.wick.y - 18, w: 6, h: 18 });
  const ctx = canvas.getContext('2d');
  let width = 0, height = 0, start = 0, frame = 0;
  const puffs = [];

  function draw(now) {
    const t = (now - start) / 1000;
    ctx.clearRect(0, 0, width, height);
    // a new puff every frame for the first 0.9s: together they make one thread
    if (t < 0.9) puffs.push({ born: t, phase: Math.random() * Math.PI * 2 });
    const unit = height / 100;
    let alive = false;
    for (const p of puffs) {
      const age = t - p.born;
      const life = 1.6;
      if (age > life) continue;
      alive = true;
      const k = age / life;                                    // 0 → 1 over its life
      const y = height - 2 - k * height * 0.92;                // rises to near the top
      const x = width / 2 + Math.sin(age * 2.4 + p.phase * 0.25 + p.born * 6) * k * width * 0.22;
      const r = (0.6 + k * 2.6) * unit;                        // thin at the wick, wider higher up
      ctx.fillStyle = `rgba(190, 184, 178, ${0.2 * (1 - k) * Math.min(1, age * 6)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (alive || t < 0.9) frame = requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, width, height);
  }

  return {
    canvas,
    puff() {
      if (reduceMotion) return;                                // no moving smoke
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cancelAnimationFrame(frame);
      puffs.length = 0;
      start = performance.now();
      frame = requestAnimationFrame(draw);
    },
  };
}


/* ---------- 10d. Hidden bookmarks (from day 2) ----------
   Four single books on the shelves hide a ribbon bookmark. Hover or focus:
   the ribbon slides up out of the book. Click (or tap): a small paper note
   with a Christmas classic. Spines measured on room-empty.webp, in % of the
   scene: x = the spine's centre, y = its top, h = its height. Chosen away from
   the window and from the objects that arrive later (tree, record player). */

const BOOKMARKS = [
  { x: 11.5, y: 46.4, h: 8.6,                     // left bookcase, lower shelf
    title: 'A Christmas Carol', by: 'Charles Dickens, 1843',
    text: '“I will honour Christmas in my heart, and try to keep it all the year.”' },
  { x: 17.95, y: 37.8, h: 7.3,                    // left bookcase, upper shelf
    title: 'Little Women', by: 'Louisa May Alcott, 1868',
    text: '“Christmas won’t be Christmas without any presents.”' },
  { x: 75.65, y: 39.6, h: 6.6, hint: true,        // right bookcase, upper shelf (its ribbon peeks out)
    title: 'The Gift of the Magi', by: 'O. Henry, 1905',
    text: 'A young couple in New York with almost no money on Christmas Eve. Each secretly sells the thing they treasure most, to buy a present for the other.' },
  { x: 73.9, y: 48.9, h: 6,                       // right bookcase, lower shelf
    title: 'The Nutcracker and the Mouse King', by: 'E.T.A. Hoffmann, 1816',
    text: 'On Christmas Eve a girl named Marie is given a wooden nutcracker. At midnight it comes alive and leads the toys into battle against the Mouse King.' },
];

// The ribbon: a thin strip with a forked (swallowtail) end at the top
const RIBBON_SVG = '<svg class="bookmark__ribbon" viewBox="0 0 8 14" aria-hidden="true"><path d="M1 0 L4 3.2 L7 0 V14 H1 Z" fill="currentColor"/></svg>';

function setupBookmarks(currentDay) {
  if (currentDay < 2) return;
  const container = document.getElementById('bookmarks');
  const note = document.getElementById('bookmarkNote');
  const close = document.getElementById('bookmarkClose');
  let openedFrom = null;

  BOOKMARKS.forEach(book => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = book.hint ? 'bookmark bookmark--hint' : 'bookmark';
    button.setAttribute('aria-label', 'Open a hidden bookmark');
    button.setAttribute('aria-expanded', 'false');
    button.style.left = book.x + '%';
    button.style.top = book.y + '%';
    button.style.height = book.h + '%';
    button.innerHTML = `<span class="bookmark__slot">${RIBBON_SVG}</span>`;
    button.addEventListener('click', () => (openedFrom === button ? hide() : show(book, button)));
    container.append(button);
  });

  function show(book, button) {
    if (openedFrom) openedFrom.setAttribute('aria-expanded', 'false');
    openedFrom = button;
    button.setAttribute('aria-expanded', 'true');
    document.getElementById('bookmarkTitle').textContent = book.title;
    document.getElementById('bookmarkText').textContent = book.text;
    document.getElementById('bookmarkBy').textContent = book.by;
    note.hidden = false;
    place(button);
    note.focus({ preventScroll: true });
  }

  // Next to the book (on the side towards the middle of the room), kept on screen.
  // Phones: centred, under the title.
  function place(button) {
    const r = button.getBoundingClientRect();
    const w = note.offsetWidth, h = note.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    let left, top;
    if (vw < 640) {
      left = (vw - w) / 2;
      top = 96;                                        // clear of the title (and the tape)
    } else {
      left = r.left + r.width / 2 < vw / 2 ? r.right + 16 : r.left - 16 - w;
      top = r.top - 24;
    }
    note.style.left = `${clamp(left, 16, vw - w - 16)}px`;
    note.style.top = `${clamp(top, 72, vh - h - 16)}px`;
  }

  // returnFocus: back to the book for keyboard users ("close", Esc), not after a click elsewhere
  function hide(returnFocus = true) {
    if (!openedFrom) return;
    note.hidden = true;
    openedFrom.setAttribute('aria-expanded', 'false');
    if (returnFocus) openedFrom.focus({ preventScroll: true });
    openedFrom = null;
  }

  close.addEventListener('click', () => hide());
  note.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  // A click anywhere else puts the bookmark back
  document.addEventListener('pointerdown', e => {
    if (openedFrom && !note.contains(e.target) && !e.target.closest('.bookmark')) hide(false);
  });
  window.addEventListener('resize', () => { if (openedFrom) place(openedFrom); });
  document.getElementById('stage').addEventListener('scroll', () => {
    if (openedFrom && window.innerWidth >= 640) place(openedFrom);
  }, { passive: true });
}


/* ---------- 10e. Fairy lights (from day 3) ----------
   Two strings of fairy lights along the top shelves. Each string is two pictures in
   the same place: the unlit bulbs (always there) and the lit ones on top, which
   fade out when switched off. Click (or tap) a bulb to switch them. The pictures
   are big and mostly transparent, so they never take clicks themselves (that would
   block the bookmarks and the window). Instead we read the unlit bulbs' alpha
   once, and check whether the pointer is within ~10px of a bulb.
   Keyboard and screen readers get a real (hidden) button.
   The lit bulbs come in groups (three per string, three on the garland from day 8)
   that twinkle on their own (style.css); the switch turns them all off and on. */

const BULB_RADIUS = 10;    // CSS px around the pointer
const BULB_ALPHA = 0.3;    // how opaque a pixel must be to count as a bulb
const GARLAND_BULB_ALPHA = 0.6;   // the garland's lit bulbs have soft halos: only their bright centres count

// Reads a picture's alpha at its natural size, once. Returns a test:
// "is there a pixel more opaque than minAlpha within radius CSS px of this point?"
// (radius 0 = just the pixel under the pointer)
function pixelReader(img, radius, minAlpha) {
  const w = img.naturalWidth, h = img.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const o = canvas.getContext('2d', { willReadFrequently: true });
  o.drawImage(img, 0, 0);
  const data = o.getImageData(0, 0, w, h).data;
  const solid = new Uint8Array(w * h);
  for (let i = 0; i < solid.length; i++) solid[i] = data[i * 4 + 3] > minAlpha * 255;

  return (clientX, clientY) => {
    const r = img.getBoundingClientRect();
    const scale = w / r.width;                          // picture pixels per CSS pixel
    const cx = (clientX - r.left) * scale, cy = (clientY - r.top) * scale;
    const rad = radius * scale;
    if (rad < 1) {                                      // just the pixel under the pointer
      const x = Math.floor(cx), y = Math.floor(cy);
      return x >= 0 && y >= 0 && x < w && y < h && solid[y * w + x] === 1;
    }
    if (cx < -rad || cy < -rad || cx > w + rad || cy > h + rad) return false;
    for (let y = Math.max(0, Math.floor(cy - rad)); y <= Math.min(h - 1, cy + rad); y++) {
      for (let x = Math.max(0, Math.floor(cx - rad)); x <= Math.min(w - 1, cx + rad); x++) {
        if ((x - cx) ** 2 + (y - cy) ** 2 <= rad * rad && solid[y * w + x]) return true;
      }
    }
    return false;
  };
}

function setupFairyLights(currentDay) {
  if (currentDay < 3) return;
  const scene = document.getElementById('scene');
  const inner = scene.querySelector('.scene__inner');
  const unlit = ['lights-left-off', 'lights-right-off'].map(n => document.getElementById(`layer-${n}`));
  let on = true;

  // Every lit group twinkles on its own: 2.8s, 3.7s or 4.6s, each from a random moment
  const TWINKLE = { a: 2.8, b: 3.7, c: 4.6 };
  const groups = ['lights-left', 'lights-right', 'garland-glow'].flatMap(side =>
    ['a', 'b', 'c'].map(g => ({ g, img: document.getElementById(`layer-${side}-${g}`) })))
    .filter(x => x.img);
  groups.forEach(({ g, img }) => {
    img.classList.add('glow-group');
    img.style.setProperty('--twinkle-d', `${TWINKLE[g]}s`);
    img.style.setProperty('--twinkle-delay', `${-Math.random() * TWINKLE[g] * 2}s`);
    // the garland arrives on day 8: let it arrive first, then twinkle
    img.addEventListener('animationend', e => { if (e.animationName === 'arrive') img.classList.remove('is-new'); });
  });
  // The garland's bulbs can be clicked too (they sit over the steamy glass)
  const garlandBulbs = ['a', 'b', 'c'].map(g => document.getElementById(`layer-garland-glow-${g}`)).filter(Boolean);

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'visually-hidden lights-switch';
  button.textContent = 'Toggle fairy lights';
  button.setAttribute('aria-pressed', 'true');        // pressed = on
  button.addEventListener('click', toggle);
  inner.append(button);

  function toggle() {
    on = !on;
    scene.classList.toggle('lights-off', !on);
    button.setAttribute('aria-pressed', String(on));
    clickSound();
  }

  let hit = () => false, hitGarland = () => false;
  Promise.all(unlit.map(img => img.decode())).then(() => {
    const readers = unlit.map(img => pixelReader(img, BULB_RADIUS, BULB_ALPHA));
    hit = (x, y) => readers.some(onBulb => onBulb(x, y));
  }).catch(() => { /* no clicks on the pictures: the button still works */ });
  Promise.all(garlandBulbs.map(img => img.decode())).then(() => {
    const readers = garlandBulbs.map(img => pixelReader(img, BULB_RADIUS, GARLAND_BULB_ALPHA));
    hitGarland = (x, y) => readers.some(onBulb => onBulb(x, y));
  }).catch(() => {});

  // Only clicks that didn't land on something of their own (the globe wins over the bulbs)
  const free = target => !target.closest('button, a, .fog, .note');
  const onLights = e => !onGlobe(e.clientX, e.clientY) && (
    (free(e.target) && hit(e.clientX, e.clientY)) ||
    (!e.target.closest('button, a, .note') && hitGarland(e.clientX, e.clientY)));
  inner.addEventListener('pointerdown', e => {                     // a garland bulb over the glass: not a wipe of the steam
    if (!e.target.closest('button, a, .note') && !onGlobe(e.clientX, e.clientY) && hitGarland(e.clientX, e.clientY)) e.stopPropagation();
  }, true);
  inner.addEventListener('click', e => {
    if (onLights(e)) toggle();
  });
  inner.addEventListener('pointermove', e => {
    inner.classList.toggle('is-over-lights', onLights(e));
  });
}


/* ---------- 10f. The armchair's velvets (from day 4) ----------
   Click (or tap) the armchair: the upholsterer's swatches, a little card of five
   velvets. Each velvet is its own painted picture of the chair, laid exactly over
   the green one and hidden (opacity 0) until chosen. Emerald = the original, no
   picture. The pictures are big and mostly transparent, so like the fairy lights
   they never take clicks: we read the alpha of one of them and check whether the
   click landed on the chair itself. Not saved: a refresh brings back the green. */

const VELVETS = [
  { name: 'emerald',       layer: null },              // the original chair
  { name: 'bordeaux',      layer: 'armchair-bordeaux' },
  { name: 'midnight blue', layer: 'armchair-midnight' },
  { name: 'mustard',       layer: 'armchair-mustard' },
  { name: 'plum',          layer: 'armchair-plum' },
];
const CHAIR_ALPHA = 0.3;

function setupArmchair(currentDay) {
  if (currentDay < 4) return;
  const inner = document.querySelector('.scene__inner');
  const card = document.getElementById('fabric');
  const list = document.getElementById('swatches');
  const nameText = document.getElementById('fabricName');
  const pics = VELVETS.filter(v => v.layer).map(v => document.getElementById(`layer-${v.layer}`));
  pics.forEach(img => img.classList.add('armchair-velvet'));

  // For keyboards and screen readers: a real (hidden) button
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'visually-hidden chair-switch';
  button.textContent = 'Choose a velvet for the armchair';
  button.setAttribute('aria-expanded', 'false');
  button.addEventListener('click', () => (card.hidden ? open() : close()));
  inner.append(button);

  // Crossfade (400ms) with no green showing halfway. The pictures keep their order:
  // a velvet ABOVE the one on show fades in over it, then the old one goes;
  // a velvet BELOW it appears at once underneath, and the one on top fades away.
  let shown = null;
  const set = (img, on, instant) => {
    if (instant) img.style.transition = 'none';
    img.classList.toggle('is-shown', on);
    if (instant) { void img.offsetWidth; img.style.transition = ''; }
  };
  function wear(velvet) {
    const next = velvet.layer ? document.getElementById(`layer-${velvet.layer}`) : null;
    if (next === shown) return;
    const old = shown;
    shown = next;
    if (next && (!old || pics.indexOf(next) > pics.indexOf(old))) {
      set(next, true);
      if (old) setTimeout(() => { if (shown !== old) set(old, false, true); }, 400);
    } else {
      if (next) set(next, true, true);
      if (old) set(old, false);
    }
  }

  VELVETS.forEach((velvet, i) => {
    const swatch = document.createElement('button');
    swatch.type = 'button';
    swatch.className = `swatch swatch--${velvet.name.split(' ')[0]}`;
    swatch.setAttribute('aria-label', `${velvet.name} velvet`);
    swatch.setAttribute('aria-pressed', String(i === 0));
    swatch.addEventListener('click', () => {
      wear(velvet);
      nameText.textContent = `${velvet.name} velvet`;
      list.querySelectorAll('.swatch').forEach(b => b.setAttribute('aria-pressed', String(b === swatch)));
    });
    list.append(swatch);
  });

  let openedAt = null;                                 // where the chair was clicked (for placing the card)
  function open(point) {
    openedAt = point || null;
    card.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    place();
    card.focus({ preventScroll: true });
  }
  function close(returnFocus = true) {
    if (card.hidden) return;
    card.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    if (returnFocus && !openedAt) button.focus({ preventScroll: true });
  }
  document.getElementById('fabricClose').addEventListener('click', () => close());
  card.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  // Clicks on the chair itself (alpha > 0.3 on the bordeaux picture)
  let onChair = () => false;
  pics[0].decode().then(() => {
    onChair = pixelReader(pics[0], 0, CHAIR_ALPHA);
  }).catch(() => { /* no clicks on the picture: the hidden button still works */ });
  // (the book stack's button overlaps the chair's left edge: the chair's pixels win there)
  const free = target => !target.closest('button:not(.reads-spot), a, .fog, .note');
  inner.addEventListener('click', e => {
    if (!free(e.target) || !onChair(e.clientX, e.clientY)) return;
    card.hidden ? open({ x: e.clientX, y: e.clientY }) : close(false);
  });
  inner.addEventListener('pointermove', e => {
    inner.classList.toggle('is-over-chair', free(e.target) && onChair(e.clientX, e.clientY));
  });
  // A click anywhere else puts the swatches away (but not the click that opens them)
  document.addEventListener('pointerdown', e => {
    if (card.hidden || card.contains(e.target) || e.target === button) return;
    if (free(e.target) && onChair(e.clientX, e.clientY)) return;
    close(false);
  });

  // Desktop: left of the armchair, level with its back. Phones: centred, under the title.
  function place() {
    const r = pics[0].getBoundingClientRect();
    const w = card.offsetWidth, h = card.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    const left = vw < 640 ? (vw - w) / 2 : r.left - 24 - w;
    const top = vw < 640 ? 96 : r.top;
    card.style.left = `${clamp(left, 16, vw - w - 16)}px`;
    card.style.top = `${clamp(top, 72, vh - h - 16)}px`;
  }
  window.addEventListener('resize', () => { if (!card.hidden) place(); });
  return (x, y) => onChair(x, y);                      // "is this point on the chair?" (for the book stack)
}


/* ---------- 10g. A wish for Paris (from day 4) ----------
   A paper plane rests on the windowsill. Click it: a slip of paper to write a wish
   on. "fold & fly" folds the paper into the plane, which glides up to the window,
   goes through the glass and climbs over the rooftops (drawn inside the window's
   mask, behind the steam), until it's only a tiny warm star in the sky. Each wish
   adds a star, for this visit only. The wish is never sent or saved anywhere.
   After the candle is blown out, the plane glows softly to invite a click. */

const PLANE = { x: 43, y: 64.19, w: 3.2 };            // on the little book stack, a little in front of the left poinsettia (% of the scene)
const WINDOW_MIDDLE = { x: 50, y: 45 };                 // where it goes through the glass
// The folded plane, nose to the left: top wing, the fold underneath, the near wing's shade.
// The one resting on the books is tilted a little (style.css), over a soft
// contact shadow (only shown on the books, not in flight).
const PLANE_SVG = `<svg viewBox="0 0 40 24" aria-hidden="true" focusable="false">
  <ellipse class="plane__shadow" cx="20" cy="22.6" rx="14" ry="1.6"/>
  <ellipse class="plane__shadow" cx="20" cy="22.4" rx="9" ry="1"/>
  <g class="plane__body">
    <path class="plane__fold" d="M16 15 L38 2 L21 22 Z"/>
    <path class="plane__wing" d="M2 12 L38 2 L16 15 Z"/>
    <path class="plane__shade" d="M2 12 L16 15 L14 18.5 Z"/>
  </g>
</svg>`;

function setupWish(currentDay) {
  if (currentDay < 4) return;
  const scene = document.getElementById('scene');
  const inner = scene.querySelector('.scene__inner');
  const sky = document.getElementById('sky');
  const card = document.getElementById('wishCard');
  const text = document.getElementById('wishText');
  const status = document.getElementById('wishStatus');
  placeInScene(sky, WINDOW_GLASS);
  sky.hidden = false;

  // The plane on the sill (a real button)
  const plane = document.createElement('button');
  plane.type = 'button';
  plane.className = 'wish-plane';
  plane.setAttribute('aria-label', 'Write a wish for Paris');
  plane.setAttribute('aria-expanded', 'false');
  plane.innerHTML = PLANE_SVG;
  placeInScene(plane, PLANE);
  document.getElementById('layers').after(plane);     // in the room: under the lamp light and the shade
  plane.addEventListener('click', () => (card.hidden ? open() : close()));

  function open() {
    plane.classList.add('is-used');                    // it has been found: no more glowing invitation
    card.hidden = false;
    card.classList.remove('is-folding');
    plane.setAttribute('aria-expanded', 'true');
    place();
    text.focus({ preventScroll: true });
  }
  function close(returnFocus = true) {
    if (card.hidden) return;
    card.hidden = true;
    plane.setAttribute('aria-expanded', 'false');
    if (returnFocus) plane.focus({ preventScroll: true });
  }
  document.getElementById('wishClose').addEventListener('click', () => close());
  card.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('pointerdown', e => {
    if (!card.hidden && !flying && !card.contains(e.target) && !plane.contains(e.target)) close(false);
  });

  // Desktop: to the right of the plane (so the window stays clear for the flight). Phones: centred.
  function place() {
    const r = plane.getBoundingClientRect();
    const w = card.offsetWidth, h = card.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    const left = vw < 640 ? (vw - w) / 2 : r.right + 24;
    const top = vw < 640 ? 96 : r.bottom - h;
    card.style.left = `${clamp(left, 16, vw - w - 16)}px`;
    card.style.top = `${clamp(top, 72, vh - h - 16)}px`;
  }
  window.addEventListener('resize', () => { if (!card.hidden) place(); });

  // fold & fly
  let flying = false;
  document.getElementById('wishFly').addEventListener('click', async () => {
    if (flying) return;
    flying = true;
    const star = nextStar();
    if (reduceMotion) {                                 // no flight: the paper goes, the star appears
      card.hidden = true;
      addStar(star);
      done();
      return;
    }
    whooshSound();
    await foldCard();
    card.hidden = true;
    plane.classList.add('is-away');                    // the plane on the sill is the one that flies
    await flyInside();
    await flyOutside(star);
    done();
  });

  function done() {
    text.value = '';                                   // the wish is gone: nothing is kept
    plane.setAttribute('aria-expanded', 'false');
    plane.classList.remove('is-away');                 // a fresh sheet folded on the sill
    status.textContent = 'Your wish flew out over Paris. A new star is shining in the sky.';
    flying = false;
  }

  // 1. The paper folds into the plane: it closes up, turns, and shrinks onto the sill (0.8s)
  function foldCard() {
    const c = card.getBoundingClientRect();
    const p = plane.getBoundingClientRect();
    const dx = p.left + p.width / 2 - (c.left + c.width / 2);
    const dy = p.top + p.height / 2 - (c.top + c.height / 2);
    card.classList.add('is-folding');
    return card.animate([
      { transform: 'none', opacity: 1 },
      { transform: 'perspective(600px) rotateX(55deg) scale(0.75, 0.5)', opacity: 1, offset: 0.35 },
      { transform: `translate(${dx * 0.6}px, ${dy * 0.6}px) perspective(600px) rotateY(50deg) scale(0.3, 0.2) rotate(-12deg)`, opacity: 0.9, offset: 0.75 },
      { transform: `translate(${dx}px, ${dy}px) scale(0.06) rotate(-20deg)`, opacity: 0 },
    ], { duration: 800, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }).finished;
  }

  // A flying copy of the plane, in a box (the room or the sky) whose origin is (ox, oy) in scene %
  function flyer(parent, widthPercent) {
    const el = document.createElement('div');
    el.className = 'plane-flyer';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = PLANE_SVG;
    el.style.width = widthPercent + '%';
    parent.append(el);
    return el;
  }
  const sceneSize = () => ({ w: inner.offsetWidth, h: inner.offsetHeight });

  // 2. In the room: from the sill, a curve up and over to the middle of the glass (1.4s)
  function flyInside() {
    const { w, h } = sceneSize();
    const el = flyer(inner, PLANE.w);
    plane.after(el);
    const p0 = PLANE, c = { x: 61, y: 47 }, p1 = WINDOW_MIDDLE;   // a quadratic curve
    const frames = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16, u = 1 - t;
      const x = u * u * p0.x + 2 * u * t * c.x + t * t * p1.x;
      const y = u * u * p0.y + 2 * u * t * c.y + t * t * p1.y;
      const tilt = 14 * Math.sin(Math.PI * t) - 6 * t;          // nose up on the climb, then level
      frames.push({ transform: `translate(${x / 100 * w}px, ${y / 100 * h}px) rotate(${tilt}deg) scale(${1 + 0.1 * t})` });
    }
    return el.animate(frames, { duration: 1400, easing: 'ease-in-out' }).finished.then(() => el.remove());
  }

  // 3. Outside: inside the window's mask, it climbs, wobbles and shrinks into a star (3s)
  function flyOutside(star) {
    const { w, h } = sceneSize();
    const gx = x => (x - WINDOW_GLASS.x) / 100 * w;              // scene % → px inside the sky box
    const gy = y => (y - WINDOW_GLASS.y) / 100 * h;
    const el = flyer(sky, PLANE.w / WINDOW_GLASS.w * 100);
    const frames = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      const e = 1 - Math.pow(1 - t, 2);                           // slows down as it goes far
      const x = WINDOW_MIDDLE.x + (star.x - WINDOW_MIDDLE.x) * e + Math.sin(t * Math.PI * 3) * 1.2 * (1 - t);
      const y = WINDOW_MIDDLE.y + (star.y - WINDOW_MIDDLE.y) * e;
      const wobble = Math.sin(t * Math.PI * 4) * 7 * (1 - t);
      frames.push({
        transform: `translate(${gx(x)}px, ${gy(y)}px) rotate(${wobble - 4}deg) scale(${1.1 - 1.02 * e})`,
        opacity: t < 0.85 ? 1 : 1 - (t - 0.85) / 0.15,
      });
    }
    const flight = el.animate(frames, { duration: 3000, easing: 'linear' }).finished;
    setTimeout(() => addStar(star), 2700);                        // the star lights as the plane fades
    return flight.then(() => el.remove());
  }

  // Stars: the first one high under the arch, the next ones scattered around it
  let count = 0;
  function nextStar() {
    count += 1;
    if (count === 1) return { x: 50, y: 15 };
    const angle = count * 2.4;                                    // spread them out (golden angle)
    const r = 1.6 + Math.min(count, 12) * 0.55;
    return { x: 50 + Math.cos(angle) * r * 1.4, y: 16 + Math.abs(Math.sin(angle)) * r * 1.6 };
  }
  function addStar(star) {
    const el = document.createElement('span');
    el.className = 'wish-star';
    el.style.left = (star.x - WINDOW_GLASS.x) / WINDOW_GLASS.w * 100 + '%';
    el.style.top = (star.y - WINDOW_GLASS.y) / WINDOW_GLASS.h * 100 + '%';
    el.style.setProperty('--twinkle', `${3.2 + Math.random() * 2.4}s`);
    el.style.setProperty('--twinkle-delay', `${-Math.random() * 4}s`);
    sky.append(el);
  }
}


/* ---------- 10h. Tonight's read (from day 5) ----------
   The stack of books on the floor, left of the armchair, is an invisible button.
   It opens a little card: two questions (the mood, and how long you'll stay up),
   and the bookseller pulls a book off the shelf for you. "another pick" gives the
   next book of the same mood. Nothing is saved or sent anywhere. */

const BOOK_STACK = { x: 53.22, y: 76.50, w: 5.40, h: 13.07 };   // % of the scene

const MOODS = [
  { mood: 'cozy',     answer: 'wrapped in a blanket' },
  { mood: 'dark',     answer: 'a candle and a mystery' },
  { mood: 'romance',  answer: 'a little heart flutter' },
  { mood: 'magical',  answer: 'snow and a bit of magic' },
];
const FEELS = [
  { feel: 'dreamy',   answer: 'slow and dreamy' },
  { feel: 'gripping', answer: 'can’t put it down' },
  { feel: 'light',    answer: 'light and funny' },
];
const LENGTHS = [
  { length: 'short',  answer: 'just a chapter or two' },
  { length: 'medium', answer: 'until the candle burns down' },
  { length: 'long',   answer: 'who needs sleep?' },
];

// mood → its three books, each tagged with how it reads (feel) and how long it is (length)
const BOOKS = {
  cozy: [
    { title: 'Before the Coffee Gets Cold', author: 'Toshikazu Kawaguchi', feel: 'dreamy', length: 'short', note: 'short enough to finish before your tea goes cold.' },
    { title: 'The Little Paris Bookshop', author: 'Nina George', feel: 'dreamy', length: 'medium', note: 'for anyone who believes a book can mend a heart.' },
    { title: 'The Bookshop on the Corner', author: 'Jenny Colgan', feel: 'light', length: 'long', note: 'a whole shop of second chances, best read under a blanket.' },
  ],
  dark: [
    { title: 'The Guest', author: 'Emma Cline', feel: 'dreamy', length: 'short', note: 'keep the lamp on; trust no one at the party.' },
    { title: 'The Silent Patient', author: 'Alex Michaelides', feel: 'gripping', length: 'medium', note: 'you’ll want to read the last page twice.' },
    { title: 'Therapy', author: 'Sebastian Fitzek', feel: 'gripping', length: 'long', note: 'start it early. you won’t stop where you planned.' },
  ],
  romance: [
    { title: 'In a Holidaze', author: 'Christina Lauren', feel: 'light', length: 'short', note: 'a snowed-in cabin and a second chance at Christmas.' },
    { title: 'The Holiday Swap', author: 'Maggie Knox', feel: 'light', length: 'medium', note: 'two sisters, two lives, one very merry mix-up.' },
    { title: 'One Day in December', author: 'Josie Silver', feel: 'dreamy', length: 'long', note: 'best read by candlelight with a warm mug in hand.' },
  ],
  magical: [
    { title: 'The Bear and the Nightingale', author: 'Katherine Arden', feel: 'gripping', length: 'short', note: 'a winter tale for the longest night of the year.' },
    { title: 'The Snow Child', author: 'Eowyn Ivey', feel: 'dreamy', length: 'medium', note: 'quiet as falling snow, and just as hard to forget.' },
    { title: 'The Night Circus', author: 'Erin Morgenstern', feel: 'dreamy', length: 'long', note: 'open it after dark, when the shop lights go low.' },
  ],
};

// The three books of a mood, best first. Score: +2 if it reads the way you like,
// +1 if its length is right, +0.5 if it's one step off. A tie goes to the right length.
const LENGTH_STEPS = ['short', 'medium', 'long'];
function rankBooks(mood, feel, length) {
  const want = LENGTH_STEPS.indexOf(length);
  return BOOKS[mood]
    .map((book, i) => {
      const away = Math.abs(LENGTH_STEPS.indexOf(book.length) - want);
      const score = (book.feel === feel ? 2 : 0) + (away === 0 ? 1 : away === 1 ? 0.5 : 0);
      return { book, score, rightLength: away === 0 ? 1 : 0, i };
    })
    .sort((a, b) => b.score - a.score || b.rightLength - a.rightLength || a.i - b.i)
    .map(entry => entry.book);
}

function setupReads(currentDay, onChair = () => false) {
  if (currentDay < 5) return;
  const inner = document.querySelector('.scene__inner');
  const card = document.getElementById('readsCard');
  const step = document.getElementById('readsStep');

  // The invisible button over the stack (its glow is drawn by style.css on hover / focus)
  const spot = document.createElement('button');
  spot.type = 'button';
  spot.className = 'reads-spot';
  spot.setAttribute('aria-label', 'Ask the bookseller what to read tonight');
  spot.setAttribute('aria-expanded', 'false');
  placeInScene(spot, BOOK_STACK);
  document.getElementById('bookmarks').before(spot);

  // Day 5 only: a little handwritten hint by the stack, until the first click
  let hint = null;
  if (currentDay === 5) {
    hint = document.createElement('p');
    hint.className = 'reads-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = 'can’t choose tonight’s read?';
    placeInScene(hint, { x: BOOK_STACK.x + BOOK_STACK.w / 2, y: BOOK_STACK.y - 1 });
    spot.after(hint);
  }

  // The quiz: the answers so far, the books in order, and which one is on show
  let answers = {}, ranked = [], pick = 0;

  function show(html, focusSelector) {
    step.innerHTML = html;
    if (!reduceMotion) {
      step.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
        { duration: 350, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
    }
    const target = step.querySelector(focusSelector);
    if (target && !card.hidden) target.focus({ preventScroll: true });
  }
  const choices = list => list.map((text, i) =>
    `<li><button class="reads__choice" type="button" data-i="${i}">${text}</button></li>`).join('');
  // Three little dots: which question this is
  const dots = n => `<p class="reads__dots" aria-label="question ${n} of 3">${
    [1, 2, 3].map(i => `<span class="${i <= n ? 'is-on' : ''}"></span>`).join('')}</p>`;

  const QUESTIONS = [
    { key: 'mood',   text: 'How does tonight feel?',        options: MOODS.map(m => m.answer),   value: i => MOODS[i].mood },
    { key: 'feel',   text: 'How do you like your stories?', options: FEELS.map(f => f.answer),   value: i => FEELS[i].feel },
    { key: 'length', text: 'How long will you stay up?',    options: LENGTHS.map(l => l.answer), value: i => LENGTHS[i].length },
  ];

  function intro() {
    answers = {};
    show(`<h2 class="note__title" id="readsTitle" tabindex="-1">tonight’s read</h2>
      <p class="note__text">Tell me three things and I’ll pull a book off the shelf for you.</p>
      <button class="reads__ask" type="button" data-go="ask">ask the bookseller</button>`, '#readsTitle');
  }
  function ask(n) {                                   // n = 0, 1, 2
    const q = QUESTIONS[n];
    show(`<h2 class="note__title" id="readsTitle">tonight’s read</h2>
      ${dots(n + 1)}
      <p class="reads__question" id="readsQ" tabindex="-1">${q.text}</p>
      <ul class="reads__choices" data-q="${n}" aria-labelledby="readsQ">${choices(q.options)}</ul>`, '#readsQ');
  }
  function result() {
    const book = ranked[pick];
    show(`<p class="reads__label">the bookseller suggests</p>
      <h2 class="reads__book" id="readsTitle" tabindex="-1">${book.title}</h2>
      <p class="reads__author">${book.author}</p>
      <p class="reads__note">${book.note}</p>
      <p class="reads__more">
        <button class="reads__link" type="button" data-go="another">another pick</button>
        <button class="reads__link" type="button" data-go="restart">start over</button>
      </p>`, '#readsTitle');
    pageSound();
  }

  step.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    const list = button.closest('.reads__choices');
    if (list) {
      const n = +list.dataset.q;
      answers[QUESTIONS[n].key] = QUESTIONS[n].value(+button.dataset.i);
      if (n < 2) ask(n + 1);
      else {
        ranked = rankBooks(answers.mood, answers.feel, answers.length);
        pick = 0;
        result();
      }
    }
    else if (button.dataset.go === 'ask') ask(0);
    else if (button.dataset.go === 'another') { pick = (pick + 1) % ranked.length; result(); }
    else if (button.dataset.go === 'restart') { answers = {}; ranked = []; pick = 0; ask(0); }
  });

  function open() {
    if (hint) { hint.remove(); hint = null; }          // found: the hint has done its job
    card.hidden = false;
    spot.setAttribute('aria-expanded', 'true');
    if (!step.firstChild) intro();                     // the first time: the intro (it takes the focus)
    else step.querySelector('[tabindex="-1"]')?.focus({ preventScroll: true });   // back where you left off
  }
  function close() {
    if (card.hidden) return;
    card.hidden = true;
    spot.setAttribute('aria-expanded', 'false');
    spot.focus({ preventScroll: true });
  }
  // Its box overlaps the armchair's left edge: there, the chair takes the click (see 10f)
  spot.addEventListener('click', e => {
    if (e.detail && onChair(e.clientX, e.clientY)) return;
    card.hidden ? open() : close();
  });
  spot.addEventListener('pointermove', e => spot.classList.toggle('is-on-chair', onChair(e.clientX, e.clientY)));
  spot.addEventListener('pointerleave', () => spot.classList.remove('is-on-chair'));
  document.getElementById('readsClose').addEventListener('click', close);
  card.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}


/* ---------- 10i. Life in the street, in light (from day 5) ----------
   Through the glass (in #street: masked to the glass, under the steam):
   - now and then a car passes: two soft headlights, or (1 in 3) red tail lights going away;
   - a few windows across the street slowly come on or go off.
   With reduced motion: no car, and the windows stay as they are. */

const CAR = { y: 63, from: 38, to: 63 };                  // % of the scene
// Real windows on the buildings across the street (centre, % of the scene), placed by eye
const STREET_WINDOWS = [
  { x: 52.4, y: 47.4 }, { x: 54.2, y: 47.4 },             // the middle house, top floor
  { x: 52.4, y: 51.0 }, { x: 54.1, y: 51.0 },             // the floor below
  { x: 47.4, y: 47.0 },                                   // the tall house on the left
];
const STREET_WINDOW_SIZE = { w: 0.6, h: 1.3 };

function setupStreetLife(currentDay) {
  if (currentDay < 5) return;
  const street = document.getElementById('street');
  placeInScene(street, WINDOW_GLASS);
  street.hidden = false;

  // From scene % to % of the glass box
  const gx = x => (x - WINDOW_GLASS.x) / WINDOW_GLASS.w * 100;
  const gy = y => (y - WINDOW_GLASS.y) / WINDOW_GLASS.h * 100;
  const random = (min, max) => min + Math.random() * (max - min);

  // The windows: a couple start lit
  const windows = STREET_WINDOWS.map((spot, i) => {
    const el = document.createElement('span');
    el.className = 'lit-window' + (i === 0 || i === 3 ? ' is-on' : '');
    el.style.left = gx(spot.x - STREET_WINDOW_SIZE.w / 2) + '%';
    el.style.top = gy(spot.y - STREET_WINDOW_SIZE.h / 2) + '%';
    el.style.width = (STREET_WINDOW_SIZE.w / WINDOW_GLASS.w * 100) + '%';
    el.style.height = (STREET_WINDOW_SIZE.h / WINDOW_GLASS.h * 100) + '%';
    street.append(el);
    return el;
  });
  if (reduceMotion) return;

  // One window at a time, every 20–40s (skipped while the tab is hidden)
  (function nextWindow() {
    setTimeout(() => {
      if (!document.hidden) windows[Math.floor(Math.random() * windows.length)].classList.toggle('is-on');
      nextWindow();
    }, random(20000, 40000));
  })();

  // A car every 14–22s, ~4s across, easing in and out, fading in and out at the ends
  function passCar() {
    const away = Math.random() < 1 / 3;
    const leftward = Math.random() < 0.5;
    const lane = document.createElement('div');
    lane.className = 'car__lane';
    lane.style.left = gx(CAR.from) + '%';
    lane.style.width = (gx(CAR.to) - gx(CAR.from)) + '%';
    lane.innerHTML = `<div class="car${away ? ' is-going-away' : ''}" style="top:${gy(CAR.y)}%">
      <span class="car__light"></span><span class="car__light"></span><span class="car__wash"></span></div>`;
    street.append(lane);
    const duration = random(3600, 4400);
    const [from, to] = leftward ? ['100%', '0%'] : ['0%', '100%'];
    lane.animate([{ transform: `translateX(${from})` }, { transform: `translateX(${to})` }],
      { duration, easing: 'ease-in-out' });
    lane.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }],
      { duration }).onfinish = () => lane.remove();
  }
  (function nextCar() {
    setTimeout(() => {
      if (!document.hidden) passCar();
      nextCar();
    }, random(14000, 22000));
  })();
}


/* ---------- 10j. The shop cat (from day 6) ----------
   Madeleine sleeps on the windowsill. One box (.cat-rig) holds her pictures:
   the cushion and cat (still), her body with one ear (.cat-rig__body: it breathes,
   style.css) and her tail resting on the cushion, on top. Now and then her tail
   flicks or her ear twitches. Click her (her own pixels, alpha > 0.3): a meow,
   a twitch and a flick, then, in turn: sleepy z's; a dream bubble; a little heart
   and a slip from the bookseller telling you who she is. */

const CAT_ALPHA = 0.3;
const CAT_HEAD = { x: 47.5, y: 65 };                      // where the z's start (% of the scene)
// The moving parts, in % of the scene, and the point each one turns around (% of itself)
const CAT_PARTS = {
  'cat-body': { x: 47.943, y: 64.534, w: 5.318, h: 4.451, v: 18 },                          // breathes (with the ear)
  'cat-tail': { x: 50.349, y: 66.759, w: 2.950, h: 2.364, origin: '90.8% 35.3%', v: 18 },   // the base of the tail
  'cat-ear':  { x: 49.068, y: 64.743, w: 0.815, h: 1.599, origin: '52.4% 82.6%', v: 18 },   // the base of the ear
};
const CAT_DREAM = { x: 48.5, y: 59 };                     // the dream bubble's centre (% of the scene)
// What she dreams of: tiny line sketches (24×24, ink strokes), in this order
const CAT_DREAMS = [
  // a fish
  `<path d="M3.5 12c3-4.6 9.5-4.6 13 0-3.5 4.6-10 4.6-13 0z"/><path d="M16.5 12l4-3.2v6.4z"/>
   <circle cx="7.6" cy="11.2" r=".7" class="dot"/><path d="M10.5 9.8c.8 1.4.8 3 0 4.4"/>`,
  // a croissant
  `<path d="M2.8 15.2c.6-4.8 4.6-8.4 9.2-8.4s8.6 3.6 9.2 8.4c-1.5-.8-3.2-.9-4.6-.2-.7-2.2-2.5-3.7-4.6-3.7s-3.9 1.5-4.6 3.7c-1.4-.7-3.1-.6-4.6.2z"/>
   <path d="M7.4 9.4l1.7 3.4M16.6 9.4l-1.7 3.4M12 6.8v4.6"/>`,
  // a bowl of milk
  `<path d="M3.5 12.5h17c-.3 4-3.9 7-8.5 7s-8.2-3-8.5-7z"/><path d="M5.5 12.5c2.2-1.1 10.8-1.1 13 0"/>
   <path d="M9.5 19.4h5"/><path d="M12 5.6c-1 1.4-1.2 2.6 0 3.3 1.2-.7 1-1.9 0-3.3z"/>`,
  // a ball of yarn
  `<circle cx="11" cy="12" r="6.5"/><path d="M5.6 9.2c3.4.6 7.6 3.6 9.6 8.4M4.8 13.4c3.2-.2 7 1.6 8.6 5M8.2 6.2c3 1.6 6 5.4 7 9.8"/>
   <path d="M17 14.6c2 .6 3.4 2.4 3 5"/>`,
];
const Z_SIZES = [11, 14, 18];                             // px when the scene is 1611px wide (a 1440×900 screen)

function setupCat(currentDay) {
  if (currentDay < 6) return;
  const inner = document.querySelector('.scene__inner');
  const img = document.getElementById('layer-cat');
  const slip = document.getElementById('catSlip');
  if (!img) return;

  // The rig: a box exactly where the cat picture was; the picture fills it, the parts sit inside
  const box = LAYERS.cat;
  const rig = document.createElement('div');
  rig.className = 'cat-rig';
  placeInScene(rig, box);
  if (img.classList.contains('is-new')) { img.classList.remove('is-new'); rig.classList.add('is-new'); }
  img.replaceWith(rig);
  img.classList.add('cat-rig__cat');
  img.removeAttribute('style');
  rig.append(img);
  // A part, placed in its parent's box (parent = the rig, or the body group)
  const fit = (el, p, parent) => {
    el.style.left = `${(p.x - parent.x) / parent.w * 100}%`;
    el.style.top = `${(p.y - parent.y) / parent.h * 100}%`;
    el.style.width = `${p.w / parent.w * 100}%`;
    el.style.height = `${p.h / parent.h * 100}%`;
  };
  const part = (name, into, parent) => {
    const p = CAT_PARTS[name];
    const el = document.createElement('img');
    el.className = 'cat-rig__part';
    el.id = `layer-${name}`;
    el.src = `assets/objects/${name}.webp?v=${p.v}`;
    el.alt = '';
    el.decoding = 'async';
    fit(el, p, parent);
    if (p.origin) el.style.transformOrigin = p.origin;
    into.append(el);
    return el;
  };
  // The body group (body + ear) breathes; the tail stays outside it, on top
  const bodyBox = CAT_PARTS['cat-body'];
  const body = document.createElement('div');
  body.className = 'cat-rig__body';
  fit(body, bodyBox, box);
  rig.append(body);
  part('cat-body', body, bodyBox).classList.add('cat-rig__body-img');
  const ear = part('cat-ear', body, bodyBox);
  const tail = part('cat-tail', rig, box);

  // Tail: a slow, lazy flick (the tip lifts), sometimes a smaller one after it.
  // Ear: a quick twitch, sometimes two. Never both at the very same moment.
  let tailBusyUntil = 0, earBusyUntil = 0;
  function flick(twice = Math.random() < 1 / 3, deg = 4, duration = 1400) {
    const frames = deg => [{ rotate: '0deg' }, { rotate: `${deg}deg` }, { rotate: '0deg' }];
    const first = tail.animate(frames(deg), { duration, easing: 'ease-in-out' });
    let ends = duration;
    if (twice) {
      first.onfinish = () => tail.animate(frames(2), { duration: 1000, easing: 'ease-in-out' });
      ends += 1000;
    }
    tailBusyUntil = performance.now() + ends;
  }
  function twitch(twice = Math.random() < 1 / 3) {
    const once = { duration: 370, easing: 'ease-out' };
    const frames = [{ rotate: '0deg' }, { rotate: '-10deg', offset: 120 / 370 }, { rotate: '0deg' }];
    const first = ear.animate(frames, once);
    if (twice) first.onfinish = () => ear.animate(frames, once);
    earBusyUntil = performance.now() + (twice ? 740 : 370);
  }
  const random = (min, max) => min + Math.random() * (max - min);
  // Each waits its turn: if the other one is moving, it goes a moment after it ends
  function every(min, max, run, otherBusyUntil) {
    setTimeout(function tryNow() {
      const wait = otherBusyUntil() - performance.now();
      if (wait > 0) return setTimeout(tryNow, wait + 300);
      if (!document.hidden) run();
      every(min, max, run, otherBusyUntil);
    }, random(min, max));
  }
  if (!reduceMotion) {
    every(6000, 12000, () => flick(), () => earBusyUntil);
    every(8000, 15000, () => twitch(), () => tailBusyUntil);
  }

  // Her meow (one at a time: a click while she's meowing is just a pet)
  const meow = new Audio('assets/meow.mp3');
  meow.preload = 'auto';
  meow.volume = 0.5;
  function meowOnce() {
    if (!sound.on || !meow.paused) return;
    meow.currentTime = 0;
    meow.play().catch(() => {});
  }

  let onCat = () => false;
  img.decode().then(() => { onCat = pixelReader(img, 0, CAT_ALPHA); }).catch(() => {});
  // The glass's steam lies over her: on her pixels, a click is a pet, not a wipe
  const free = target => !target.closest('button, a, .note');
  const over = e => free(e.target) && !onPlant(e.clientX, e.clientY) && onCat(e.clientX, e.clientY);   // the plants stand in front of her

  // For keyboards and screen readers: a real (hidden) button
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'visually-hidden cat-pet';
  button.textContent = 'Pet the shop cat';
  button.addEventListener('click', () => pet());
  inner.append(button);

  // Three pets, three different things, then it starts again:
  // 1 sleepy z's · 2 a dream bubble · 3 a double twitch, a big lazy flick, a heart and the slip
  let pets = 0;
  function pet() {
    meowOnce();
    pets = pets % 3 + 1;
    const third = pets === 3;
    if (!reduceMotion) {
      twitch(third);
      third ? flick(false, 6, 1800) : flick(false);
    }
    if (pets === 1) sleepyZs();
    if (pets === 2) dream();
    if (third) { heart(); openSlip(); }
  }

  // The dream bubble: three little circles rise from her head, then a cloud with a sketch
  // of what she's dreaming of (a different one each time, in this order)
  let dreams = 0;
  function dream() {
    const scale = inner.getBoundingClientRect().width / 1611;
    const sketch = CAT_DREAMS[dreams++ % CAT_DREAMS.length];
    const group = document.createElement('div');
    group.className = 'cat-dream';
    group.setAttribute('aria-hidden', 'true');
    inner.append(group);
    const appear = (el, delay, from, to = 1) => el.animate(reduceMotion
      ? [{ opacity: 0 }, { opacity: to }]
      : [{ opacity: 0, transform: `scale(${from})` }, { opacity: to, transform: 'scale(1)' }],
      { duration: 320, delay, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' });
    // The circles, from her head upwards, growing
    [{ x: 47.95, y: 63.6, d: 4 }, { x: 48.15, y: 62.6, d: 6 }, { x: 48.35, y: 61.5, d: 8 }].forEach((c, i) => {
      const dot = document.createElement('span');
      dot.className = 'cat-dream__dot';
      placeInScene(dot, c);
      dot.style.width = dot.style.height = `${c.d * scale}px`;
      group.append(dot);
      appear(dot, i * 220, 0.4, 0.92);
    });
    // The cloud and the sketch inside it
    const cloud = document.createElement('div');
    cloud.className = 'cat-dream__cloud';
    placeInScene(cloud, CAT_DREAM);
    cloud.style.width = `${64 * scale}px`;
    cloud.innerHTML = `<svg class="cat-dream__shape" viewBox="0 0 64 44">
        <path d="M16 40C8 40 3 35 3 29c0-5 3.5-9 8.5-9.8C12 11 18 5 26 5c5.5 0 10 2.6 12.5 6.6 1.8-.9 3.8-1.4 6-1.4 7 0 12.5 5.2 12.8 11.8 3.4 1.3 5.7 4.4 5.7 8.2 0 5.3-4.4 9.8-9.8 9.8z"/></svg>
      <svg class="cat-dream__sketch" viewBox="0 0 24 24">${sketch}</svg>`;
    group.append(cloud);
    appear(cloud, 3 * 220 + 80, 0.6);
    // ~2.5s, then everything fades (and shrinks a little) together
    group.animate(reduceMotion
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: `translateY(${-6 * scale}px)` }],
      { duration: 600, delay: 3 * 220 + 400 + 2500, easing: 'ease-in', fill: 'forwards' })
      .onfinish = () => group.remove();
  }

  // Three z's, small to larger, drifting up and a little right from her head
  function sleepyZs() {
    const scale = inner.getBoundingClientRect().width / 1611;
    Z_SIZES.forEach((size, i) => {
      const z = document.createElement('span');
      z.className = 'cat-z';
      z.setAttribute('aria-hidden', 'true');
      z.textContent = 'z';
      z.style.fontSize = `${size * scale}px`;
      placeInScene(z, CAT_HEAD);
      inner.append(z);
      const up = (26 + i * 12) * scale, right = (6 + i * 7) * scale;
      const frames = reduceMotion
        ? [{ opacity: 0 }, { opacity: 0.6 }, { opacity: 0 }]
        : [{ opacity: 0, transform: 'translate(0, 0)' },
           { opacity: 0.6, offset: 0.3 },
           { opacity: 0, transform: `translate(${right}px, ${-up}px)` }];
      z.animate(frames, { duration: 1800, delay: i * 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' })
        .onfinish = () => z.remove();
    });
  }

  // A single small heart, floating up from her head
  function heart() {
    const scale = inner.getBoundingClientRect().width / 1611;
    const h = document.createElement('span');
    h.className = 'cat-z cat-heart';
    h.setAttribute('aria-hidden', 'true');
    h.textContent = '♡';
    h.style.fontSize = `${16 * scale}px`;
    placeInScene(h, CAT_HEAD);
    inner.append(h);
    const frames = reduceMotion
      ? [{ opacity: 0 }, { opacity: 0.6 }, { opacity: 0 }]
      : [{ opacity: 0, transform: 'translate(0, 0)' },
         { opacity: 0.6, offset: 0.3 },
         { opacity: 0, transform: `translate(${4 * scale}px, ${-44 * scale}px)` }];
    h.animate(frames, { duration: 2000, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'both' })
      .onfinish = () => h.remove();
  }

  // The slip: above the cat on desktop, centred under the title on phones
  let slipFrom = null;
  function openSlip() {
    slipFrom = document.activeElement;
    slip.hidden = false;
    const r = img.getBoundingClientRect();
    const w = slip.offsetWidth, h = slip.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    const left = vw < 640 ? (vw - w) / 2 : r.left + r.width / 2 - w / 2;
    const top = vw < 640 ? 96 : r.top - h - 16;
    slip.style.left = `${clamp(left, 16, vw - w - 16)}px`;
    slip.style.top = `${clamp(top, 72, vh - h - 16)}px`;
  }
  function closeSlip() {
    if (slip.hidden) return;
    slip.hidden = true;
    if (slip.contains(document.activeElement) && slipFrom) slipFrom.focus({ preventScroll: true });
  }
  document.getElementById('catSlipClose').addEventListener('click', closeSlip);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSlip(); });
  document.addEventListener('pointerdown', e => {
    if (slip.hidden || slip.contains(e.target) || over(e)) return;
    closeSlip();
  });

  // Over her: the steam doesn't get the press, the cursor is a pointer, a click is a pet
  inner.addEventListener('pointerdown', e => { if (over(e)) e.stopPropagation(); }, true);
  inner.addEventListener('pointermove', e => inner.classList.toggle('is-over-cat', over(e)));
  inner.addEventListener('click', e => { if (over(e)) pet(); });
}


/* ---------- 10k. The record player (from day 7) ----------
   Click it (its own pixels, alpha > 0.3): the needle drops with a little crackle and
   the first record plays. Click again: it fades out and the next one starts (five,
   then back to the first). The ✕ beside it stops the music. While it plays, the
   record's label turns at 33 rpm, a soft sheen turns on the vinyl, tiny notes rise,
   and the wall lights and fairy lights breathe with it. Nothing downloads before
   the first click (preload "none"). The sound toggle and a hidden tab pause it. */

const PLAYER_ALPHA = 0.3;
const PLAYER_VOLUME = 0.45;
const PLAYER_TRACKS = [1, 2, 3, 4, 5].map(n => `assets/track${n}.mp3`);
const RPM_33 = 60000 / 33;                                // one turn, in ms
// In % of the scene: the vinyl (an ellipse: a circle seen at an angle), its label,
// where the notes rise from, and the ✕ that stops the music
const PLAYER_VINYL = { x: 11.92, y: 73.85, rx: 4.78, ry: 1.25 };
const PLAYER_LABEL = { x: 10.210, y: 73.199, w: 3.455, h: 0.862, v: 19 };
const PLAYER_NOTES = { x: 11.9, y: 72.5 };
const PLAYER_STOP = { x: 18.6, y: 63 };

function setupRecordPlayer(currentDay) {
  if (currentDay < 7) return;
  const scene = document.getElementById('scene');
  const inner = scene.querySelector('.scene__inner');
  const img = document.getElementById('layer-recordplayer');
  if (!img) return;
  // Once it has arrived, drop the arrival animation so the hover glow can show
  img.addEventListener('animationend', () => img.classList.remove('is-new'), { once: true });

  // A disc lying on the platter: a square box, squashed on Y into the ellipse, clipped
  // to it. What turns inside it (rotate) turns in perspective.
  function disc(className, cx, cy, w, h, child) {
    const el = document.createElement('div');
    el.className = `vinyl ${className}`;
    el.setAttribute('aria-hidden', 'true');
    el.style.left = `${cx}%`;
    el.style.top = `${cy}%`;
    el.style.width = `${w}%`;
    el.style.setProperty('--squash', (h / w) * (SCENE.height / SCENE.width));
    el.append(child);
    return el;
  }
  const label = document.createElement('img');
  label.src = `assets/objects/record-label.webp?v=${PLAYER_LABEL.v}`;
  label.alt = '';
  label.decoding = 'async';
  const sheen = document.createElement('span');
  const L = PLAYER_LABEL, V = PLAYER_VINYL;
  img.after(
    disc('vinyl--label', L.x + L.w / 2, L.y + L.h / 2, L.w, L.h, label),
    disc('vinyl--sheen', V.x, V.y, V.rx * 2, V.ry * 2, sheen),
  );

  // Turning: one endless 33 rpm turn each, whose speed (playbackRate) eases up and down
  const spins = reduceMotion ? [] : [label, sheen].map(el =>
    el.animate([{ rotate: '0deg' }, { rotate: '360deg' }], { duration: RPM_33, iterations: Infinity }));
  spins.forEach(a => { a.playbackRate = 0; });
  let speed = 0, speedRaf = 0;
  function spinTo(target, ms) {
    cancelAnimationFrame(speedRaf);
    const from = speed, t0 = performance.now();
    const ease = target > from ? p => 1 - (1 - p) ** 3 : p => (1 - Math.cos(Math.PI * p)) / 2;
    const step = now => {
      const p = Math.min(1, (now - t0) / ms);
      speed = from + (target - from) * ease(p);
      spins.forEach(a => { a.playbackRate = speed; });
      if (p < 1) speedRaf = requestAnimationFrame(step);
    };
    speedRaf = requestAnimationFrame(step);
  }

  // The ✕ that stops the music (the same one as on the cards)
  const stop = document.createElement('button');
  stop.type = 'button';
  stop.className = 'note__close player-stop';
  stop.setAttribute('aria-label', 'Stop the music');
  stop.textContent = '✕';
  stop.hidden = true;
  placeInScene(stop, PLAYER_STOP);
  inner.append(stop);
  stop.addEventListener('click', () => halt());

  // For keyboards and screen readers: a real (hidden) button
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'visually-hidden player-play';
  button.textContent = 'Play a record';
  button.addEventListener('click', () => press());
  inner.append(button);

  // The music itself
  const audio = new Audio();
  audio.preload = 'none';
  audio.volume = PLAYER_VOLUME;
  let track = 0, playing = false, fadeRaf = 0, notesTimer = 0;
  const load = () => { audio.src = PLAYER_TRACKS[track]; };
  // Play only when the record is on, the sound is on and the tab is visible
  function syncAudio() {
    const want = playing && sound.on && !document.hidden;
    if (want && audio.paused) {
      if (!audio.getAttribute('src')) load();
      audio.volume = PLAYER_VOLUME;
      audio.play().catch(() => {});
    } else if (!want && !audio.paused) audio.pause();
  }
  function fadeOut(done) {
    cancelAnimationFrame(fadeRaf);
    if (audio.paused) { done(); return; }
    const from = audio.volume, t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / 600);
      audio.volume = from * (1 - p);
      if (p < 1) { fadeRaf = requestAnimationFrame(step); return; }
      audio.pause();
      audio.volume = PLAYER_VOLUME;
      done();
    };
    fadeRaf = requestAnimationFrame(step);
  }
  audio.addEventListener('ended', () => { track = (track + 1) % PLAYER_TRACKS.length; load(); syncAudio(); });
  document.addEventListener('visibilitychange', syncAudio);
  // The speaker toggle (top right) flips sound.on in its own click handler: check after it
  document.getElementById('soundToggle').addEventListener('click', () => setTimeout(syncAudio));

  function press() {
    if (!playing) begin();
    else fadeOut(() => { track = (track + 1) % PLAYER_TRACKS.length; load(); syncAudio(); });
  }
  function begin() {
    playing = true;
    scene.classList.add('is-music');
    stop.hidden = false;
    button.textContent = 'Play the next record';
    spinTo(1, 1000);
    if (!reduceMotion) { note(); notesTimer = setInterval(() => { if (!document.hidden) note(); }, 1500); }
    if (!sound.on) return;
    needleSound();
    // Start the record inside the click (so phones allow it), muted, and let it
    // really play once the needle has landed (~0.55s)
    if (!audio.getAttribute('src')) load();
    audio.muted = true;
    const t0 = performance.now();
    audio.play().then(() => {
      audio.pause();
      audio.muted = false;
      setTimeout(syncAudio, Math.max(0, 550 - (performance.now() - t0)));
    }).catch(() => { audio.muted = false; });
  }
  function halt() {
    if (!playing) return;
    playing = false;
    scene.classList.remove('is-music');
    if (stop.contains(document.activeElement)) button.focus({ preventScroll: true });
    stop.hidden = true;
    button.textContent = 'Play a record';
    spinTo(0, 1500);
    clearInterval(notesTimer);
    fadeOut(() => {});
  }

  // The needle landing: a short soft thump, then a little crackle and hiss (made, not a file)
  function needleSound() {
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx, t = ctx.currentTime, rate = ctx.sampleRate;
    const buffer = ctx.createBuffer(1, Math.ceil(rate * 0.6), rate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const s = i / rate;
      let v = (Math.random() * 2 - 1) * 0.18;                       // hiss
      if (s < 0.03) v += (Math.random() * 2 - 1) * (1 - s / 0.03);   // the needle touching down
      if (Math.random() < 0.0015) v += (Math.random() < 0.5 ? -1 : 1) * 0.8;   // crackles
      data[i] = v;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2200;
    filter.Q.value = 0.6;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    noise.connect(filter).connect(gain).connect(out);
    noise.start(t);
  }

  // A tiny note rising from the record and drifting up-left
  function note() {
    const scale = inner.getBoundingClientRect().width / 1611;
    const n = document.createElement('span');
    n.className = 'music-note';
    n.setAttribute('aria-hidden', 'true');
    n.textContent = Math.random() < 0.5 ? '♪' : '♫';
    n.style.fontSize = `${(13 + Math.random() * 5) * scale}px`;
    placeInScene(n, { x: PLAYER_NOTES.x + (Math.random() - 0.5) * 1.2, y: PLAYER_NOTES.y });
    inner.append(n);
    const up = (50 + Math.random() * 22) * scale, left = (10 + Math.random() * 16) * scale;
    n.animate([
      { opacity: 0, transform: 'translate(0, 0)' },
      { opacity: 0.55, offset: 0.25 },
      { opacity: 0, transform: `translate(${-left}px, ${-up}px)` },
    ], { duration: 3800, easing: 'cubic-bezier(0.3, 0.6, 0.4, 1)', fill: 'both' }).onfinish = () => n.remove();
  }

  // Over it: the cursor is a pointer and it glows softly; a click is a press
  let onPlayer = () => false;
  img.decode().then(() => { onPlayer = pixelReader(img, 0, PLAYER_ALPHA); }).catch(() => {});
  const over = e => !e.target.closest('button, a, .note') && onPlayer(e.clientX, e.clientY);
  inner.addEventListener('pointerdown', e => { if (over(e)) e.stopPropagation(); }, true);
  inner.addEventListener('pointermove', e => {
    const on = over(e);
    inner.classList.toggle('is-over-player', on);
    img.classList.toggle('is-hover', on);
  });
  inner.addEventListener('pointerleave', () => { inner.classList.remove('is-over-player'); img.classList.remove('is-hover'); });
  inner.addEventListener('click', e => { if (over(e)) { e.stopPropagation(); press(); } });
}


/* ---------- 10l. The poinsettias (from day 7) ----------
   Two étoiles de Noël on the windowsill, in front of the cat. Hover one: just the
   pointer. Click one: it sways once, slowly, and a red bract comes loose, swirls
   down to the sill, rests and fades. The first time (once per visit), a slip says what the French call them. */

const PLANT_ALPHA = 0.3;
const SILL_Y = 68.8;                                      // where a falling leaf lands (% of the scene)
const STAR_SLIP_KEY = 'librairie-de-noel:star-slip';
// One bract: an elongated, pointed red oval, a little darker at its base,
// with a central vein and four faint pairs of side veins
const BRACT_SVG = `<svg viewBox="0 0 10 22" aria-hidden="true" focusable="false">
  <path class="bract__leaf" d="M5 .6C8.4 5 9 11.5 5 21.4 1 11.5 1.6 5 5 .6z"/>
  <path class="bract__base" d="M5 21.4C2.8 17.4 2.4 14.6 2.6 13.4Q5 14.8 7.4 13.4C7.6 14.6 7.2 17.4 5 21.4z"/>
  <path class="bract__vein" d="M5 3v17.6"/>
  <path class="bract__side" d="M5 7.2l2-1.6M5 7.2l-2-1.6M5 10.6l2.5-1.8M5 10.6l-2.5-1.8M5 14l2.4-1.6M5 14l-2.4-1.6M5 17.2l1.8-1.2M5 17.2l-1.8-1.2"/>
</svg>`;
let onPlant = () => false;                                // the cat asks this: the plants stand in front of her

function setupPoinsettias(currentDay) {
  if (currentDay < 7) return;
  const inner = document.querySelector('.scene__inner');
  const slip = document.getElementById('starSlip');
  const plants = ['poinsettia-left', 'poinsettia-right']
    .map(name => ({ name, img: document.getElementById(`layer-${name}`), hit: () => false, spots: [] }))
    .filter(p => p.img);

  // Each plant: its pixels (for the pointer) and the red spots of its upper leaves (where a leaf can come loose)
  plants.forEach(p => p.img.decode().then(() => {
    p.hit = pixelReader(p.img, 0, PLANT_ALPHA);
    const w = p.img.naturalWidth, h = p.img.naturalHeight;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const o = canvas.getContext('2d');
    o.drawImage(p.img, 0, 0);
    const d = o.getImageData(0, 0, w, h).data;
    for (let y = 0; y < h * 0.5; y += 2) {
      for (let x = 0; x < w; x += 2) {
        const i = (y * w + x) * 4;
        if (d[i + 3] > 220 && d[i] > 110 && d[i] > d[i + 1] * 1.8 && d[i] > d[i + 2] * 1.5) p.spots.push([x / w, y / h]);
      }
    }
  }).catch(() => {}));
  const at = e => e.target.closest('button, a, .note') ? undefined : plants.find(p => p.hit(e.clientX, e.clientY));
  onPlant = (x, y) => plants.some(p => p.hit(x, y));

  // Hover: only the pointer cursor
  inner.addEventListener('pointermove', e => inner.classList.toggle('is-over-plant', !!at(e)));
  inner.addEventListener('pointerdown', e => { if (at(e)) e.stopPropagation(); }, true);
  inner.addEventListener('click', e => {
    const p = at(e);
    if (!p) return;
    e.stopPropagation();
    touch(p);
  });
  // For keyboards and screen readers: a real (hidden) button for each plant
  plants.forEach((p, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'visually-hidden';
    button.textContent = `Touch the ${i ? 'right' : 'left'} poinsettia`;
    button.addEventListener('click', () => touch(p));
    inner.append(button);
  });

  // Click: one slow, gentle sway around the bottom of the pot, and a leaf shakes loose
  // as it reaches the far side
  function touch(p) {
    if (reduceMotion) dropLeaf(p);
    else {
      p.img.animate([{ rotate: '0deg' }, { rotate: '0.4deg' }, { rotate: '0deg' }], { duration: 1600, easing: 'ease-in-out' });
      setTimeout(() => dropLeaf(p), 800);
    }
    let seen = false;
    try { seen = sessionStorage.getItem(STAR_SLIP_KEY) === '1'; sessionStorage.setItem(STAR_SLIP_KEY, '1'); } catch { /* fine */ }
    if (!seen && slip.hidden) openSlip(p);
  }

  // A bract comes loose from the upper leaves and swirls down to the sill
  function dropLeaf(p) {
    const box = LAYERS[p.name];
    const [sx, sy] = p.spots.length ? p.spots[Math.floor(Math.random() * p.spots.length)] : [0.5, 0.25];
    const x = box.x + sx * box.w, y = box.y + sy * box.h;
    const r = inner.getBoundingClientRect();
    const scale = r.width / 1611;
    const leaf = document.createElement('span');
    leaf.className = 'bract';
    leaf.setAttribute('aria-hidden', 'true');
    leaf.innerHTML = BRACT_SVG;
    leaf.style.width = `${10 * scale}px`;
    placeInScene(leaf, { x, y });
    inner.append(leaf);
    const side = Math.random() < 0.5 ? -1 : 1;
    const fall = (SILL_Y - y) / 100 * r.height - 5 * scale;      // it lands lying down: half its width above the sill
    const drift = side * (8 + Math.random() * 10) * scale;
    const turn = side * (270 + (Math.random() - 0.5) * 30);      // ends lying on its side
    const rest = `translate(${drift * 0.3}px, ${fall}px) rotate(${turn}deg)`;
    if (reduceMotion) {
      leaf.style.transform = rest;
      leaf.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'both' });
    } else {
      leaf.animate([
        { transform: 'translate(0, 0) rotate(0deg)' },
        { transform: `translate(${drift}px, ${fall * 0.3}px) rotate(${turn * 0.35}deg)`, offset: 0.3 },
        { transform: `translate(${-drift * 0.5}px, ${fall * 0.65}px) rotate(${turn * 0.7}deg)`, offset: 0.65 },
        { transform: rest },
      ], { duration: 2200, easing: 'ease-in-out', fill: 'forwards' });
    }
    leaf.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, delay: 2200 + 1500, fill: 'forwards' })
      .onfinish = () => leaf.remove();
  }

  // The slip: above the plant on desktop, centred under the title on phones
  let slipFrom = null;
  function openSlip(p) {
    slipFrom = document.activeElement;
    slip.hidden = false;
    const r = p.img.getBoundingClientRect();
    const w = slip.offsetWidth, h = slip.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    const left = vw < 640 ? (vw - w) / 2 : r.left + r.width / 2 - w / 2;
    const top = vw < 640 ? 96 : r.top - h - 16;
    slip.style.left = `${clamp(left, 16, vw - w - 16)}px`;
    slip.style.top = `${clamp(top, 72, vh - h - 16)}px`;
  }
  function closeSlip() {
    if (slip.hidden) return;
    slip.hidden = true;
    if (slip.contains(document.activeElement) && slipFrom) slipFrom.focus({ preventScroll: true });
  }
  document.getElementById('starSlipClose').addEventListener('click', closeSlip);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSlip(); });
  document.addEventListener('pointerdown', e => {
    if (slip.hidden || slip.contains(e.target) || at(e)) return;
    closeSlip();
  });
}


/* ---------- 10m. The globe (from day 8) ----------
   The big globe on the top-left shelf is part of the room picture. Click it (an
   ellipse over the sphere): a sprite of 24 frames is laid exactly over it and steps
   through two whole turns, fast then slower (~40 → 6 frames a second, ~2.2s), with
   a soft tick on each frame that fades as it slows. It stops on frame 0 (the globe
   as it is in the room), the sprite hides, and a postcard tells you a Christmas
   tradition from somewhere. The 12 places come in a shuffled order and don't repeat
   until all 12 have been shown (this visit only). */

const GLOBE = { x: 17.042, y: 13.282, w: 4.930, h: 12.517, v: 20 };   // the sprite's box (% of the scene)
const GLOBE_SPHERE = { cx: 54.9, cy: 43.9, rx: 41, ry: 34 };           // the sphere, in % of that box
const GLOBE_FRAMES = 24;
const GLOBE_TURNS = 2;                                    // whole turns, so it stops on frame 0
const GLOBE_SPIN_MS = 2200;
const GLOBE_FPS = { start: 40, end: 6 };
const GLOBE_BAG_KEY = 'librairie-de-noel:globe-bag';
const TRADITIONS = [
  { place: 'Iceland', greeting: 'Gleðileg jól', text: 'On Christmas Eve Icelanders give each other books and spend the night reading. They call it Jólabókaflóð, the Christmas book flood.' },
  { place: 'Japan', greeting: 'Merī Kurisumasu', text: 'Christmas Eve is a night for couples, and many families order a bucket of fried chicken for Christmas dinner.' },
  { place: 'Norway', greeting: 'God jul', text: 'On Christmas Eve, brooms are hidden away so that witches and mischievous spirits can’t fly off on them.' },
  { place: 'Catalonia', greeting: 'Bon Nadal', text: 'Children feed a smiling log called Caga Tió all December, then tap it with sticks on Christmas Eve until it “gives” sweets.' },
  { place: 'Ukraine', greeting: 'Veseloho Rizdva', text: 'Trees are hung with little spider-web ornaments, a sign of good luck from an old folk tale.' },
  { place: 'Italy', greeting: 'Buon Natale', text: 'On the night of 5 January, La Befana, a kind old witch on a broom, fills children’s stockings with sweets, or coal.' },
  { place: 'Sweden', greeting: 'God jul', text: 'At 3 pm on Christmas Eve, much of the country sits down to watch the same Disney cartoon special, Kalle Anka, a tradition that goes back decades.' },
  { place: 'Greece', greeting: 'Kalá Christoúgenna', text: 'Next to the tree, many homes light a little decorated boat, and old stories warn of the mischievous kallikántzari who visit for twelve days.' },
  { place: 'Mexico', greeting: 'Feliz Navidad', text: 'For nine nights before Christmas, Las Posadas fill the streets with candlelit processions, songs and piñatas.' },
  { place: 'Provence, France', greeting: 'Joyeux Noël', text: 'After the Christmas Eve supper, families set out thirteen desserts, from nougat to dried fruit.' },
  { place: 'Poland', greeting: 'Wesołych Świąt', text: 'At the Christmas Eve supper, an extra place is set at the table for an unexpected guest.' },
  { place: 'Venezuela', greeting: 'Feliz Navidad', text: 'In Caracas, people roller-skate to the early-morning Christmas masses in the days before Christmas.' },
];
let onGlobe = () => false;                                // the fairy lights ask this: the globe wins over a bulb

function setupGlobe(currentDay) {
  if (currentDay < 8) return;
  const inner = document.querySelector('.scene__inner');
  const card = document.getElementById('globeCard');

  // The sprite, exactly over the globe, hidden while idle
  const sprite = document.createElement('div');
  sprite.className = 'globe-spin';
  sprite.setAttribute('aria-hidden', 'true');
  placeInScene(sprite, GLOBE);
  const src = `assets/objects/globe-spin.webp?v=${GLOBE.v}`;
  sprite.style.backgroundImage = `url("${src}")`;
  const glow = document.createElement('div');
  glow.className = 'globe-glow';
  glow.setAttribute('aria-hidden', 'true');
  placeInScene(glow, {
    x: GLOBE.x + GLOBE.w * GLOBE_SPHERE.cx / 100,
    y: GLOBE.y + GLOBE.h * GLOBE_SPHERE.cy / 100,
    w: GLOBE.w * GLOBE_SPHERE.rx / 100 * 2 * 1.8,
  });
  document.getElementById('layers').prepend(glow, sprite);   // in the room, under everything that arrives later
  const ready = new Promise(resolve => {                   // load the strip now, so the first spin never flickers
    const pre = new Image();
    pre.onload = pre.onerror = resolve;
    pre.src = src;
  });

  // The sphere: an ellipse in the sprite's box
  onGlobe = (x, y) => {
    const r = sprite.getBoundingClientRect();
    const dx = (x - (r.left + r.width * GLOBE_SPHERE.cx / 100)) / (r.width * GLOBE_SPHERE.rx / 100);
    const dy = (y - (r.top + r.height * GLOBE_SPHERE.cy / 100)) / (r.height * GLOBE_SPHERE.ry / 100);
    return dx * dx + dy * dy <= 1;
  };
  const over = e => !e.target.closest('button, a, .note') && onGlobe(e.clientX, e.clientY);
  inner.addEventListener('pointerdown', e => { if (over(e)) e.stopPropagation(); }, true);
  inner.addEventListener('pointermove', e => {
    const on = over(e);
    inner.classList.toggle('is-over-globe', on);
    glow.classList.toggle('is-hover', on);
  });
  inner.addEventListener('pointerleave', () => { inner.classList.remove('is-over-globe'); glow.classList.remove('is-hover'); });
  inner.addEventListener('click', e => { if (over(e)) spin(); });

  // For keyboards and screen readers: a real (hidden) button
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'visually-hidden';
  button.textContent = 'Spin the globe';
  button.addEventListener('click', () => spin());
  inner.append(button);

  // The spin: the frame rate falls from 40 to 6 a second (ease-out). F(p) = frames done
  // at p (0 → 1), scaled so it lands exactly on GLOBE_TURNS whole turns.
  const total = GLOBE_FRAMES * GLOBE_TURNS;
  const seconds = GLOBE_SPIN_MS / 1000;
  const k = (GLOBE_FPS.start - GLOBE_FPS.end) / (total / seconds - GLOBE_FPS.end) - 1;   // the curve's shape
  const rate = p => GLOBE_FPS.end + (GLOBE_FPS.start - GLOBE_FPS.end) * (1 - p) ** k;
  const done = p => seconds * (GLOBE_FPS.end * p + (GLOBE_FPS.start - GLOBE_FPS.end) * (1 - (1 - p) ** (k + 1)) / (k + 1));
  const show = frame => { sprite.style.backgroundPositionX = `${frame / (GLOBE_FRAMES - 1) * 100}%`; };
  let spinning = false;
  async function spin() {
    if (spinning) return;
    if (reduceMotion) { postcard(); return; }
    spinning = true;
    closeCard();
    await ready;
    show(0);
    sprite.classList.add('is-spinning');
    const t0 = performance.now();
    let last = 0;
    await new Promise(resolve => {
      const step = now => {
        const p = Math.min(1, (now - t0) / GLOBE_SPIN_MS);
        const count = p < 1 ? Math.floor(done(p)) : total;
        if (count !== last) {
          last = count;
          show(count % GLOBE_FRAMES);
          tick(rate(p) / GLOBE_FPS.start);
        }
        if (p < 1) requestAnimationFrame(step); else resolve();
      };
      requestAnimationFrame(step);
    });
    sprite.classList.remove('is-spinning');               // frame 0 = the globe in the room: no jump
    spinning = false;
    postcard();
  }

  // A soft tick (made, not a file), quieter as the globe slows
  function tick(level) {
    const out = soundOut();
    if (!out) return;
    const ctx = sound.ctx, t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(2400, t);
    osc.frequency.exponentialRampToValueAtTime(900, t + 0.012);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.004 + 0.016 * level, t + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    osc.connect(gain).connect(out);
    osc.start(t);
    osc.stop(t + 0.035);
  }

  // The places: a shuffled bag, refilled only once all 12 have been shown
  let lastPlace = -1;
  function nextPlace() {
    let bag = [];
    try { bag = JSON.parse(sessionStorage.getItem(GLOBE_BAG_KEY)) || []; } catch { /* fine */ }
    if (!Array.isArray(bag) || !bag.length) {
      bag = TRADITIONS.map((_, i) => i);
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      if (bag[0] === lastPlace) bag.push(bag.shift());    // a new round never starts with the last place
    }
    const index = bag.shift();
    lastPlace = index;
    try { sessionStorage.setItem(GLOBE_BAG_KEY, JSON.stringify(bag)); } catch { /* fine */ }
    return TRADITIONS[index] || TRADITIONS[0];
  }

  // The postcard: beside the globe on desktop, centred under the title on phones
  let cardFrom = null;
  function postcard() {
    const t = nextPlace();
    document.getElementById('globePlace').textContent = t.place;
    document.getElementById('globeGreeting').textContent = t.greeting;
    document.getElementById('globeText').textContent = t.text;
    cardFrom = document.activeElement;
    card.hidden = false;
    card.style.animation = 'none';                        // replay the fade-in for each new place
    void card.offsetWidth;
    card.style.animation = '';
    const r = sprite.getBoundingClientRect();
    const w = card.offsetWidth, h = card.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    const left = vw < 640 ? (vw - w) / 2 : r.right + 16;
    const top = vw < 640 ? 96 : r.top;
    card.style.left = `${clamp(left, 16, vw - w - 16)}px`;
    card.style.top = `${clamp(top, 72, vh - h - 16)}px`;
  }
  function closeCard() {
    if (card.hidden) return;
    card.hidden = true;
    if (card.contains(document.activeElement) && cardFrom) cardFrom.focus({ preventScroll: true });
  }
  document.getElementById('globeClose').addEventListener('click', closeCard);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCard(); });
  document.addEventListener('pointerdown', e => {
    if (card.hidden || card.contains(e.target) || over(e)) return;
    closeCard();
  });
}


/* ---------- 11. Start ---------- */

const { day: currentDay, isPreview } = getCurrentDay();

// Light every lamp; keep the two sconces' lights so their switches can reach them
const sconceLights = {};
GLOWS.forEach(glow => {
  const light = addGlow(glow);
  if (glow.sconce) { sconceLights[glow.sconce] = light; light.classList.add('light--sconce'); }
});
buildLayers(currentDay);
buildInterface(currentDay, isPreview);
setupSnow(currentDay === 1);       // on Day 1 the snow itself is the new thing
setupFog(currentDay, isPreview);   // every day: write on the steamy window
setupTable(currentDay);            // the candle (day 4+) and the cup (day 5+)
setupBookmarks(currentDay);        // four hidden bookmarks (day 2+)
setupFairyLights(currentDay);      // touch a bulb to switch the fairy lights (day 3+)
const onChair = setupArmchair(currentDay);   // the upholsterer's velvet swatches (day 4+)
setupWish(currentDay);             // a paper plane to send a wish over Paris (day 4+)
setupReads(currentDay, onChair);   // tonight's read: the book stack's quiz (day 5+)
setupStreetLife(currentDay);       // a car passing, windows across the street (day 5+)
setupCat(currentDay);              // Madeleine, the shop cat: pet her (day 6+)
setupRecordPlayer(currentDay);     // drop the needle: five records (day 7+)
setupPoinsettias(currentDay);      // two étoiles de Noël on the sill (day 7+)
setupGlobe(currentDay);            // spin the globe: a Christmas tradition (day 8+)
setupSoundToggle();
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
