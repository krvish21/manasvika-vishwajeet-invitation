(() => {
  'use strict';

  /* Remove #nl-badge-frame after 250ms */
  setTimeout(() => {
    document.getElementById('nl-badge-frame')?.remove();
  }, 250);
  window.addEventListener('load', () => {
    setTimeout(() => {
      document.getElementById('nl-badge-frame')?.remove();
    }, 250);
  });

  const SLIDES = [
    { id: 'cover',      particleColor: 'rgba(197, 155, 67, 0.55)',  particleShape: 'petal' },
    { id: 'roka',       particleColor: 'rgba(217, 155, 158, 0.65)', particleShape: 'petal' },
    { id: 'mehendi',    particleColor: 'rgba(194, 24, 91, 0.52)',   particleShape: 'leaf'  },
    { id: 'haldi',      particleColor: 'rgba(230, 159, 0, 0.65)',   particleShape: 'petal' },
    { id: 'engagement', particleColor: 'rgba(57, 85, 138, 0.58)',   particleShape: 'star'  },
    { id: 'wedding',    particleColor: 'rgba(158, 42, 43, 0.55)',   particleShape: 'petal' }
  ];

  const sealGate = document.getElementById('seal-gate');
  const unsealBtn = document.getElementById('unseal-btn');
  const suiteShell = document.getElementById('suite-shell');
  const beginBtn = document.getElementById('begin-journey-btn');

  const cards = Array.from(document.querySelectorAll('#cards-stage .suite-card'));
  const dots = Array.from(document.querySelectorAll('.progress-dot'));
  const bgLayers = Array.from(document.querySelectorAll('.stage-bg'));
  const prevBtn = document.getElementById('prev-card-btn');
  const nextBtn = document.getElementById('next-card-btn');
  const cardsStage = document.getElementById('cards-stage');

  let currentIndex = 0;
  let activeSlide = SLIDES[0];

  /* ---------------- Opening Screen ---------------- */
  unsealBtn?.addEventListener('click', () => {
    sealGate.classList.add('is-opened');
    suiteShell.classList.remove('is-locked');
    spawnBurst(window.innerWidth / 2, window.innerHeight / 2, 28);
    preloadBackground(1);
  });

  beginBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    tossAndAdvance(1, 'left');
  });

  function preloadBackground(slideIndex) {
    const slide = SLIDES[(slideIndex + SLIDES.length) % SLIDES.length];
    const bg = bgLayers.find((el) => el.dataset.bg === slide.id);
    if (bg && !bg.src && bg.dataset.src) {
      bg.src = bg.dataset.src;
    }
  }

  /* ---------------- Physical Deck State ---------------- */
  function applyDeckClasses() {
    const len = SLIDES.length;
    const next1 = (currentIndex + 1) % len;
    const next2 = (currentIndex + 2) % len;

    cards.forEach((card, i) => {
      card.classList.remove('is-current', 'is-next-1', 'is-next-2', 'is-dragging');
      card.style.transform = '';
      if (i === currentIndex) card.classList.add('is-current');
      else if (i === next1) card.classList.add('is-next-1');
      else if (i === next2) card.classList.add('is-next-2');
    });

    dots.forEach((dot, i) => dot.classList.toggle('is-active', i === currentIndex));
    bgLayers.forEach((bg) => {
      const isMatch = bg.dataset.bg === activeSlide.id;
      if (isMatch && !bg.src && bg.dataset.src) {
        bg.src = bg.dataset.src;
      }
      bg.classList.toggle('is-active', isMatch);
    });

    preloadBackground(next1);
  }

  function setSlide(index, shouldBurst = true) {
    const safeIndex = (index + SLIDES.length) % SLIDES.length;
    currentIndex = safeIndex;
    activeSlide = SLIDES[safeIndex];
    document.body.dataset.activeTheme = activeSlide.id;
    applyDeckClasses();

    if (shouldBurst) {
      spawnBurst(window.innerWidth / 2, window.innerHeight * 0.42, 16);
    }
  }

  function tossAndAdvance(step, direction = 'left') {
    const leavingCard = cards[currentIndex];
    const leaveClass = direction === 'right' ? 'is-leaving-right' : 'is-leaving-left';
    cardsStage?.classList.add('is-swiping');
    leavingCard.classList.remove('is-current', 'is-dragging');
    leavingCard.style.transform = '';
    leavingCard.classList.add(leaveClass);

    setSlide(currentIndex + step, true);

    setTimeout(() => {
      leavingCard.classList.remove(leaveClass);
      cardsStage?.classList.remove('is-swiping');
    }, 450);
  }

  applyDeckClasses();

  dots.forEach((dot) => {
    dot.addEventListener('click', () => setSlide(Number(dot.dataset.index || 0)));
  });

  prevBtn?.addEventListener('click', () => tossAndAdvance(-1, 'right'));
  nextBtn?.addEventListener('click', () => tossAndAdvance(1, 'left'));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') tossAndAdvance(1, 'left');
    if (e.key === 'ArrowLeft') tossAndAdvance(-1, 'right');
  });

  /* ---------------- Live Finger-Tracking Deck Swipe ---------------- */
  let dragStartX = 0;
  let dragStartY = 0;
  let dragStartTime = 0;
  let isDragging = false;
  let isHorizontalSwipe = null;
  let activeCard = null;

  cardsStage?.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    activeCard = cards[currentIndex];
    if (!activeCard) return;

    isDragging = true;
    isHorizontalSwipe = null;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
    dragStartTime = performance.now();
    activeCard.setPointerCapture?.(e.pointerId);
  });

  cardsStage?.addEventListener('pointermove', (e) => {
    if (!isDragging || !activeCard) return;

    const dx = e.clientX - dragStartX;
    const dy = e.clientY - dragStartY;

    if (isHorizontalSwipe === null) {
      if (Math.abs(dx) > 8 || Math.abs(dy) > 8) {
        isHorizontalSwipe = Math.abs(dx) >= Math.abs(dy);
        if (isHorizontalSwipe) {
          activeCard.classList.add('is-dragging');
          cardsStage?.classList.add('is-swiping');
        } else {
          isDragging = false;
          activeCard = null;
          return;
        }
      } else {
        return;
      }
    }

    const rotate = dx * 0.045;
    const liftY = Math.abs(dx) * 0.06;
    activeCard.style.transform = `translate3d(${dx}px, ${liftY}px, 0) rotate(${rotate}deg)`;
  });

  function finishDrag(e) {
    if (!isDragging || !activeCard) return;
    const dx = e.clientX - dragStartX;
    const elapsed = Math.max(1, performance.now() - dragStartTime);
    const velocity = Math.abs(dx) / elapsed;

    activeCard.classList.remove('is-dragging');
    cardsStage?.classList.remove('is-swiping');

    if (isHorizontalSwipe && (Math.abs(dx) > 72 || (Math.abs(dx) > 32 && velocity > 0.42))) {
      const dir = dx < 0 ? 'left' : 'right';
      const step = dx < 0 ? 1 : -1;
      isDragging = false;
      activeCard = null;
      tossAndAdvance(step, dir);
      return;
    }

    activeCard.style.transform = '';
    isDragging = false;
    activeCard = null;
  }

  cardsStage?.addEventListener('pointerup', finishDrag);
  cardsStage?.addEventListener('pointercancel', finishDrag);

  /* ---------------- 3D Tilt & Gold Foil Sheen (Desktop Hover) ---------------- */
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion) {
    cards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' || isDragging || !card.classList.contains('is-current')) return;
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rotY = (px - 0.5) * 5;
        const rotX = (0.5 - py) * 5;

        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        card.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      });

      card.addEventListener('pointerleave', () => {
        if (!isDragging && card.classList.contains('is-current')) {
          card.style.transform = '';
        }
      });
    });

    document.querySelectorAll('.card-crest').forEach((crest) => {
      crest.addEventListener('click', (e) => {
        e.stopPropagation();
        const rect = crest.getBoundingClientRect();
        spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 22);
      });
    });
  }

  /* ---------------- Ambient Petals, Stars & Celebratory Bursts ---------------- */
  const canvas = document.getElementById('ambient-canvas');
  const ctx = canvas?.getContext('2d');
  const bursts = [];

  function spawnBurst(x, y, count = 18) {
    if (prefersReducedMotion || !canvas) return;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 1.6 + Math.random() * 3.2;
      bursts.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.1,
        r: 2.5 + Math.random() * 3,
        life: 1,
        decay: 0.016 + Math.random() * 0.012,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.08,
        gold: i % 2 === 0,
        shape: activeSlide.particleShape
      });
    }
  }

  function drawParticle(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.globalAlpha = p.life ?? 1;
    ctx.fillStyle = p.gold ? 'rgba(197, 155, 67, 0.52)' : activeSlide.particleColor;

    const shape = p.shape || activeSlide.particleShape;
    if (shape === 'star') {
      ctx.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.lineTo(Math.cos(a) * p.r * 1.4, Math.sin(a) * p.r * 1.4);
        ctx.lineTo(Math.cos(a + Math.PI / 4) * p.r * 0.45, Math.sin(a + Math.PI / 4) * p.r * 0.45);
      }
      ctx.closePath();
      ctx.fill();
    } else if (shape === 'leaf') {
      ctx.beginPath();
      ctx.moveTo(0, -p.r * 1.2);
      ctx.quadraticCurveTo(p.r, 0, 0, p.r * 1.2);
      ctx.quadraticCurveTo(-p.r, 0, 0, -p.r * 1.2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (canvas && ctx && !prefersReducedMotion) {
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const motes = Array.from({ length: 18 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: 2.3 + Math.random() * 3.1,
      vy: 0.24 + Math.random() * 0.34,
      vx: (Math.random() - 0.5) * 0.26,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.018,
      gold: Math.random() > 0.45
    }));

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    function tick() {
      ctx.clearRect(0, 0, width, height);

      for (const m of motes) {
        m.y += m.vy;
        m.x += m.vx + Math.sin(m.angle) * 0.2;
        m.angle += m.spin;

        if (m.y > height + 14) {
          m.y = -14;
          m.x = Math.random() * width;
        }
        drawParticle(m);
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.045;
        b.angle += b.spin;
        b.life -= b.decay;

        if (b.life <= 0) {
          bursts.splice(i, 1);
          continue;
        }
        drawParticle(b);
      }

      requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }
})();
