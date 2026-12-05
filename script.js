/* =========================================================
   Librairie de Noël · script.js
   1. Settings         6. Tear-off calendar
   2. Scene data       7. Sparkle + note
   3. Day schedule     8. Panorama on phones
   4. Which day?       9. Snow
   5. Interface       10. Start
   ========================================================= */

/* ---------- 1. Settings ---------- */

const START = { year: 2026, month: 12, day: 5 };   // Day 1 = 5 December 2026 (local time)
const TOTAL_DAYS = 21;                             // 5 → 25 December
const HINT_KEY = 'librairie-de-noel:swiped';       // remembers that you've already swiped

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* ---------- 2. Scene data (copied from assets/layers.json) ----------
   All values are % of the scene: x = left, y = top, w = width, h = height.
   The ORDER of LAYERS is the stacking order: first = furthest back. */

const WINDOW_GLASS = { x: 38.82, y: 7.3, w: 23.29, h: 61.89 };

// Lamps that are lit from Day 1. size = width of the glow in % of the scene.
const GLOWS = [
  { name: 'left wall sconce',   x: 36.34, y: 41.45, size: 10, speed: 7.5, delay: 0 },
  { name: 'right wall sconce',  x: 64.56, y: 41.45, size: 10, speed: 8,   delay: -3 },
  { name: 'left shelf lamp',    x: 22.2,  y: 50.4,  size: 8,  speed: 6.5, delay: -1.5 },
  { name: 'right shelf lamp',   x: 79.66, y: 50.4,  size: 8,  speed: 7,   delay: -4.5 },
  { name: 'street lamp outside', x: 59.67, y: 51.6, size: 5,  speed: 9,   delay: -2 },
];

