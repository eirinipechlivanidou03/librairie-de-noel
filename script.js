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
  // The ladder comes first, so it sits BEHIND the reading corner (the side table stays in front).
  // clip = the ladder's outline (from its alpha), so only the ladder itself can be grabbed.
  ladder:      { x: 84.627, y: 16.412, w: 10.947, h: 77.399, v: 3, alt: 'A wooden library ladder leaning on the shelves.',
                 clip: '0% 76.7%, 1.4% 74.2%, 11.3% 60.7%, 45.7% 16.9%, 55% 5.2%, 85.8% 0.4%, 97.9% 0.7%, 35.5% 97.4%, 30.5% 99.4%, 0% 95.2%' },
  // The reading corner holds the rug, armchair, books, and the side table with
  // the reading lamp, the cup of hot chocolate and the candle (all in one picture)
  corner:      { x: 24.689, y: 57.789, w: 67.857, h: 42.211, alt: 'A reading corner: a green velvet armchair on a faded purple rug, a pile of books, and a lit lamp on a small round table.',
                  glow: { x: 81.4, y: 62, size: 11 } },
  // The armchair again, cut out on its own and laid exactly over the one in the corner, so it can be recovered
  armchair:    { x: 57.453, y: 57.371, w: 17.042, h: 33.588, alt: '',
                 clip: '0.2% 44.3%, 37.8% 5.4%, 41.9% 2.1%, 48.3% 1.2%, 65.8% 0.4%, 87.9% 1.2%, 99.3% 2.1%, 88.4% 93.6%, 85.2% 97.7%, 79% 99.4%, 64.2% 98.1%, 6.2% 89.9%, 2.5% 85.3%, 0.7% 55.9%' },
  tree:         { x: 19.915, y: 18.15,  w: 26.165, h: 79.346, alt: 'A tall Christmas tree with warm lights, glass baubles and parcels wrapped in brown paper.' },
  recordplayer: { x: 1.475,  y: 56.05,  w: 19.759, h: 43.95,  alt: 'An old record player with its lid open, on a wooden cabinet.' },
  phone:        { x: 13.315, y: 60.918, w: 7.143,  h: 12.239, alt: 'A brass and wood rotary telephone.' },
  cat:          { x: 45.536, y: 64.534, w: 8.89,   h: 7.163,  alt: 'A ginger cat asleep on a cushion on the windowsill.' },
  poinsettias:  { x: 43.168, y: 55.146, w: 18.828, h: 14.186, alt: 'Red poinsettias in pots on the windowsill.' },
  garland:      { x: 34.783, y: 1.53,   w: 30.823, h: 26.704, alt: 'A pine garland with small lights over the arched window.' },
  lights:       { x: 0,      y: 4.103,  w: 100,    h: 28.72,  alt: 'Strings of fairy lights along the top shelves.' },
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
  { day: 2,  layer: 'corner',
    title: 'A reading corner',
    text: 'A worn rug, a deep green armchair, a lamp on a little round table and a pile of books nobody has shelved yet. Every bookshop needs one seat that makes you stay.' },
  { day: 3,  layer: 'ladder', also: ['armchair'],   // also: layers that arrive quietly with it
    title: 'The library ladder',
    text: 'Roll it along its brass rail, all the way to the left: one book on the top shelf has been waiting for someone to reach it. And touch the armchair, the old velvet swatches are still tucked in its cushion.' },
  { day: 4,  layer: null, interaction: 'candle',
    title: 'Light the candle',
    text: 'It flickers every time the door opens and lets the cold in. Touch the flame to blow it out, and again to light it.' },
  { day: 5,  layer: null, interaction: 'cocoa',
    title: 'Hot chocolate',
    text: 'Thick, dark and still steaming, right next to the armchair. Hold your hand over the cup and watch the steam rise. Careful, it’s hot.' },
  { day: 6,  layer: 'cat',
    title: 'The shop cat',
    text: 'He came in from the snow, chose the warmest cushion on the windowsill and fell asleep. It looks like he is staying.' },
  { day: 7,  layer: 'poinsettias',
    title: 'Poinsettias',
    text: 'Red leaves on the windowsill, bright against the snow outside.' },
  { day: 8,  layer: 'recordplayer',
    title: 'The record player',
    text: 'An old gramophone in the corner, an old record already under the needle.' },
  { day: 9,  layer: 'lights',
    title: 'Fairy lights',
    text: 'Strings of tiny lights along the shelves, so the whole shop glows from the street.' },
  { day: 10, layer: 'tree',
    title: 'The tree',
    text: 'A real fir, taller than the ladder, with parcels in brown paper waiting underneath.' },
  { day: 11, layer: 'garland',
    title: 'The garland',
    text: 'Pine, cones and small lights, all along the arch of the window.' },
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
    .flatMap(entry => [entry.layer, ...(entry.also || [])])
    .filter(Boolean);
  const todaysLayer = DAYS[currentDay - 1].layer;

  // Walk LAYERS in stacking order, so the corner always sits in front of the ladder, etc.
  Object.entries(LAYERS).forEach(([name, layer]) => {
    if (!visible.includes(name)) return;

    const img = document.createElement('img');
    img.className = 'layer';
    img.src = `assets/objects/${name}.webp${layer.v ? `?v=${layer.v}` : ''}`;   // v = bumped when a picture is replaced
    img.alt = layer.alt;
    img.decoding = 'async';
    img.id = `layer-${name}`;
    placeInScene(img, layer);
    if (layer.clip) img.style.clipPath = `polygon(${layer.clip})`;
    if (name === todaysLayer) img.classList.add('is-new');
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
// the sconces, the ladder, and later the record player and Santa's call.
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

// Two seconds of soft "brown" noise (deeper than white noise): the raw material for wood sounds
function noiseBuffer(ctx) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    data[i] = last * 3.5;
  }
  return buffer;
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
  maskImg.src = 'assets/window-mask.png';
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
   what moves: the candle's warm glow (click to blow it out / light it again) and
   the steam over the cup (rises a little more with a hand over it).
   Positions are % of the scene, measured on corner.webp. */

const TABLE = {
  flame: { x: 83.11, y: 71.55 },    // the middle of the candle flame
  candle: { x: 83.1, y: 72.6 },     // the middle of the candle (the button)
  cup: { x: 78.46, y: 71.7 },       // the rim of the cup (the steam starts here)
};

function setupTable(currentDay) {
  if (currentDay < 2) return;                          // the table arrives with the reading corner
  const inner = document.querySelector('.scene__inner');

  // Always on, from day 2: the candle flame glows and flickers, the cup steams
  const glow = addGlow({ x: TABLE.flame.x, y: TABLE.flame.y, size: 3.2, speed: 3.7, delay: 0 });
  glow.classList.add('light--candle');
  const steam = document.getElementById('steam');
  placeInScene(steam, TABLE.cup);
  steam.hidden = false;

  // Day 4 on: click the candle to blow it out, and again to light it
  if (currentDay >= 4) {
    const out = document.createElement('span');
    out.className = 'candle-out';
    placeInScene(out, TABLE.flame);
    const smoke = makeWisps('smoke', 1);
    placeInScene(smoke, TABLE.flame);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'table-spot';
    placeInScene(button, TABLE.candle);
    let lit = true;
    const label = () => button.setAttribute('aria-label', lit ? 'Blow out the candle' : 'Light the candle');
    label();
    button.addEventListener('click', () => {
      lit = !lit;
      glow.classList.toggle('is-off', !lit);
      out.classList.toggle('is-out', !lit);
      if (!lit) {                                      // a thread of smoke, once
        smoke.classList.remove('is-puffing');
        void smoke.offsetWidth;                        // restart the animation
        smoke.classList.add('is-puffing');
      }
      label();
    });
    inner.append(out, smoke, button);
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

// A box of soft wisps (used for the candle smoke)
function makeWisps(className, count) {
  const box = document.createElement('div');
  box.className = className;
  box.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < count; i++) {
    const wisp = document.createElement('span');
    wisp.className = 'steam__wisp';
    box.append(wisp);
  }
  return box;
}


/* ---------- 10d. Hidden bookmarks (from day 2) ----------
   Four single books on the shelves hide a ribbon bookmark. Hover or focus:
   the ribbon slides up out of the book. Click (or tap): a small paper note
   with a Christmas classic. Spines measured on room-empty.webp, in % of the
   scene: x = the spine's centre, y = its top, h = its height. Chosen away from
   the window and from the objects that arrive later (tree, ladder, record player). */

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


/* ---------- 10e. The rolling ladder (from day 3) ----------
   Drag the ladder along its brass rail (mouse, touch or arrow keys). It hangs
   from a hook at its top, so it moves along the rail's angle and swings from
   that hook: while it rolls the bottom lags behind a little, and when you let
   go it swings back and settles. It's a little brighter and warmer near the
   reading lamp. It stays where you leave it.
   Rolled all the way left, a bookmark ribbon slides out of the book next to
   its top: click it and a paper slip drops out. */

const LADDER = {
  min: -7, max: 1,            // how far it rolls, in % of the scene width from home
  rail: -0.377,               // the brass rail's slope (scene px down per px right): it rises to the right
  hook: '90.8% 2%',           // the hook at the top of the ladder (in % of the ladder picture)
  maxTilt: 1.5,               // degrees, while rolling
};
// The book next to the ladder's top (when it's rolled all the way left): its spine, % of the scene
const TOP_BOOK = { x: 89.3, y: 16.2, h: 6.6 };
const ROLLED_KEY = 'librairie-de-noel:ladder-rolled';
// The same ribbon as the hidden bookmarks, but hanging down, with its forked end at the bottom
const HANGING_RIBBON_SVG = '<svg class="bookmark__ribbon" viewBox="0 0 8 18" aria-hidden="true"><path d="M1 0 H7 V18 L4 14.8 L1 18 Z" fill="currentColor"/></svg>';

function setupLadder(currentDay) {
  if (currentDay < 3) return;
  const ladder = document.getElementById('layer-ladder');
  const box = LAYERS.ladder;

  // The rig: a box exactly where the ladder is, that moves, swings and casts the shadow.
  // The ladder picture inside keeps its clip-path (so only the ladder can be grabbed),
  // and the shadow on the rig isn't cut off by that clip.
  const rig = document.createElement('div');
  rig.className = 'ladder-rig';
  placeInScene(rig, box);
  rig.style.transformOrigin = LADDER.hook;
  ladder.before(rig);
  rig.append(ladder);
  ladder.style.inset = '0';
  ladder.style.width = ladder.style.height = '100%';

  ladder.classList.add('layer--ladder');
  ladder.tabIndex = 0;
  ladder.setAttribute('role', 'slider');
  ladder.setAttribute('aria-label', 'Roll the library ladder along its rail');
  ladder.setAttribute('aria-valuemin', '0');
  ladder.setAttribute('aria-valuemax', '100');

  // Following the rail: for every % of the scene width, this many % of the ladder's height
  // (rolling left = down the rail, so x < 0 gives a positive, downward y)
  const yPerX = LADDER.rail * SCENE.width / (box.h / 100 * SCENE.height);

  let x = 0, v = 0, target = 0;      // position (% of scene width), speed (per frame), where it's heading
  let angle = 0, spin = 0;           // the swing (degrees) and its speed
  let dragging = false, frame = 0, startX = 0, startTarget = 0, sceneWidth = 1, moved = 0;

  function apply() {
    // translate in % of the rig's own size, so it stays glued to the picture at any screen size
    rig.style.translate = `${x / box.w * 100}% ${x * yPerX}%`;
    rig.style.rotate = `${angle}deg`;
    // nearer the lamp (left) a touch brighter and warmer, further away a touch darker
    rig.style.setProperty('--lit', (1 - x * 0.012).toFixed(3));
    rig.style.setProperty('--warm', Math.max(0, -x * 0.015).toFixed(3));
    ladder.setAttribute('aria-valuenow', String(Math.round((x - LADDER.min) / (LADDER.max - LADDER.min) * 100)));
    if (x < LADDER.min + 0.5) revealRibbon();
  }

  // Springs, one step per frame.
  // Rolling: stiffer while held (follows the hand), softer once let go (glides, settles).
  // Swinging: while rolling, the bottom lags behind (tilt against the movement);
  // let go, it swings back through 0 two or three times, smaller each time (~0.9s).
  function tick() {
    const k = dragging ? 0.14 : 0.045;
    const damping = dragging ? 0.7 : 0.78;
    v = (v + (target - x) * k) * damping;
    x += v;
    const tilt = dragging ? clamp(v * 5, -LADDER.maxTilt, LADDER.maxTilt) : 0;
    spin = (spin + (tilt - angle) * (dragging ? 0.2 : 0.11)) * (dragging ? 0.6 : 0.86);
    angle = clamp(angle + spin, -LADDER.maxTilt, LADDER.maxTilt);
    apply();
    rolling.speed(Math.abs(v));
    const still = Math.abs(v) < 0.0008 && Math.abs(target - x) < 0.002;
    const level = Math.abs(spin) < 0.002 && Math.abs(angle) < 0.01;
    if (!dragging && still && level) {
      x = target;
      angle = spin = 0;
      apply();
      rolling.speed(0);
      frame = 0;
      return;
    }
    frame = requestAnimationFrame(tick);
  }
  function run() {
    if (reduceMotion) { x = target; v = 0; apply(); return; }   // no glide, no swing: it simply moves
    if (!frame) frame = requestAnimationFrame(tick);
  }

  ladder.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    e.preventDefault();
    dragging = true;
    moved = 0;
    startX = e.clientX;
    startTarget = target;
    sceneWidth = document.getElementById('scene').getBoundingClientRect().width;
    try { ladder.setPointerCapture(e.pointerId); } catch { /* synthetic events */ }
    ladder.classList.add('is-grabbed');
    rolling.start();
    run();
  });
  ladder.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = (e.clientX - startX) / sceneWidth * 100;
    moved = Math.max(moved, Math.abs(dx));
    target = clamp(startTarget + dx, LADDER.min, LADDER.max);
    if (moved > 0.5) firstRoll();
    run();
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    ladder.classList.remove('is-grabbed');
    // Let go: it catches up with the hand, keeps a little of its speed (it's heavy),
    // and stays wherever it stops
    target = clamp(target + v * 5, LADDER.min, LADDER.max);
    if (moved > 0.5) rolling.clunk();
    rolling.stop();
    run();
  };
  ladder.addEventListener('pointerup', release);
  ladder.addEventListener('pointercancel', release);
  ladder.addEventListener('lostpointercapture', release);

  ladder.addEventListener('keydown', e => {
    const step = { ArrowLeft: -1.5, ArrowRight: 1.5, Home: -99, End: 99 }[e.key];
    if (step === undefined) return;
    e.preventDefault();
    target = clamp(target + step, LADDER.min, LADDER.max);
    firstRoll();
    run();
  });

  // First visit: a tiny handwritten hint beside it, gone after the first roll
  const hint = document.createElement('p');
  hint.className = 'ladder-hint';
  hint.setAttribute('aria-hidden', 'true');
  hint.textContent = 'psst, it rolls';
  let rolledBefore = false;
  try { rolledBefore = localStorage.getItem(ROLLED_KEY) === '1'; } catch { /* show it */ }
  hint.hidden = rolledBefore;
  document.querySelector('.scene__inner').append(hint);
  function firstRoll() {
    if (hint.hidden || hint.classList.contains('is-gone')) return;
    hint.classList.add('is-gone');
    try { localStorage.setItem(ROLLED_KEY, '1'); } catch { /* fine */ }
  }

  // The secret: the same kind of bookmark as on day 2, in the book next to the ladder's top,
  // but its ribbon slides DOWN out of the book. Once it's out, it stays out.
  const ribbon = document.createElement('button');
  ribbon.type = 'button';
  ribbon.className = 'bookmark bookmark--hanging';
  ribbon.setAttribute('aria-label', 'Pull the bookmark ribbon on the top shelf');
  ribbon.setAttribute('aria-expanded', 'false');
  ribbon.style.left = TOP_BOOK.x + '%';
  ribbon.style.top = TOP_BOOK.y + '%';
  ribbon.style.height = TOP_BOOK.h + '%';
  ribbon.innerHTML = `<span class="bookmark__slot">${HANGING_RIBBON_SVG}</span>`;
  ribbon.hidden = true;
  document.getElementById('bookmarks').append(ribbon);
  function revealRibbon() {
    if (!ribbon.hidden) return;
    ribbon.hidden = false;
    // next frame, so the slide-down transition starts from inside the book
    requestAnimationFrame(() => requestAnimationFrame(() => ribbon.classList.add('is-down')));
  }

  const slip = document.getElementById('slip');
  ribbon.addEventListener('click', () => (slip.hidden ? showSlip() : hideSlip()));
  function showSlip() {
    slip.hidden = false;
    ribbon.setAttribute('aria-expanded', 'true');
    placeSlip();
    slip.focus({ preventScroll: true });
  }
  function hideSlip(returnFocus = true) {
    if (slip.hidden) return;
    slip.hidden = true;
    ribbon.setAttribute('aria-expanded', 'false');
    if (returnFocus) ribbon.focus({ preventScroll: true });
  }
  // Under the ribbon, as if it just fell out of the book. Phones: centred, under the title.
  function placeSlip() {
    const r = ribbon.getBoundingClientRect();
    const w = slip.offsetWidth, h = slip.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    const left = vw < 640 ? (vw - w) / 2 : r.left + r.width / 2 - w / 2;
    const top = vw < 640 ? 96 : r.bottom + 36;
    slip.style.left = `${clamp(left, 16, vw - w - 16)}px`;
    slip.style.top = `${clamp(top, 72, vh - h - 16)}px`;
  }
  document.getElementById('slipClose').addEventListener('click', () => hideSlip());
  slip.addEventListener('keydown', e => { if (e.key === 'Escape') hideSlip(); });
  document.addEventListener('pointerdown', e => {
    if (!slip.hidden && !slip.contains(e.target) && !ribbon.contains(e.target)) hideSlip(false);
  });
  window.addEventListener('resize', () => { if (!slip.hidden) placeSlip(); });

  const rolling = ladderSound();
  apply();
}

