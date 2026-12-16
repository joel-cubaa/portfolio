/* =========================================
0. Light / Dark Theme Toggle (Auto + Manual Override)
   ========================================= */
function initThemeToggle() {
  const toggleBtn = document.getElementById('theme-toggle');
  const root = document.documentElement;
  const mediaQuery = window.matchMedia('(prefers-color-scheme: light)');

  function readSavedTheme() {
    try {
      const value = localStorage.getItem('theme');
      return value === 'light' || value === 'dark' ? value : null;
    } catch (e) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem('theme', theme);
    } catch (e) {}
  }

  function applyTheme(theme, persist = false) {
    root.setAttribute('data-theme', theme);
    if (persist) {
      saveTheme(theme);
    }

    if (toggleBtn) {
      const isLight = theme === 'light';
      toggleBtn.textContent = isLight ? 'Dark' : 'Light';
      toggleBtn.setAttribute('aria-pressed', String(isLight));
      toggleBtn.setAttribute(
        'aria-label',
        isLight ? 'Switch to dark mode' : 'Switch to light mode'
      );
    }
  }

  const savedTheme = readSavedTheme();
  const initialTheme = savedTheme || (mediaQuery.matches ? 'light' : 'dark');
  applyTheme(initialTheme, false);

  // Follow live OS/browser theme changes unless user manually chose one
  mediaQuery.addEventListener('change', (e) => {
    if (!readSavedTheme()) {
      applyTheme(e.matches ? 'light' : 'dark', false);
    }
  });

  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    applyTheme(current === 'light' ? 'dark' : 'light', true);
  });
}

/* =========================================
1. Minimalist Analog Clock
   CLOCK_MODE options:
     'smooth'    -> real-time clock with fluid sweeping second hand
     'countdown' -> smooth counter-clockwise sweep counting down each minute
     'tick'      -> crisp 1-second mechanical step
   ========================================= */
const CLOCK_MODE = 'smooth';

function initMinimalClock() {
  const svgNS = 'http://www.w3.org/2000/svg';
  const ticksGroup = document.getElementById('clock-ticks');
  const hourHand = document.getElementById('clock-hour');
  const minuteHand = document.getElementById('clock-minute');
  const secondHand = document.getElementById('clock-second');

  if (!ticksGroup || !hourHand || !minuteHand || !secondHand) return;

  // SVG-safe clearing of any existing ticks
  while (ticksGroup.firstChild) {
    ticksGroup.removeChild(ticksGroup.firstChild);
  }

  for (let i = 0; i < 60; i++) {
    const angle = i * 6;
    const isCardinal = i % 15 === 0;
    const isHour = i % 5 === 0;

    if (isCardinal || isHour) {
      const line = document.createElementNS(svgNS, 'line');
      line.setAttribute('x1', '50');
      line.setAttribute('y1', isCardinal ? '4.5' : '5.5');
      line.setAttribute('x2', '50');
      line.setAttribute('y2', isCardinal ? '10.5' : '9.8');
      line.setAttribute('class', isCardinal ? 'clock-tick-cardinal' : 'clock-tick-hour');
      line.setAttribute('stroke', isCardinal ? '#eef1f4' : '#c6cfd7');
      line.setAttribute('stroke-width', isCardinal ? '1.6' : '1.25');
      line.setAttribute('stroke-linecap', 'round');
      line.setAttribute('transform', `rotate(${angle} 50 50)`);
      ticksGroup.appendChild(line);
    } else {
      const dot = document.createElementNS(svgNS, 'circle');
      dot.setAttribute('cx', '50');
      dot.setAttribute('cy', '7.2');
      dot.setAttribute('r', '0.75');
      dot.setAttribute('class', 'clock-tick-dot');
      dot.setAttribute('fill', '#525c66');
      dot.setAttribute('transform', `rotate(${angle} 50 50)`);
      ticksGroup.appendChild(dot);
    }
  }

  // Clear transform attributes/styles so coordinate updates render cleanly
  [hourHand, minuteHand, secondHand].forEach((hand) => {
    hand.removeAttribute('transform');
    hand.style.transform = 'none';
  });

  function setHandPosition(hand, degrees, length) {
    const radians = ((degrees - 90) * Math.PI) / 180;
    const x2 = 50 + length * Math.cos(radians);
    const y2 = 50 + length * Math.sin(radians);
    hand.setAttribute('x2', x2.toFixed(2));
    hand.setAttribute('y2', y2.toFixed(2));
  }

  function updateClock() {
    const now = new Date();
    const ms = now.getMilliseconds();
    const rawSec = now.getSeconds();
    const smoothSec = rawSec + ms / 1000;

    const min = now.getMinutes() + smoothSec / 60;
    const hr = (now.getHours() % 12) + min / 60;

    let secDeg;
    if (CLOCK_MODE === 'countdown') {
      secDeg = -(smoothSec * 6);
    } else if (CLOCK_MODE === 'tick') {
      secDeg = rawSec * 6;
    } else {
      secDeg = smoothSec * 6;
    }

    setHandPosition(hourHand, hr * 30, 23);
    setHandPosition(minuteHand, min * 6, 33);
    setHandPosition(secondHand, secDeg, 37);

    requestAnimationFrame(updateClock);
  }

  updateClock();
}

