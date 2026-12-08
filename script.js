// Typed.js for Home section — starts as the hero's role line enters
var typed = null;
function startTyped() {
  if (typed || typeof window.Typed !== 'function') return;
  typed = new Typed('.text', {
    strings: ['FullStack Developer', 'Data Analyst', 'Software Engineer'],
    typeSpeed: 100,
    backSpeed: 60,
    backDelay: 1000,
    loop: true
  });
}
setTimeout(startTyped, 750);

// Cursor Glow Effect
const cursorGlow = document.querySelector('.cursor-glow');
document.addEventListener('mousemove', (e) => {
    if (!cursorGlow) return;
    cursorGlow.style.left = e.clientX + 'px';
    cursorGlow.style.top = e.clientY + 'px';
});

// Scroll Reveal with Intersection Observer
const revealElements = document.querySelectorAll('.reveal');

const revealCallback = (entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
        }
    });
};

const revealOptions = {
    threshold: 0.12,
    rootMargin: "0px 0px -40px 0px"
};

const revealObserver = new IntersectionObserver(revealCallback, revealOptions);

revealElements.forEach(el => {
    revealObserver.observe(el);
});

// Split selected headings into word spans for staggered word-by-word reveal
(function initSplitHeadings() {
    const selectors = [
        '.home-content h1',
        '.about-text h2',
        '.projects .sub-title',
        '.education .sub-title'
    ];
    let globalCheck = document.querySelectorAll(selectors.join(','));
    if (!globalCheck.length) return;

    globalCheck.forEach((heading) => {
        if (heading.dataset.splitReady === 'true') return;
        heading.dataset.splitReady = 'true';
        heading.classList.add('has-split-text');

        let wordIndex = 0;
        const nodes = Array.from(heading.childNodes);
        const frag = document.createDocumentFragment();

        nodes.forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                const parts = node.textContent.split(/(\s+)/);
                parts.forEach((part) => {
                    if (!part) return;
                    if (/^\s+$/.test(part)) {
                        frag.appendChild(document.createTextNode(part));
                    } else {
                        const outer = document.createElement('span');
                        outer.className = 'split-word';
                        const inner = document.createElement('span');
                        inner.className = 'split-word-inner';
                        inner.style.setProperty('--word-i', wordIndex++);
                        inner.textContent = part;
                        outer.appendChild(inner);
                        frag.appendChild(outer);
                    }
                });
            } else if (node.nodeType === Node.ELEMENT_NODE) {
                const text = node.textContent.trim();
                if (!text) return;
                const outer = document.createElement('span');
                outer.className = 'split-word';
                const inner = document.createElement('span');
                inner.className = 'split-word-inner';
                inner.style.setProperty('--word-i', wordIndex++);
                const clone = node.cloneNode(true);
                inner.appendChild(clone);
                outer.appendChild(inner);
                frag.appendChild(outer);
            }
        });

        heading.textContent = '';
        heading.appendChild(frag);
    });
})();

// Active Navigation Link Update on Scroll
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.navbar a');

window.addEventListener('scroll', () => {
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (scrollY >= (sectionTop - 200)) {
            current = section.getAttribute('id');
        }
    });

    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href').includes(current)) {
            link.classList.add('active');
        }
    });
});

/* ========================================
   PREMIUM 3D CARD INTERACTION  (main portfolio only)

   Drives every .tilt-card from the data-tilt / data-tilt-max /
   data-tilt-axis / data-tilt-max-glare attributes that index.html already
   declares. It only writes two things:
     1. the card's own perspective/rotate/scale transform, and
     2. the --mx / --my custom properties that position the surface
        highlight (all the visuals live in style.css).
   One rAF loop runs per card and only while that card is being animated.
   Skipped entirely for prefers-reduced-motion and for touch-only pointers.
   The cinematic intro is not touched by any of this.

   Certification cards and project cards are excluded here. A certificate
   flies toward the centre of its grid (initCertFly, below) and a project
   showcase pushes its image plane forward (style.css section 5); neither
   of them tilts, so neither is driven from this engine.
   ======================================== */
