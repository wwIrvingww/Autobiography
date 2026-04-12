// ── STATE ─────────────────────────────────────────────────────────────────────
let current = -1;
let uname   = '';
let busy    = false;
const TOTAL = 12;

const CHAPS = {
  1: { n: 'I',   t: 'De dónde vengo'  },
  6: { n: 'II',  t: 'Quién soy'       },
  9: { n: 'III', t: 'Hacia dónde voy' },
};

const POLAROIDS = [
  { scene:  0, label: 'Prólogo',          rot: '-2deg',   photo: null },
  { scene:  1, label: 'La familia',       rot: '1.5deg',  photo: null },
  { scene:  2, label: 'Los abuelos',      rot: '-1deg',   photo: null },
  { scene:  3, label: 'Chiquimula',       rot: '2deg',    photo: null },
  { scene:  4, label: 'La independencia', rot: '-1.5deg', photo: null },
  { scene:  5, label: 'La universidad',   rot: '1deg',    photo: null },
  { scene:  6, label: 'La carrera',       rot: '-2deg',   photo: null },
  { scene:  7, label: 'Valores',          rot: '1.5deg',  photo: null },
  { scene:  8, label: 'Fortalezas',       rot: '-0.5deg', photo: null },
  { scene:  9, label: 'El futuro',        rot: '2deg',    photo: null },
  { scene: 10, label: 'Lo aprendido',     rot: '-1.5deg', photo: null },
  { scene: 11, label: 'Arrepentimientos', rot: '1deg',    photo: null },
];

// ── HELPERS ───────────────────────────────────────────────────────────────────
const $     = id              => document.getElementById(id);
const qs    = (s, c=document) => c.querySelector(s);
const qsa   = (s, c=document) => Array.from(c.querySelectorAll(s));
const on    = (id, cb)        => { const e=$(id); if(e) e.addEventListener('click', cb); };
const delay = (ms, cb)        => setTimeout(cb, ms);

function revealFragments(ids, baseDelay, step, afterCb) {
  ids.forEach((id, i) => {
    delay(baseDelay + i * step, () => {
      const el = $(id);
      if (!el) return;
      el.style.display = '';
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    });
  });
  if (afterCb) delay(baseDelay + ids.length * step + 300, afterCb);
}

// ── CURSOR ────────────────────────────────────────────────────────────────────
function initCursor() {
  const cur = $('cursor');
  document.addEventListener('mousemove', e => {
    cur.style.left = e.clientX + 'px';
    cur.style.top  = e.clientY + 'px';
  });
}

// ── GRAIN ─────────────────────────────────────────────────────────────────────
function initGrain() {
  const canvas = $('grain');
  const ctx    = canvas.getContext('2d');
  function resize() { canvas.width = innerWidth; canvas.height = innerHeight; }
  resize();
  addEventListener('resize', resize);
  function draw() {
    const w = canvas.width, h = canvas.height;
    const img = ctx.createImageData(w, h);
    const d   = img.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.random() * 255 | 0;
      d[i] = d[i+1] = d[i+2] = v;
      d[i+3] = Math.random() * 22 | 0;
    }
    ctx.putImageData(img, 0, 0);
    requestAnimationFrame(draw);
  }
  draw();
}

// ── AUDIO ─────────────────────────────────────────────────────────────────────
const SONGS = [
  'songs/song1.mp3',
  'songs/song2.mp3',
  'songs/song3.mp3',
  'songs/song4.mp3',
  'songs/song5.mp3',
  'songs/song6.mp3',
  'songs/song7.mp3',
  'songs/song8.mp3',
  'songs/song9.mp3',
  'songs/song10.mp3',
  'songs/song11.mp3',
];

let trackIndex = 0;

function initAudio() {
  const el      = $('audio-el');
  const playBtn = $('audio-play');

  // Load first track and start
  loadTrack(0);

  playBtn.addEventListener('click', () => {
    if (el.paused) { el.play(); playBtn.textContent = '⏸'; }
    else           { el.pause(); playBtn.textContent = '▶'; }
  });

  // Auto advance to next song
  el.addEventListener('ended', () => {
    trackIndex = (trackIndex + 1) % SONGS.length;
    loadTrack(trackIndex);
  });
}