/* =========================================
2. Hero Slideshow with Live Progress
   ========================================= */
function initHeroSlideshow() {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const percentEl = document.getElementById('slide-percent');
  const counterEl = document.getElementById('slide-counter');
  const progressBar = document.getElementById('hero-progress-bar');
  const prevBtn = document.getElementById('prev-slide');
  const nextBtn = document.getElementById('next-slide');

  if (!slides.length) return;

  const SLIDE_DURATION = 6500;
  let current = 0;
  let startTime = performance.now();

  function showSlide(index) {
    slides[current].classList.remove('is-active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('is-active');
    if (counterEl) {
      counterEl.textContent = `Slide ${current + 1} of ${slides.length}`;
    }
    startTime = performance.now();
  }

  function tickProgress(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / SLIDE_DURATION, 1);

    if (progressBar) {
      progressBar.style.width = `${(progress * 100).toFixed(1)}%`;
    }
    if (percentEl) {
      percentEl.textContent = `${Math.round(progress * 100)}%`;
    }

    if (progress >= 1) {
      showSlide(current + 1);
    }
    requestAnimationFrame(tickProgress);
  }

  prevBtn?.addEventListener('click', () => showSlide(current - 1));
  nextBtn?.addEventListener('click', () => showSlide(current + 1));

  if (counterEl) {
    counterEl.textContent = `Slide 1 of ${slides.length}`;
  }
  requestAnimationFrame(tickProgress);
}

/* =========================================
3. Project Category Filter
   ========================================= */
function initProjectFilters() {
  const buttons = document.querySelectorAll('[data-filter]');
  const cards = document.querySelectorAll('.project-card');
  if (!buttons.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      buttons.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');

      cards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });
}

/* =========================================
4. Field Notes Tabs (All / Galleries / Motion)
   ========================================= */
function initFieldNotesTabs() {
  const tabs = document.querySelectorAll('[data-fn-tab]');
  const panels = document.querySelectorAll('[data-fn-panel]');
  if (!tabs.length || !panels.length) return;

  function setActiveTab(selected) {
    tabs.forEach((tab) => {
      const isMatch = tab.dataset.fnTab === selected;
      tab.classList.toggle('is-active', isMatch);
      tab.setAttribute('aria-selected', String(isMatch));
    });

    panels.forEach((panel) => {
      const show = selected === 'all' || panel.dataset.fnPanel === selected;
      panel.classList.toggle('is-hidden', !show);
      panel.classList.toggle('is-solo', selected !== 'all' && show);
    });
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => setActiveTab(tab.dataset.fnTab));
  });
}

/* =========================================
5. Field Notes Galleries & Lightbox
   Add your own photos by setting src: 'assets/field-notes/photo-01.jpg'
   on any cover or frame below.
   ========================================= */