// The ladder's sound: a soft wooden rumble whose volume follows the speed (silent when
// still), with a faint creak on top, and a small low "clunk" when it's let go.
function ladderSound() {
  let nodes = null;
  return {
    start() {
      const out = soundOut();
      if (!out || nodes) return;
      const ctx = sound.ctx;
      const source = ctx.createBufferSource();
      source.buffer = noiseBuffer(ctx);
      source.loop = true;
      // the rumble: the wheels on the rail, low and warm
      const low = ctx.createBiquadFilter();
      low.type = 'bandpass'; low.frequency.value = 170; low.Q.value = 0.8;
      const rumble = ctx.createGain();
      rumble.gain.value = 0;
      // the creak: a narrow, woody resonance, much quieter
      const wood = ctx.createBiquadFilter();
      wood.type = 'bandpass'; wood.frequency.value = 620; wood.Q.value = 9;
      const creak = ctx.createGain();
      creak.gain.value = 0;
      source.connect(low).connect(rumble).connect(out);
      source.connect(wood).connect(creak).connect(out);
      source.start();
      nodes = { ctx, source, rumble, creak, wood };
    },
    speed(s) {                                       // s = % of the scene per frame
      if (!nodes) return;
      const level = Math.min(s / 0.35, 1);
      const t = nodes.ctx.currentTime;
      nodes.rumble.gain.setTargetAtTime(level * 0.11, t, 0.06);
      nodes.creak.gain.setTargetAtTime(level * level * 0.05, t, 0.08);
      nodes.wood.frequency.setTargetAtTime(560 + level * 160, t, 0.1);   // the creak bends a little with speed
    },
    stop() {
      if (!nodes) return;
      const { ctx, source, rumble, creak } = nodes;
      const t = ctx.currentTime;
      rumble.gain.setTargetAtTime(0, t + 0.25, 0.15);  // the glide after letting go still rolls a bit
      creak.gain.setTargetAtTime(0, t + 0.1, 0.1);
      source.stop(t + 1.2);
      nodes = null;
    },
    clunk() {
      const out = soundOut();
      if (!out) return;
      const ctx = sound.ctx;
      const t = ctx.currentTime + 0.12;
      const osc = ctx.createOscillator();              // a low wooden thump
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(120, t);
      osc.frequency.exponentialRampToValueAtTime(58, t + 0.12);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.09, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.3);
      const knock = ctx.createBufferSource();          // + a tiny muffled knock of wood
      knock.buffer = noiseBuffer(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.value = 500;
      const kGain = ctx.createGain();
      kGain.gain.setValueAtTime(0.06, t);
      kGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
      knock.connect(filter).connect(kGain).connect(out);
      knock.start(t);
      knock.stop(t + 0.08);
    },
  };
}