const LAYERS = {
  corner:       { x: 21.584, y: 57.858, w: 70.652, h: 41.864, alt: 'A green velvet armchair on a faded purple rug, with a stack of books beside it.' },
  tree:         { x: 19.915, y: 18.15,  w: 26.165, h: 79.346, alt: 'A tall Christmas tree with warm lights, glass baubles and parcels wrapped in brown paper.' },
  recordplayer: { x: 1.475,  y: 56.05,  w: 19.759, h: 43.95,  alt: 'An old record player with its lid open, on a wooden cabinet.' },
  phone:        { x: 13.315, y: 60.918, w: 7.143,  h: 12.239, alt: 'A brass and wood rotary telephone.' },
  ladder:       { x: 85.908, y: 17.246, w: 9.278,  h: 76.773, alt: 'A wooden library ladder leaning on the shelves.' },
  table:        { x: 75.621, y: 73.435, w: 10.831, h: 25.104, alt: 'A small round side table.' },
  lamp:         { x: 77.95,  y: 57.928, w: 6.561,  h: 17.663, alt: 'A table lamp with a warm cream shade.',
                  glow: { x: 81.2, y: 62, size: 11 } },
  cocoa:        { x: 75.621, y: 64.534, w: 5.784,  h: 11.544, alt: 'A cup of steaming hot cocoa on a saucer.' },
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
   - spot:   where the sparkle sits, in % of the scene
   - title / text: what the card says                                   */

const DAYS = [
  { day: 1,  layer: null,           spot: { x: 50.45, y: 41.2 },   // on the window's dark cross-bar, so it doesn't vanish in the snow
    title: 'The snow has started',
    text: 'Over the rooftops of Paris the first flakes are drifting past the window. The shop is still empty, but every evening until Christmas something new will find its way inside.' },
  { day: 2,  layer: 'corner',       spot: { x: 71, y: 70 },
    title: 'A corner to read in',
    text: 'A worn rug, a deep green armchair and a pile of books nobody has shelved yet. Every bookshop needs one seat that makes you stay.' },
  { day: 3,  layer: 'ladder',       spot: { x: 90.5, y: 48 },
    title: 'The library ladder',
    text: 'It rolls along a brass rail all the way to the top shelf, where the oldest books are kept.' },
  { day: 4,  layer: 'table',        spot: { x: 81, y: 84 },
    title: 'A little round table',
    text: 'Just big enough for a cup and a lamp, and exactly where you need it: right next to the armchair.' },
  { day: 5,  layer: 'lamp',         spot: { x: 81.2, y: 63 },
    title: 'A lamp for late pages',
    text: 'A warm shade on a brass foot. Now there is light enough for one more chapter.' },
  { day: 6,  layer: 'candle',       spot: { x: 83, y: 71 },
    title: 'A single candle',
    text: 'It flickers every time the door opens and lets the cold in.' },
  { day: 7,  layer: 'cocoa',        spot: { x: 78.5, y: 70 },
    title: 'Hot cocoa',
    text: 'Thick, dark and still steaming. Careful, the cup is hot.' },
  { day: 8,  layer: 'cat',          spot: { x: 50, y: 67 },
    title: 'A visitor',
    text: 'He came in from the snow, chose the warmest cushion on the windowsill and fell asleep. It looks like he is staying.' },
  { day: 9,  layer: 'poinsettias',  spot: { x: 57, y: 60 },
    title: 'Poinsettias',
    text: 'Red leaves on the windowsill, bright against the snow outside.' },
  { day: 10, layer: 'recordplayer', spot: { x: 10, y: 72 },
    title: 'The record player',
    text: 'An old gramophone in the corner, an old record already under the needle.' },
  { day: 11, layer: 'lights',       spot: { x: 12, y: 12 },
    title: 'Fairy lights',
    text: 'Strings of tiny lights along the shelves, so the whole shop glows from the street.' },
  { day: 12, layer: 'tree',         spot: { x: 31, y: 42 },
    title: 'The tree',
    text: 'A real fir, taller than the ladder, with parcels in brown paper waiting underneath.' },
  { day: 13, layer: 'garland',      spot: { x: 50, y: 6 },
    title: 'A garland for the window',
    text: 'Pine, cones and small lights, all along the arch of the window.' },
  { day: 14, layer: 'phone',        spot: { x: 16.9, y: 66 },
    title: 'The telephone',
    text: 'Brass and polished wood. It hasn’t rung in years. Not yet.' },

  // Days 15–21 are interactions we'll build later. For now: title and text only.
  { day: 15, layer: null, interaction: 'unwrap-gifts',   spot: { x: 35, y: 88 },
    title: 'Unwrap the gifts',
    text: 'The parcels under the tree have names on them. One of them is yours.' },
  { day: 16, layer: null, interaction: 'book-of-day',    spot: { x: 55.5, y: 80 },
    title: 'The book of the day',
    text: 'From the pile beside the armchair, one book chosen just for tonight.' },
  { day: 17, layer: null, interaction: 'lights-out',     spot: { x: 64.56, y: 41.45 },
    title: 'Lights out',
    text: 'Turn the lamps off one by one, and watch the shop glow by the light of the tree alone.' },
  { day: 18, layer: null, interaction: 'decorate-tree',  spot: { x: 31, y: 52 },
    title: 'Decorate the tree',
    text: 'A box of glass baubles waits by the tree. Hang them wherever you like.' },
  { day: 19, layer: null, interaction: 'snowstorm',      spot: { x: 50.5, y: 40 },
    title: 'Snowstorm',
    text: 'The wind picks up and the snow comes down hard. A good night to stay inside.' },
  { day: 20, layer: null, interaction: 'santa-calls',    spot: { x: 16.9, y: 66 },
    title: 'A call from the North Pole',
    text: 'The telephone is ringing. Who would call a bookshop this late on a winter night?' },
  { day: 21, layer: null, interaction: 'reader',         spot: { x: 71, y: 72 },
    title: 'Joyeux Noël',
    text: 'Someone is curled up in the green armchair, reading by the lamp. Merry Christmas from the Librairie de Noël.' },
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

function formatDate(date) {
  return date.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

// The bookseller dates the note in French: "5 décembre"
function formatDateFrench(date) {
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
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

  // Walk LAYERS in stacking order, so the table always sits behind the lamp, etc.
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

    // Some objects bring their own light (lamp, candle)
    if (layer.glow) addGlow({ ...layer.glow, speed: 6, delay: -2 });
  });
}

function addGlow(glow) {
  const el = document.createElement('div');
  el.className = 'glow';
  el.style.left = glow.x + '%';
  el.style.top = glow.y + '%';
  el.style.setProperty('--size', glow.size + '%');
  el.style.setProperty('--speed', glow.speed + 's');
  el.style.setProperty('--delay', glow.delay + 's');
  document.getElementById('glows').appendChild(el);
}

function buildInterface(currentDay, isPreview) {
  document.getElementById('dayNum').textContent = currentDay;
  document.getElementById('dayTotal').textContent = TOTAL_DAYS;
  document.getElementById('previewTag').hidden = !isPreview;
  document.title = `Day ${currentDay} · Librairie de Noël`;
}


/* ---------- 6. The éphéméride (tear-off day calendar) ----------
   A little paper pad: one sheet per day. The pad gets thinner as December
   passes, and on a new day yesterday's sheet tears off and falls.        */

const TORN_KEY = 'librairie-de-noel:last-sheet';   // the last day whose sheet was shown

// Fill one sheet with a day: "samedi / 5 / décembre"
function fillSheet(sheet, day) {
  const date = dateOfDay(day);
  sheet.querySelector('.sheet__weekday').textContent =
    date.toLocaleDateString('fr-FR', { weekday: 'long' });
  sheet.querySelector('.sheet__day').textContent = date.getDate();
  sheet.querySelector('.sheet__month').textContent =
    date.toLocaleDateString('fr-FR', { month: 'long' });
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
  document.getElementById('encore').textContent =
    nights === 0 ? 'joyeux Noël' :
    nights === 1 ? 'encore 1 nuit…' :
    `encore ${nights} nuits…`;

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


/* ---------- 7. Sparkle + the bookseller's note ----------
   The note is on screen by itself. "close" folds it into a small paper tab;
   the tab or the sparkle opens it again. The folded state is kept per day. */

const FOLDED_KEY = 'librairie-de-noel:folded';      // days whose note was folded away

function setupNote(currentDay) {
  const entry = DAYS[currentDay - 1];
  const sparkle = document.getElementById('sparkle');
  const note = document.getElementById('note');
  const tab = document.getElementById('noteTab');
  const close = document.getElementById('noteClose');

  // Put the sparkle on today's new thing
  sparkle.style.setProperty('--x', entry.spot.x + '%');
  sparkle.style.setProperty('--y', entry.spot.y + '%');
  document.getElementById('sparkleLabel').textContent = `Open today’s note: ${entry.title}`;
  sparkle.hidden = false;

  // Fill the note: handwritten date + title, then the printed text
  document.getElementById('noteDate').textContent = formatDateFrench(dateOfDay(currentDay));
  document.getElementById('noteTitle').textContent = withFullStop(entry.title);
  document.getElementById('noteText').textContent = entry.text;
  const next = DAYS[currentDay];   // tomorrow's entry (undefined on the last day)
  document.getElementById('noteNext').textContent = next
    ? `Tomorrow: ${next.day === TOTAL_DAYS ? next.title : lowerFirst(next.title)}.`
    : '';

  function fold() {
    note.classList.add('is-folded');
    tab.hidden = false;
    tab.focus({ preventScroll: true });     // keep keyboard users where the note was
    setFolded(currentDay, true);
  }
  function unfold() {
    note.classList.remove('is-folded', 'is-entering');
    tab.hidden = true;
    note.focus({ preventScroll: true });
    setFolded(currentDay, false);
  }

  // Start folded if you folded today's note before; otherwise it arrives after the intro
  if (getFolded().includes(currentDay)) {
    note.classList.add('is-folded');
    tab.hidden = false;
  } else {
    note.classList.add('is-entering');
  }

  close.addEventListener('click', fold);
  tab.addEventListener('click', unfold);
  sparkle.addEventListener('click', () => {
    if (note.classList.contains('is-folded')) unfold();
    else note.focus({ preventScroll: true });
  });
  // Esc while the note has focus folds it, like closing a dialog
  note.addEventListener('keydown', event => {
    if (event.key === 'Escape') fold();
  });
}

// Small text helpers for the note: "The snow has started" → "The snow has started."
function withFullStop(text) {
  return /[.!?]$/.test(text) ? text : text + '.';
}
// "A corner to read in" → "a corner to read in" (for "Tomorrow: …")
function lowerFirst(text) {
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


/* ---------- 8. Panorama on phones ----------
   On a portrait screen the room is wider than the screen. The stage is a
   normal horizontal scroll area, so swiping just works. We only:
   a) open it centred on the window, b) keep that spot on resize,
   c) show the hint until the first real swipe.                        */

function setupPanorama() {
  const stage = document.getElementById('stage');
  const hint = document.getElementById('hint');
  const focusX = (WINDOW_GLASS.x + WINDOW_GLASS.w / 2) / 100;   // the window's centre, 0–1
  let focus = focusX;              // where the centre of the screen is, as a share of the room
  let programmatic = 0;            // scrollLeft we set ourselves (not a swipe)

  function centreOn(share) {
    const max = stage.scrollWidth - stage.clientWidth;
    programmatic = clamp(share * stage.scrollWidth - stage.clientWidth / 2, 0, max);
    stage.scrollLeft = programmatic;
  }

  let alreadySwiped = false;
  try { alreadySwiped = localStorage.getItem(HINT_KEY) === '1'; } catch { /* ignore */ }

  // Fade the hint out, then remove it. remember = true only after a real swipe.
  function dismissHint(remember) {
    if (alreadySwiped) return;
    alreadySwiped = true;
    hint.classList.add('is-gone');
    setTimeout(() => { hint.hidden = true; }, 700);
    if (remember) {
      try { localStorage.setItem(HINT_KEY, '1'); } catch { /* ignore */ }
    }
  }

  // Show the hint only if there's really a lot to discover sideways (portrait screens)
  function updateHint() {
    const canPan = stage.scrollWidth > stage.clientWidth * 1.4;
    hint.hidden = !canPan || alreadySwiped;
  }

  // Either way, it goes away by itself after 5 seconds
  setTimeout(() => dismissHint(false), 5000);

  centreOn(focusX);
  updateHint();

  // Keep looking at the same spot when the phone rotates / the window resizes
  window.addEventListener('resize', () => {
    centreOn(focus);
    updateHint();
  });

  // Only scrolling that follows a touch, wheel or key press counts as a swipe
  // (the browser also scrolls by itself when the window is resized).
  let userIsPanning = false;
  ['pointerdown', 'touchstart', 'wheel', 'keydown'].forEach(type =>
    stage.addEventListener(type, () => { userIsPanning = true; }, { passive: true }));

  stage.addEventListener('scroll', () => {
    if (!userIsPanning) return;
    focus = (stage.scrollLeft + stage.clientWidth / 2) / stage.scrollWidth;

    // A real swipe moves more than a few pixels away from where we put it
    if (Math.abs(stage.scrollLeft - programmatic) > 24) dismissHint(true);
  }, { passive: true });
}


/* ---------- 9. Snow ----------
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


/* ---------- 10. Start ---------- */

const { day: currentDay, isPreview } = getCurrentDay();

GLOWS.forEach(addGlow);
buildLayers(currentDay);
buildInterface(currentDay, isPreview);
setupSnow(currentDay === 1);       // on Day 1 the snow itself is the new thing
buildCalendar(currentDay);
setupNote(currentDay);
setupPanorama();