(function initTiltCards() {
  const cards = Array.prototype.filter.call(
    document.querySelectorAll('[data-tilt]'),
    function (card) {
      return !card.closest('.cert-container') &&
             !card.closest('.projects-container');
    }
  );
  if (!cards.length) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (reduceMotion.matches || !finePointer.matches) return;

  const EASE = 0.16;        // per-frame approach factor (smooth, no easing lib)
  const REST_SCALE = 1.02;  // gentle hover lift

  cards.forEach(function (card) {
    const maxTilt = parseFloat(card.getAttribute('data-tilt-max')) || 7;
    const axis = card.getAttribute('data-tilt-axis') || 'both';
    const rotateXOnly = axis === 'x';  // data-tilt-axis="x"  -> rotateX only
    const rotateYOnly = axis === 'y';  // data-tilt-axis="y"  -> rotateY only

    let rect = null;
    let raf = null;
    let active = false;
    let targetX = 0, targetY = 0;   // desired rotation
    let currentX = 0, currentY = 0; // rendered rotation
    let scale = 1, targetScale = 1;

    function paint() {
      currentX += (targetX - currentX) * EASE;
      currentY += (targetY - currentY) * EASE;
      scale += (targetScale - scale) * EASE;

      const settledX = Math.abs(targetX - currentX) < 0.02;
      const settledY = Math.abs(targetY - currentY) < 0.02;
      const settledS = Math.abs(targetScale - scale) < 0.002;
      if (settledX) currentX = targetX;
      if (settledY) currentY = targetY;
      if (settledS) scale = targetScale;

      card.style.transform =
        'perspective(1000px) ' +
        'rotateX(' + currentX.toFixed(3) + 'deg) rotateY(' +
        currentY.toFixed(3) + 'deg) scale3d(' + scale.toFixed(4) + ',' + scale.toFixed(4) + ',1)';

      if (settledX && settledY && settledS && !active) {
        card.classList.remove('is-tilting');
        card.style.transform = '';
        raf = null;
        return;
      }
      raf = requestAnimationFrame(paint);
    }

    function run() {
      if (raf === null) raf = requestAnimationFrame(paint);
    }

    function onEnter(e) {
      if (e.pointerType === 'touch') return;
      rect = card.getBoundingClientRect();
      active = true;
      targetScale = REST_SCALE;
      card.classList.add('is-tilting');
      onMove(e);
    }

    function onMove(e) {
      if (!active || !rect || !rect.width) return;

      const px = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      const py = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));

      card.style.setProperty('--mx', (px * 100).toFixed(2) + '%');
      card.style.setProperty('--my', (py * 100).toFixed(2) + '%');

      const dx = (px - 0.5) * 2;  // -1 .. 1
      const dy = (py - 0.5) * 2;

      targetY = rotateXOnly ? 0 : dx * maxTilt;
      targetX = rotateYOnly ? 0 : -dy * maxTilt;
      run();
    }

    function onLeave() {
      active = false;
      targetX = 0;
      targetY = 0;
      targetScale = 1;
      run();
    }

    card.addEventListener('pointerenter', onEnter, { passive: true });
    card.addEventListener('pointermove', onMove, { passive: true });
    card.addEventListener('pointerleave', onLeave, { passive: true });
  });
})();

/* ========================================
   CERTIFICATION FOCUS FLY  (certifications only)

   One interaction no other card in the site has. Hovering a certification
   card brings it forward toward the viewer AND slides it toward the
   horizontal centre of the grid, so a card on the left flies in from the
   left, a card on the right flies in from the right and a card already on
   the centre line simply comes straight forward — the certificate is
   lifted off the grid and held up in front of you.

   The travel is derived from the card's live position inside the grid at
   the moment of hover, so nothing is hard-coded and the effect re-derives
   itself when the grid reflows from three columns to two to one.

   Hover is tracked on the container and hit-tested against the cards'
   LAYOUT boxes (offsetLeft / offsetTop are immune to transforms). A card
   that slides out from under the cursor would otherwise drop :hover the
   instant it moved and flicker back and forth; testing the original
   footprint keeps the card forward until the pointer genuinely leaves it.
   Skipped for prefers-reduced-motion and for touch-only pointers.

   The card does NOT rotate. The fly-forward toward the grid centre and the
   viewer is the only transform this interaction ever writes — there is no
   pointer-driven rotateX/rotateY and no second animation competing with the
   movement.
   ======================================== */