/* ---------- 10f. The armchair's velvets (from day 3) ----------
   Click (or tap) the armchair: a little card of fabric swatches. Choosing one
   recolours only the armchair picture with a CSS filter. Not saved: a refresh
   brings back the green. */

const VELVETS = [
  { name: 'emerald',       filter: 'brightness(1)' },   // the original
  { name: 'bordeaux',      filter: 'hue-rotate(-90deg) saturate(1.8) brightness(0.68) contrast(1.05)' },
  { name: 'midnight blue', filter: 'hue-rotate(175deg) saturate(1.3) brightness(0.72)' },
  { name: 'mustard',       filter: 'hue-rotate(-40deg) saturate(1.9) brightness(1.2)' },
  { name: 'plum',          filter: 'hue-rotate(-135deg) saturate(1.25) brightness(0.72)' },
];

function setupArmchair(currentDay) {
  if (currentDay < 3) return;
  const chair = document.getElementById('layer-armchair');
  const card = document.getElementById('fabric');
  const list = document.getElementById('swatches');
  const nameText = document.getElementById('fabricName');

  chair.classList.add('layer--armchair');
  chair.tabIndex = 0;
  chair.setAttribute('role', 'button');
  chair.setAttribute('aria-label', 'Choose a velvet for the armchair');
  chair.setAttribute('aria-expanded', 'false');

  const fill = armchairFill(chair);
  VELVETS.forEach((velvet, i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `swatch swatch--${velvet.name.split(' ')[0]}`;
    button.setAttribute('aria-label', `${velvet.name} velvet`);
    button.setAttribute('aria-pressed', String(i === 0));
    button.addEventListener('click', () => {
      chair.style.setProperty('--velvet', velvet.filter);
      fill.style.setProperty('--velvet', velvet.filter);
      nameText.textContent = `${velvet.name} velvet`;
      list.querySelectorAll('.swatch').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    });
    list.append(button);
  });

  const open = () => {
    card.hidden = false;
    chair.setAttribute('aria-expanded', 'true');
    place();
    card.focus({ preventScroll: true });
  };
  const close = (returnFocus = true) => {
    if (card.hidden) return;
    card.hidden = true;
    chair.setAttribute('aria-expanded', 'false');
    if (returnFocus) chair.focus({ preventScroll: true });
  };
  chair.addEventListener('click', () => (card.hidden ? open() : close(false)));
  chair.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.hidden ? open() : close(); }
  });
  document.getElementById('fabricClose').addEventListener('click', () => close());
  card.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('pointerdown', e => {
    if (!card.hidden && !card.contains(e.target) && e.target !== chair) close(false);
  });

  // Desktop: left of the armchair, level with its back. Phones: centred, under the title.
  function place() {
    const r = chair.getBoundingClientRect();
    const w = card.offsetWidth, h = card.offsetHeight;
    const vw = window.innerWidth, vh = window.innerHeight;
    const left = vw < 640 ? (vw - w) / 2 : r.left - 24 - w;
    const top = vw < 640 ? 96 : r.top;
    card.style.left = `${clamp(left, 16, vw - w - 16)}px`;
    card.style.top = `${clamp(top, 72, vh - h - 16)}px`;
  }
  window.addEventListener('resize', () => { if (!card.hidden) place(); });
}

