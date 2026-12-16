/* =========================================
   1. Minimalist Analog Clock
   Matches the borderless tick face + cyan second hand.
   CLOCK_MODE options:
     'smooth'    -> real-time clock with fluid sweeping second hand (default)
     'countdown' -> smooth counter-clockwise sweep counting down each minute
     'tick'      -> crisp 1-second mechanical step
   ========================================= */
const CLOCK_MODE = 'smooth';

(function initMinimalClock() {
  const svgNS = 'http://www.w3.org/2000/svg';
  const ticksGroup = document.getElementById('clock-ticks');
  const hourHand = document.getElementById('clock-hour');
  const minuteHand = document.getElementById('clock-minute');
  const secondHand = document.getElementById('clock-second');

  if (!ticksGroup) return;

  // Build 60 markers: cardinal dashes, hour dashes, and subtle minute dots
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
      dot.setAttribute('fill', '#525c66');
      dot.setAttribute('transform', `rotate(${angle} 50 50)`);
      ticksGroup.appendChild(dot);
    }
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

    hourHand.setAttribute('transform', `rotate(${hr * 30} 50 50)`);
    minuteHand.setAttribute('transform', `rotate(${min * 6} 50 50)`);
    secondHand.setAttribute('transform', `rotate(${secDeg} 50 50)`);

    requestAnimationFrame(updateClock);
  }

  requestAnimationFrame(updateClock);
})();

/* =========================================
   2. Hero Slideshow with Live Progress
   ========================================= */
(function initHeroSlideshow() {
  const slides = Array.from(document.querySelectorAll('.slide'));
  const percentEl = document.getElementById('slide-percent');
  const counterEl = document.getElementById('slide-counter');
  const progressBar = document.getElementById('hero-progress-bar');
  const prevBtn = document.getElementById('prev-slide');
  const nextBtn = document.getElementById('next-slide');

  if (!slides.length) return;

  const SLIDE_DURATION = 6500; // ms per slide
  let current = 0;
  let startTime = performance.now();

  function showSlide(index) {
    slides[current].classList.remove('is-active');
    current = (index + slides.length) % slides.length;
    slides[current].classList.add('is-active');
    counterEl.textContent = `Slide ${current + 1} of ${slides.length}`;
    startTime = performance.now();
  }

  function tickProgress(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / SLIDE_DURATION, 1);

    progressBar.style.width = `${(progress * 100).toFixed(1)}%`;
    percentEl.textContent = `${Math.round(progress * 100)}%`;

    if (progress >= 1) {
      showSlide(current + 1);
    }
    requestAnimationFrame(tickProgress);
  }

  prevBtn?.addEventListener('click', () => showSlide(current - 1));
  nextBtn?.addEventListener('click', () => showSlide(current + 1));

  counterEl.textContent = `Slide 1 of ${slides.length}`;
  requestAnimationFrame(tickProgress);
})();

/* =========================================
   3. Project Category Filter
   ========================================= */
(function initProjectFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');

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
})();