(function initCertFly() {
  const container = document.querySelector('.cert-container');
  if (!container) return;

  const cards = Array.prototype.slice.call(
    container.querySelectorAll('[data-tilt]')
  );
  if (!cards.length) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  if (reduceMotion.matches || !finePointer.matches) return;

  const EASE = 0.16;    // per-frame approach factor (smooth settle, no easing lib)
  const SCALE = 1.05;   // extra size on top of the perspective growth
  const FACTOR = 0.42;  // how much of the run to the grid centre is travelled
  const MAX_FLY = 150;  // px cap, so a very wide grid cannot throw a card away

  // Signed horizontal distance from the card's centre to the grid's centre,
  // in untransformed layout coordinates: positive => the card sits left of
  // centre and therefore flies to the right.
  function runToCentre(card) {
    return container.clientWidth / 2 - (card.offsetLeft + card.offsetWidth / 2);
  }

  function makeEngine(card) {
    const depth = parseFloat(card.getAttribute('data-tilt-lift')) || 90;
    let raf = null;
    let focused = false;
    let scale = 1, targetScale = 1;
    let z = 0, targetZ = 0;
    let fly = 0, targetFly = 0;

    function frame() {
      scale += (targetScale - scale) * EASE;
      z += (targetZ - z) * EASE;
      fly += (targetFly - fly) * EASE;

      const settledS = Math.abs(targetScale - scale) < 0.002;
      const settledZ = Math.abs(targetZ - z) < 0.5;
      const settledF = Math.abs(targetFly - fly) < 0.5;
      if (settledS) scale = targetScale;
      if (settledZ) z = targetZ;
      if (settledF) fly = targetFly;

      // One transform, one gesture. Order matters: the slide toward the grid
      // centre happens on the surface plane, then the card is pushed along
      // the view axis so it genuinely travels toward the viewer. No rotation
      // term is written, so nothing here can change the card's angle.
      card.style.transform =
        'perspective(1000px) ' +
        'translate3d(' + fly.toFixed(2) + 'px, 0px, 0px) ' +
        'translateZ(' + z.toFixed(2) + 'px) ' +
        'scale3d(' + scale.toFixed(4) + ',' + scale.toFixed(4) + ',1)';

      if (settledS && settledZ && settledF && !focused) {
        card.classList.remove('is-tilting');
        card.style.transform = '';
        raf = null;
        return;
      }
      raf = requestAnimationFrame(frame);
    }

    function run() {
      if (raf === null) raf = requestAnimationFrame(frame);
    }

    return {
      focus: function () {
        if (focused) return;
        focused = true;
        targetScale = SCALE;
        targetZ = depth;
        targetFly = Math.max(
          -MAX_FLY,
          Math.min(MAX_FLY, runToCentre(card) * FACTOR)
        );
        card.classList.add('is-tilting');
        run();
      },
      rest: function () {
        focused = false;
        targetScale = 1;
        targetZ = 0;
        targetFly = 0;
        run();
      }
    };
  }

  const engines = new Map();
  cards.forEach(function (card) {
    engines.set(card, makeEngine(card));
  });

  let activeCard = null;

  // Which card owns this pointer position — judged against the cards' layout
  // boxes, never their transformed rendering.
  function cardAt(x, y) {
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      if (
        x >= c.offsetLeft && x <= c.offsetLeft + c.offsetWidth &&
        y >= c.offsetTop && y <= c.offsetTop + c.offsetHeight
      ) {
        return c;
      }
    }
    return null;
  }

  container.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    const box = container.getBoundingClientRect();
    const hit = cardAt(
      e.clientX - box.left - container.clientLeft,
      e.clientY - box.top - container.clientTop
    );
    if (hit !== activeCard) {
      if (activeCard) engines.get(activeCard).rest();
      activeCard = hit;
    }
    if (hit) engines.get(hit).focus();
  }, { passive: true });

  function release() {
    if (activeCard) {
      engines.get(activeCard).rest();
      activeCard = null;
    }
  }
  container.addEventListener('pointerleave', release, { passive: true });
  container.addEventListener('pointercancel', release, { passive: true });
})();