// armchair.webp stops a little short on the right (the right arm stays in corner.webp).
// So that the whole chair changes colour, this canvas copies just the green velvet
// pixels of the corner picture around the chair (not the ones armchair.webp already
// covers) and gets the same filter. Everything here is in scene pixels: both
// pictures are at their original size in the scene.
function armchairFill(chair) {
  const canvas = document.createElement('canvas');
  canvas.className = 'layer layer--armchair-fill';
  canvas.setAttribute('aria-hidden', 'true');
  const box = { x: 1480, y: 831, w: 525, h: 478 };     // the chair + its right arm (not the table)
  canvas.width = box.w;
  canvas.height = box.h;
  placeInScene(canvas, {
    x: box.x / SCENE.width * 100, y: box.y / SCENE.height * 100,
    w: box.w / SCENE.width * 100, h: box.h / SCENE.height * 100,
  });
  chair.after(canvas);

  const corner = document.getElementById('layer-corner');
  const toPx = (layer, key, size) => Math.round(layer[key] / 100 * size);
  Promise.all([corner.decode(), chair.decode()]).then(() => {
    const o = canvas.getContext('2d', { willReadFrequently: true });
    o.drawImage(chair, toPx(LAYERS.armchair, 'x', SCENE.width) - box.x, toPx(LAYERS.armchair, 'y', SCENE.height) - box.y);
    const covered = o.getImageData(0, 0, box.w, box.h).data;
    o.clearRect(0, 0, box.w, box.h);
    o.drawImage(corner, toPx(LAYERS.corner, 'x', SCENE.width) - box.x, toPx(LAYERS.corner, 'y', SCENE.height) - box.y);
    const image = o.getImageData(0, 0, box.w, box.h);
    const d = image.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      const sat = max ? (max - min) / max : 0;
      let hue = 0;                                     // 0–360, only needed roughly
      if (max !== min) {
        if (max === r) hue = 60 * (((g - b) / (max - min)) % 6);
        else if (max === g) hue = 60 * ((b - r) / (max - min) + 2);
        else hue = 60 * ((r - g) / (max - min) + 4);
      }
      if (hue < 0) hue += 360;
      // olive-to-green (in the lamplight the velvet sits around 40–90°), not the brown wood (~30°)
      const green = hue < 175 && max < 230 ? clamp((hue - 34) / 8, 0, 1) * clamp((sat - 0.1) / 0.15, 0, 1) : 0;
      d[i + 3] = Math.round(d[i + 3] * green * (1 - covered[i + 3] / 255));
    }
    o.putImageData(image, 0, 0);
  }).catch(() => { /* no fill: only the right arm keeps its green */ });
  return canvas;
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
setupFog(currentDay, isPreview);   // every day: write on the steamy window
setupTable(currentDay);            // the candle (day 4+) and the cup (day 5+)
setupBookmarks(currentDay);        // four hidden bookmarks (day 2+)
setupLadder(currentDay);           // the rolling ladder + the top-shelf secret (day 3+)
setupArmchair(currentDay);         // the armchair's velvets (day 3+)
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