const FIELD_NOTES_GALLERIES = [
  {
    id: 'urban-light',
    title: 'Urban Light & Facades',
    location: 'City · 2026',
    camera: '35mm Film / 50mm',
    cover: '',
    frames: [
      {
        src: '',
        note: 'Late afternoon shadow geometry across precast concrete louvers.',
        gear: 'Camera Model · 50mm · Portra 400'
      },
      {
        src: '',
        note: 'Corner threshold study at dusk.',
        gear: 'Camera Model · 35mm · HP5 Plus'
      },
      {
        src: '',
        note: 'Vertical circulation and steel stair detailing.',
        gear: 'Camera Model · 50mm · Portra 400'
      }
    ]
  },
  {
    id: 'timber-stone',
    title: 'Timber, Stone & Civic Ground',
    location: 'Location · 2025',
    camera: 'Digital / 35mm',
    cover: '',
    frames: [
      {
        src: '',
        note: 'Joinery and daylight filtering through an interior courtyard.',
        gear: 'Camera Model · 35mm f/2 · ISO 200'
      },
      {
        src: '',
        note: 'Weathered masonry plinth along the public promenade.',
        gear: 'Camera Model · 35mm f/2 · ISO 400'
      }
    ]
  },
  {
    id: 'coastal-edges',
    title: 'Coastal Edges & Infrastructure',
    location: 'Location · 2025',
    camera: 'Medium Format',
    cover: '',
    frames: [
      {
        src: '',
        note: 'Sea wall horizon line under overcast morning fog.',
        gear: 'Camera Model · 80mm · Gold 200'
      },
      {
        src: '',
        note: 'Industrial piers and tidal concrete pilings.',
        gear: 'Camera Model · 80mm · Gold 200'
      }
    ]
  },
  {
    id: 'transit-spaces',
    title: 'Transit & Thresholds',
    location: 'Location · 2024',
    camera: '35mm Film / 28mm',
    cover: '',
    frames: [
      {
        src: '',
        note: 'Vaulted station canopy and morning commuter light.',
        gear: 'Camera Model · 28mm · Tri-X 400'
      },
      {
        src: '',
        note: 'Escalator truss framing the street entrance.',
        gear: 'Camera Model · 28mm · Tri-X 400'
      }
    ]
  },
  {
    id: 'interiors-material',
    title: 'Quiet Interiors',
    location: 'Location · 2024',
    camera: 'Digital / 40mm',
    cover: '',
    frames: [
      {
        src: '',
        note: 'Plaster wall texture catching indirect clerestory light.',
        gear: 'Camera Model · 40mm · ISO 100'
      },
      {
        src: '',
        note: 'Timber reading table and window mullion rhythm.',
        gear: 'Camera Model · 40mm · ISO 250'
      }
    ]
  },
  {
    id: 'vernacular-studies',
    title: 'Vernacular Studies',
    location: 'Location · 2023',
    camera: '35mm Film',
    cover: '',
    frames: [
      {
        src: '',
        note: 'Roof pitch and corrugated metal patina in rural landscape.',
        gear: 'Camera Model · 50mm · Ektar 100'
      },
      {
        src: '',
        note: 'Shaded porch proportions and slatted screens.',
        gear: 'Camera Model · 50mm · Ektar 100'
      }
    ]
  }
];