/* ------------------------------------------------------------------
   Background video resilience (the fixed non-hero layer in index.html)
   - Chromium can hold `autoplay` until a user gesture or until the
     element is attached late, so an explicit play() is attempted once
     the metadata is ready and again on the first pointer interaction.
   - If playback is blocked or the file fails to load/decode, the error
     handler hides the <video> and the layer's static dark gradient
     (its built-in fallback) stays on screen — no broken frame, no
     console spam loop.
   - The tab-hidden pause is a pure battery/CPU win; the video resumes
     with the same muted loop when the tab returns.
   ------------------------------------------------------------------ */
(function initSiteVideo() {
  const layer = document.querySelector('.site-video-bg');
  const video = layer && layer.querySelector('.site-video-bg__video');
  if (!video) return;

  const hideBroken = () => { video.style.display = 'none'; };

  // No movement at all when the user asked for reduced motion: the CSS
  // hides the element, but stop it here too so it never decodes frames.
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const applyMotionPreference = () => {
    if (motionQuery.matches) {
      video.pause();
      video.removeAttribute('autoplay');
    } else {
      video.setAttribute('autoplay', '');
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  };

  video.addEventListener('error', hideBroken);
  video.addEventListener('loadedmetadata', () => {
    const p = video.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  });

  // Second chance on the first gesture, for browsers that ignore
  // programmatic muted autoplay until interaction.
  const nudge = () => {
    if (video.paused && !motionQuery.matches) {
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  };
  window.addEventListener('pointerdown', nudge, { once: true, passive: true });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      video.pause();
    } else if (!motionQuery.matches && video.style.display !== 'none') {
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  });

  if (typeof motionQuery.addEventListener === 'function') {
    motionQuery.addEventListener('change', applyMotionPreference);
  }
  applyMotionPreference();
})();

/* ======================================================================
   ABOUT STATISTICS — Animated number counting with coordinated timings
   ====================================================================== */
(function initAboutStatsCounter() {
  const aboutSection = document.getElementById('about');
  const counters = document.querySelectorAll('.about-stat-card .stat-number');
  if (!aboutSection || !counters.length) return;

  const reduceMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const CARD_TIMINGS = [
    { delay: 120, duration: 1050 },
    { delay: 240, duration: 1350 },
    { delay: 360, duration: 1200 },
    { delay: 480, duration: 1100 }
  ];

  function formatValue(el, current) {
    const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    const pad = parseInt(el.getAttribute('data-pad') || '0', 10);
    const suffix = el.getAttribute('data-suffix') || '';
    const unit = el.getAttribute('data-unit') || '';

    let text;
    if (decimals > 0) {
      text = current.toFixed(decimals);
    } else {
      text = String(Math.round(current));
      if (pad > 0) text = text.padStart(pad, '0');
    }

    if (unit) {
      el.innerHTML = text + ' <small class="stat-unit">' + unit + '</small>';
    } else {
      el.textContent = text + suffix;
    }
  }

  function animateCounter(el, index) {
    const target = parseFloat(el.getAttribute('data-target') || '0');
    if (reduceMotion) {
      formatValue(el, target);
      return;
    }

    const timing = CARD_TIMINGS[index] || { delay: index * 120, duration: 1150 };
    formatValue(el, 0);

    setTimeout(() => {
      const start = performance.now();
      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / timing.duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        formatValue(el, target * eased);

        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          formatValue(el, target);
        }
      }
      requestAnimationFrame(tick);
    }, timing.delay);
  }

  let hasAnimated = false;
  function runAllCounters() {
    if (hasAnimated) return;
    hasAnimated = true;
    counters.forEach((el, idx) => animateCounter(el, idx));
  }

  if (reduceMotion) {
    runAllCounters();
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          runAllCounters();
          observer.disconnect();
        }
      });
    },
    { threshold: 0.2, rootMargin: '0px 0px -40px 0px' }
  );

  observer.observe(aboutSection);
})();