function loadTrack(idx) {
  const el = $('audio-el');
  el.src = SONGS[idx];
  const name = SONGS[idx].split('/').pop().replace(/\.[^.]+$/, '');
  $('audio-track').textContent = name;
  el.play().then(() => { $('audio-play').textContent = '⏸'; }).catch(() => {});
}

// ── GALLERY ───────────────────────────────────────────────────────────────────
function buildGallery() {
  const wrap = $('polaroids');
  wrap.innerHTML = '';
  POLAROIDS.forEach((p, i) => {
    const div = document.createElement('div');
    div.className = 'polaroid';
    div.style.setProperty('--rot', p.rot);
    const imgHtml = p.photo
      ? `<img src="${p.photo}" alt="${p.label}"/>`
      : `<div class="polaroid-placeholder">foto por añadir</div>`;
    div.innerHTML = `
      <div class="polaroid-img">
        ${imgHtml}
        <span class="polaroid-number">${String(i).padStart(2,'0')}</span>
      </div>
      <div class="polaroid-label">${p.label}</div>
    `;
    div.addEventListener('click', () => fromGallery(p.scene));
    wrap.appendChild(div);
  });
}

// Show gallery (from scene)
function showGallery() {
  // exit current scene
  if (current >= 0) {
    const s = $('s' + current);
    if (s) {
      s.classList.remove('active');
      s.classList.add('exit-left');
      delay(800, () => { s.classList.remove('exit-left'); s.scrollTop = 0; });
    }
    current = -1;
  }

  $('grain').classList.remove('on');
  $('mist').classList.remove('on');
  $('map-bg').classList.remove('on');
  $('progress').classList.remove('on');
  $('back-btn').classList.remove('on');

  const gal = $('gallery');
  gal.style.display = 'flex';
  gal.style.opacity = '0';
  gal.style.transition = 'opacity .8s ease';
  requestAnimationFrame(() => requestAnimationFrame(() => { gal.style.opacity = '1'; }));
}

// Go from gallery to a scene
function fromGallery(idx) {
  const gal = $('gallery');
  gal.style.transition = 'opacity .6s ease';
  gal.style.opacity    = '0';
  delay(650, () => {
    gal.style.display = 'none';
    buildDots();
    go(idx);
  });
}

// ── DOTS ──────────────────────────────────────────────────────────────────────
function buildDots() {
  const prog = $('progress');
  prog.innerHTML = '';
  for (let i = 0; i < TOTAL; i++) {
    const d = document.createElement('div');
    d.className = 'dot';
    d.id = 'dot' + i;
    prog.appendChild(d);
  }
  prog.classList.add('on');
}

function updateDots(idx) {
  for (let i = 0; i < TOTAL; i++) {
    const d = $('dot' + i);
    if (d) d.className = 'dot' + (i === idx ? ' active' : '');
  }
}

// ── CHAPTER SCREEN ────────────────────────────────────────────────────────────
function showChapter(idx, cb) {
  const ch = CHAPS[idx];
  if (!ch) { cb(); return; }
  const cs = $('chap');
  $('chap-n').textContent = ch.n;
  $('chap-t').textContent = ch.t;
  cs.classList.add('on');
  delay(1800, () => { cs.classList.remove('on'); delay(900, cb); });
}

// ── GO TO SCENE ───────────────────────────────────────────────────────────────
function go(idx) {
  if (busy || idx < 0 || idx >= TOTAL) return;
  busy = true;

  showChapter(idx, () => {
    const prev = current >= 0 ? $('s' + current) : null;
    const next = $('s' + idx);
    if (!next) { busy = false; return; }

    const part = next.dataset.part;

    $('grain').classList.toggle('on', part === 'past');
    $('mist').classList.toggle('on',  part === 'future');
    $('map-bg').classList.toggle('on', idx === 3);

    if (prev) {
      prev.classList.remove('active');
      prev.classList.add('exit-left');
      delay(800, () => { prev.classList.remove('exit-left'); prev.scrollTop = 0; });
    }

    next.classList.remove('exit-left', 'active');
    next.scrollTop = 0;
    void next.offsetWidth;

    requestAnimationFrame(() => requestAnimationFrame(() => {
      next.classList.add('active');
      current = idx;
      updateDots(idx);
      animateScene(next, part);
      $('back-btn').classList.add('on');
      delay(900, () => { busy = false; });
    }));
  });
}