function initFieldNotes() {
  const grid = document.getElementById('galleries');
  const lightbox = document.getElementById('gallery-lightbox');
  if (!grid || !lightbox) return;

  const titleEl = document.getElementById('lightbox-series-title');
  const counterEl = document.getElementById('lightbox-counter');
  const mediaEl = document.getElementById('lightbox-media');
  const noteEl = document.getElementById('lightbox-note');
  const gearEl = document.getElementById('lightbox-gear');
  const closeBtn = document.getElementById('lightbox-close');
  const prevBtn = document.getElementById('lightbox-prev');
  const nextBtn = document.getElementById('lightbox-next');

  let activeGallery = null;
  let activeFrameIndex = 0;

  FIELD_NOTES_GALLERIES.forEach((gallery) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'gallery-tile';
    tile.dataset.galleryId = gallery.id;

    const coverContent = gallery.cover
      ? `<img src="${gallery.cover}" alt="${gallery.title}">`
      : `<span class="placeholder-tag">4 : 3 SERIES COVER</span>`;

    tile.innerHTML = `
      <div class="gallery-cover">
        ${coverContent}
        <div class="gallery-cover-overlay">
          <span>View Series</span>
          <span>${gallery.frames.length} Frames</span>
        </div>
      </div>
      <div class="gallery-tile-meta">
        <span class="gallery-tile-title">${gallery.title}</span>
        <span class="gallery-tile-count">${String(gallery.frames.length).padStart(2, '0')}</span>
      </div>
      <p class="gallery-tile-sub">${gallery.location} · ${gallery.camera}</p>
    `;

    tile.addEventListener('click', () => openGallery(gallery.id, 0));
    grid.appendChild(tile);
  });

  function renderFrame() {
    if (!activeGallery) return;
    const frame = activeGallery.frames[activeFrameIndex];
    titleEl.textContent = activeGallery.title;
    counterEl.textContent = `${activeFrameIndex + 1} / ${activeGallery.frames.length}`;
    noteEl.textContent = frame.note;
    gearEl.textContent = frame.gear;

    mediaEl.innerHTML = frame.src
      ? `<img src="${frame.src}" alt="${frame.note}">`
      : `<span class="placeholder-tag">${activeGallery.title.toUpperCase()} — FRAME ${activeFrameIndex + 1}</span>`;
  }

  function openGallery(id, startIndex = 0) {
    const found = FIELD_NOTES_GALLERIES.find((g) => g.id === id);
    if (!found) return;
    activeGallery = found;
    activeFrameIndex = startIndex;
    renderFrame();
    lightbox.hidden = false;
    document.body.classList.add('no-scroll');
  }

  function closeGallery() {
    lightbox.hidden = true;
    document.body.classList.remove('no-scroll');
    activeGallery = null;
  }

  function stepFrame(delta) {
    if (!activeGallery) return;
    const len = activeGallery.frames.length;
    activeFrameIndex = (activeFrameIndex + delta + len) % len;
    renderFrame();
  }

  closeBtn.addEventListener('click', closeGallery);
  prevBtn.addEventListener('click', () => stepFrame(-1));
  nextBtn.addEventListener('click', () => stepFrame(1));

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeGallery();
  });

  document.addEventListener('keydown', (e) => {
    if (lightbox.hidden) return;
    if (e.key === 'Escape') closeGallery();
    if (e.key === 'ArrowRight') stepFrame(1);
    if (e.key === 'ArrowLeft') stepFrame(-1);
  });
}

/* =========================================
6. Contact Form Handler
   ========================================= */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const statusEl = document.getElementById('form-status');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    if (form.getAttribute('action')) return;

    e.preventDefault();
    const first = form.first_name.value.trim();
    const last = form.last_name.value.trim();
    const email = form.email.value.trim();
    const subject = form.subject.value.trim() || `Portfolio Inquiry from ${first} ${last}`;
    const message = form.message.value.trim();
    const targetEmail = form.dataset.fallbackEmail || 'hello@example.com';

    const body = `From: ${first} ${last} (${email})\n\n${message}`;
    const mailto = `mailto:${encodeURIComponent(targetEmail)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;
    if (statusEl) {
      statusEl.textContent = 'Opening your email app with your message pre-filled.';
    }
  });
}

/* =========================================
Initialize All Modules Safely
   ========================================= */
function initSite() {
  const modules = [
    initThemeToggle,
    initMinimalClock,
    initHeroSlideshow,
    initProjectFilters,
    initFieldNotesTabs,
    initFieldNotes,
    initContactForm
  ];

  modules.forEach((fn) => {
    try {
      fn();
    } catch (err) {
      console.error(`Error in ${fn.name}:`, err);
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initSite);
} else {
  initSite();
}