// ── ANIMATE SCENE ─────────────────────────────────────────────────────────────
function animateScene(scene, part) {
  const slow = part === 'past' || part === 'future';
  const base = slow ? 400 : 300;
  const step = slow ? 380 : 300;

  const label = qs('.part-label', scene);
  const illus = qs('.illus',      scene);
  const inter = qs('.inter',      scene);
  const cont  = qs('.cont-btn',   scene);

  // animatable: static fragments + charts (not response divs)
  const animatable = qsa('.fragment:not([id^="r"]), .chart-img', scene);

  // reset
  qsa('.fragment', scene).forEach(f => f.classList.remove('on'));
  qsa('.chart-img', scene).forEach(c => c.classList.remove('on'));
  qsa('.typing',   scene).forEach(t => t.classList.remove('on'));
  qsa('[id^="r"]', scene).forEach(r => {
    if (/^r\d/.test(r.id)) {
      r.classList.remove('on');
      if (/^r\d+$/.test(r.id)) r.textContent = '';
      r.style.display = 'none';
    }
  });
  if (label) label.classList.remove('on');
  if (illus) illus.classList.remove('on');
  if (inter) inter.classList.remove('on');
  if (cont)  cont.classList.remove('on');

  // animate
  if (label) delay(200, () => label.classList.add('on'));
  if (illus) delay(500, () => illus.classList.add('on'));

  animatable.forEach((el, i) => delay(base + i * step, () => el.classList.add('on')));

  const after = base + animatable.length * step + 300;

  if (inter) {
    // show interaction — no auto scroll, user scrolls naturally
    delay(after, () => inter.classList.add('on'));
    // cont-btn shown only after user responds (via respond/revealFragments)
  } else if (cont) {
    delay(after, () => cont.classList.add('on'));
  }
}

// ── RESPOND (simple: one response fragment then show cont) ────────────────────
function respond(tyId, rId, text, nextIdx) {
  const ty = $(tyId), r = $(rId);
  if (ty) ty.classList.add('on');
  delay(1700, () => {
    if (ty) ty.classList.remove('on');
    if (r) {
      r.style.display = '';
      r.textContent = text;
      requestAnimationFrame(() => requestAnimationFrame(() => r.classList.add('on')));
    }
    const scene = $('s' + current);
    const cont  = qs('.cont-btn', scene);
    if (cont) {
      cont.onclick = () => go(nextIdx);
      delay(700, () => cont.classList.add('on'));
    }
  });
}

function hideInter(id) { const e=$(id); if(e) e.classList.remove('on'); }
function updateNames() { document.querySelectorAll('.np').forEach(el => { el.textContent = uname || '—'; }); }

// ── S0: NAME ──────────────────────────────────────────────────────────────────
function doName() {
  const v = $('in-name').value.trim();
  if (!v) return;
  uname = v; updateNames(); hideInter('i0');
  const ty = $('ty0'); ty.classList.add('on');
  delay(1700, () => {
    ty.classList.remove('on');
    const si = qs('.scene-inner', $('s0'));
    const rf = document.createElement('div');
    rf.className  = 'fragment italic';
    rf.textContent = uname + '. Bien. No sé por qué pedí eso, supongo que es más raro hablarle a nadie.';
    si.appendChild(rf); void rf.offsetWidth; delay(30, () => rf.classList.add('on'));
    const cb = document.createElement('button');
    cb.className  = 'cont-btn'; cb.textContent = 'continuar';
    cb.addEventListener('click', () => showGallery());
    si.appendChild(cb); delay(700, () => cb.classList.add('on'));
  });
}

// ── S1: HERMANOS ──────────────────────────────────────────────────────────────
function doHermanos(c) {
  hideInter('i1');
  respond('ty1', 'r1',
    c === 'si'
      ? 'Entonces sabés lo que es no estar solo en eso. Yo no sé cómo se siente.'
      : 'Entonces entendés. O tal vez no, porque vos siempre lo supiste y yo solo lo imaginé.',
    2
  );
}

// ── S3: JUEGO ─────────────────────────────────────────────────────────────────
function doJuego() {
  const v = $('in-juego').value.trim(); if (!v) return;
  hideInter('i3');
  const ty = $('ty3'), r = $('r3');
  if (ty) ty.classList.add('on');
  delay(1700, () => {
    if (ty) ty.classList.remove('on');
    if (r) {
      r.style.display = '';
      r.textContent = v + '. Yo jugaba a ladrones y policías, siempre me gustaba ser ladrón. Sentía que era rápido, que era ágil, que nadie podía atraparme.';
      requestAnimationFrame(() => requestAnimationFrame(() => r.classList.add('on')));
    }
    revealFragments(['r3b','r3c','r3d','r3e'], 900, 700, () => {
      const cont = qs('.cont-btn', $('s3'));
      if (cont) { cont.onclick = () => go(4); delay(300, () => cont.classList.add('on')); }
    });
  });
}

// ── S6: CARRERA ───────────────────────────────────────────────────────────────
function doCarrera() {
  const v = $('in-carrera').value.trim(); if (!v) return;
  hideInter('i6');
  const ty = $('ty6'), r = $('r6');
  if (ty) ty.classList.add('on');
  delay(1700, () => {
    if (ty) ty.classList.remove('on');
    if (r) {
      r.style.display = '';
      r.textContent = 'Dicen que los de ' + v + ' saben exactamente por qué eligieron eso.';
      requestAnimationFrame(() => requestAnimationFrame(() => r.classList.add('on')));
    }
    revealFragments(['r6b','r6c','r6d','r6e','r6f'], 900, 700, () => {
      const cont = qs('.cont-btn', $('s6'));
      if (cont) { cont.onclick = () => go(7); delay(300, () => cont.classList.add('on')); }
    });
  });
}

// ── S9: LUGAR ─────────────────────────────────────────────────────────────────
function doLugar() {
  const v = $('in-lugar').value.trim(); if (!v) return;
  hideInter('i9');
  const ty = $('ty9'), r = $('r9');
  if (ty) ty.classList.add('on');
  delay(1700, () => {
    if (ty) ty.classList.remove('on');
    if (r) {
      r.style.display = '';
      r.textContent = 'Yo tengo Chiquimula.';
      requestAnimationFrame(() => requestAnimationFrame(() => r.classList.add('on')));
    }
    revealFragments(['r9b','r9c','r9d'], 900, 600, () => {
      const cont = qs('.cont-btn', $('s9'));
      if (cont) { cont.onclick = () => go(10); delay(300, () => cont.classList.add('on')); }
    });
  });
}

// ── SIMPLE CONTINUES ──────────────────────────────────────────────────────────
const SIMPLE = { c2:3, c4:5, c5:6, c7:8, c8:9, c10:11 };

// ── INIT ──────────────────────────────────────────────────────────────────────
function init() {
  initCursor();
  initGrain();
  initAudio();
  buildGallery();

  // Cover → go directly to scene 0 (name), no gallery in between
  on('cv-btn', () => {
    const cv = $('cover');
    cv.classList.add('out');
    delay(1900, () => {
      cv.style.display = 'none';
      buildDots();
      go(0);
    });
  });

  on('go-name',    doName);
  on('b1-si',      () => doHermanos('si'));
  on('b1-no',      () => doHermanos('no'));
  on('go-juego',   doJuego);
  on('go-carrera', doCarrera);
  on('go-lugar',   doLugar);
  on('back-btn',   showGallery);

  Object.entries(SIMPLE).forEach(([id, target]) => on(id, () => go(target)));

  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const scene = $('s' + current); if (!scene) return;
    const f = qs('input:focus', scene); if (!f) return;
    const map = {
      'in-name':    doName,
      'in-juego':   doJuego,
      'in-carrera': doCarrera,
      'in-lugar':   doLugar,
    };
    map[f.id]?.();
  });
}

document.addEventListener('DOMContentLoaded', init);
