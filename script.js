/* ============================================================
   ARSH PORTFOLIO — script.js
   Three.js · Custom Shaders · Particle Systems · GSAP-style Animations
   ============================================================ */

'use strict';

/* ---- Global State ---- */
const mouse = { x: 0, y: 0, nx: 0, ny: 0 };
let scrollY = 0;
let loaderDone = false;
const RAF = { ids: [] };

/* ============================================================
   UTILITY
   ============================================================ */
const lerp  = (a, b, t) => a + (b - a) * t;
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const map   = (v, a, b, c, d) => c + ((v - a) / (b - a)) * (d - c);
const rand  = (a, b) => Math.random() * (b - a) + a;
const randInt = (a, b) => Math.floor(rand(a, b + 1));

/* ============================================================
   LOADER
   ============================================================ */
(function initLoader() {
  const bar  = document.getElementById('loader-bar');
  const pct  = document.getElementById('loader-pct');
  const el   = document.getElementById('loader');
  let progress = 0;
  const targetProgress = { value: 0 };

  // Simulate loading
  const steps = [10, 30, 55, 70, 85, 95, 100];
  let stepIdx = 0;

  function advanceStep() {
    if (stepIdx < steps.length) {
      targetProgress.value = steps[stepIdx++];
      setTimeout(advanceStep, rand(200, 500));
    }
  }

  advanceStep();

  function updateLoader() {
    progress = lerp(progress, targetProgress.value, 0.07);
    const pctVal = Math.floor(progress);
    if (bar) bar.style.width = progress + '%';
    if (pct) pct.textContent = pctVal + '%';

    if (progress >= 99.5) {
      setTimeout(() => {
        el.classList.add('hidden');
        loaderDone = true;
        startHeroAnimations();
      }, 400);
      return;
    }
    requestAnimationFrame(updateLoader);
  }

  requestAnimationFrame(updateLoader);
})();

/* ============================================================
   CURSOR
   ============================================================ */
(function initCursor() {
  const glow = document.getElementById('cursor-glow');
  const dot  = document.getElementById('cursor-dot');
  let cx = 0, cy = 0, gx = 0, gy = 0;

  document.addEventListener('mousemove', e => {
    cx = e.clientX; cy = e.clientY;
    mouse.x  = e.clientX;
    mouse.y  = e.clientY;
    mouse.nx = (e.clientX / window.innerWidth)  * 2 - 1;
    mouse.ny = (e.clientY / window.innerHeight) * 2 - 1;
  });

  // Hover detection
  document.querySelectorAll('a, button, .project-card, .contact-card, .filter-btn, .tech-tag, .skill-category').forEach(el => {
    el.addEventListener('mouseenter', () => dot.classList.add('hovered'));
    el.addEventListener('mouseleave', () => dot.classList.remove('hovered'));
  });

  function animateCursor() {
    gx = lerp(gx, cx, 0.08);
    gy = lerp(gy, cy, 0.08);
    if (dot)  { dot.style.left  = cx + 'px'; dot.style.top  = cy + 'px'; }
    if (glow) { glow.style.left = gx + 'px'; glow.style.top = gy + 'px'; }
    requestAnimationFrame(animateCursor);
  }
  animateCursor();
})();

/* ============================================================
   NAVBAR
   ============================================================ */
(function initNavbar() {
  const nav       = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mobileMenu= document.getElementById('mobile-menu');
  const links     = document.querySelectorAll('.nav-link');
  let menuOpen    = false;

  window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
    if (scrollY > 60) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');

    // Scroll-top button
    const btn = document.getElementById('scroll-top-btn');
    if (btn) {
      if (scrollY > 400) btn.classList.add('visible');
      else btn.classList.remove('visible');
    }

    updateActiveNavLink();
  }, { passive: true });

  hamburger.addEventListener('click', () => {
    menuOpen = !menuOpen;
    mobileMenu.classList.toggle('open', menuOpen);
    // Animate hamburger
    const spans = hamburger.querySelectorAll('span');
    if (menuOpen) {
      spans[0].style.transform = 'translateY(7px) rotate(45deg)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'translateY(-7px) rotate(-45deg)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });

  // Close mobile menu on link click
  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', () => {
      menuOpen = false;
      mobileMenu.classList.remove('open');
      const spans = hamburger.querySelectorAll('span');
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });

  function updateActiveNavLink() {
    const sections = ['home', 'about', 'skills', 'projects', 'contact'];
    let current = 'home';
    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top < window.innerHeight / 2) current = id;
    });
    links.forEach(l => {
      l.classList.toggle('active', l.dataset.section === current);
    });
  }

  // Smooth scroll for all anchor links
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
})();

/* ============================================================
   TYPEWRITER
   ============================================================ */
(function initTypewriter() {
  const el    = document.getElementById('type-target');
  if (!el) return;
  const words = [
    'immersive 3D worlds.',
    'pixel-perfect UIs.',
    'stunning animations.',
    'dynamic web apps.',
    'beautiful experiences.',
  ];
  let wIdx = 0, cIdx = 0, deleting = false, paused = false;

  function tick() {
    const word = words[wIdx];
    if (!deleting) {
      el.textContent = word.slice(0, ++cIdx);
      if (cIdx === word.length) { deleting = true; paused = true; setTimeout(() => { paused = false; }, 1800); }
    } else {
      el.textContent = word.slice(0, --cIdx);
      if (cIdx === 0) { deleting = false; wIdx = (wIdx + 1) % words.length; }
    }
    if (!paused) setTimeout(tick, deleting ? 55 : 95);
    else setTimeout(tick, 1800);
  }

  setTimeout(tick, 1200);
})();

/* ============================================================
   COUNTER ANIMATION
   ============================================================ */
function animateCounters() {
  document.querySelectorAll('.stat-num[data-count]').forEach(el => {
    const target = parseInt(el.dataset.count);
    let current  = 0;
    const step   = target / 60;
    const timer  = setInterval(() => {
      current += step;
      if (current >= target) { el.textContent = target; clearInterval(timer); }
      else el.textContent = Math.floor(current);
    }, 25);
  });
}

/* ============================================================
   SCROLL REVEAL
   ============================================================ */
(function initReveal() {
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        const delay = e.target.dataset.delay || 0;
        setTimeout(() => e.target.classList.add('in-view'), parseInt(delay));
      }
    });
  }, { threshold: 0.1 });

  // Add reveal classes
  document.querySelectorAll('.section-header, .about-grid > *, .skill-category, .project-card, .contact-card, .contact-form, .hero-badge, .hero-stats').forEach((el, i) => {
    el.classList.add('reveal');
    if (!el.dataset.delay) el.dataset.delay = (i % 4) * 80;
    io.observe(el);
  });

  document.querySelectorAll('.about-visual').forEach(el => {
    el.classList.add('reveal-left');
    io.observe(el);
  });

  document.querySelectorAll('.about-content').forEach(el => {
    el.classList.add('reveal-right');
    io.observe(el);
  });
})();

/* ============================================================
   SKILL BAR ANIMATION
   ============================================================ */
(function initSkillBars() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.querySelectorAll('.skill-fill').forEach((bar, i) => {
          const pct = bar.dataset.pct;
          setTimeout(() => { bar.style.width = pct + '%'; }, i * 150);
        });
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.skill-category').forEach(el => io.observe(el));
})();

/* ============================================================
   3D CARD TILT (About Card)
   ============================================================ */
(function initCardTilt() {
  const card = document.getElementById('about-card');
  if (!card) return;
  const wrap = card.parentElement;

  wrap.addEventListener('mousemove', e => {
    const rect = wrap.getBoundingClientRect();
    const rx = ((e.clientY - rect.top)  / rect.height - 0.5) * -20;
    const ry = ((e.clientX - rect.left) / rect.width  - 0.5) *  20;
    card.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.02)`;
    card.style.transition = 'transform 0.05s ease';
  });

  wrap.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) scale(1)';
    card.style.transition = 'transform 0.5s ease';
  });
})();

/* ============================================================
   PROJECT FILTERS
   ============================================================ */
(function initFilters() {
  const btns  = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      cards.forEach(card => {
        const show = filter === 'all' || card.dataset.cat === filter;
        card.style.transition = 'opacity 0.3s, transform 0.3s';
        if (show) {
          card.style.opacity   = '1';
          card.style.transform = '';
          card.classList.remove('hidden');
        } else {
          card.style.opacity   = '0';
          card.style.transform = 'scale(0.95)';
          setTimeout(() => { if (!show) card.classList.add('hidden'); }, 310);
        }
      });
    });
  });
})();

/* ============================================================
   PROJECT MODAL
   ============================================================ */
const projectData = [
  {
    title: 'Galaxy Visualizer',
    tags: ['Three.js', 'WebGL', 'GLSL', 'Canvas'],
    desc: 'An interactive 3D galaxy simulation built with Three.js and custom GLSL shaders. Features 100,000+ animated particles with realistic physics, dynamic camera controls, and nebula effects powered by procedural noise functions.',
    features: ['100k+ particle system with GPU instancing', 'Custom GLSL vertex & fragment shaders', 'Real-time physics simulation', 'Interactive mouse-driven camera', 'Procedural nebula generation'],
    color: '#a78bfa',
  },
  {
    title: 'NexaStore Platform',
    tags: ['React', 'Node.js', 'MongoDB', 'Three.js'],
    desc: 'Full-featured e-commerce platform with real-time inventory management, 3D product previews using Three.js, AI-powered product recommendations, Stripe payments, and a live admin dashboard.',
    features: ['3D product preview with model upload', 'AI recommendation engine (TensorFlow.js)', 'Real-time inventory via WebSockets', 'Stripe + PayPal payment integration', 'Admin analytics dashboard'],
    color: '#06b6d4',
  },
  {
    title: 'Lumina Design System',
    tags: ['Figma', 'React', 'Storybook', 'CSS'],
    desc: 'Enterprise-grade design system with 200+ accessible components, dark/light theme tokens, animation library, and full Figma-to-code pipeline. Used by 3 production apps.',
    features: ['200+ React components', 'Full WCAG 2.1 AA compliance', 'Design token pipeline (Figma → CSS)', 'Storybook documentation site', 'Dark / Light / HC themes'],
    color: '#f472b6',
  },
  {
    title: 'Morpheus UI Kit',
    tags: ['Three.js', 'React', 'GSAP', 'WebGL'],
    desc: 'Futuristic UI kit with fluid morphing animations, 3D depth-of-field effects, and procedural generative art backgrounds. Ships as an npm package with React hooks.',
    features: ['Morphing geometry animations', 'Procedural generative art system', '3D depth-of-field effects', 'React hooks API', 'npm package with TypeScript types'],
    color: '#fbbf24',
  },
  {
    title: 'DevFlow Dashboard',
    tags: ['Next.js', 'Prisma', 'PostgreSQL', 'Auth.js'],
    desc: 'Real-time developer productivity dashboard with live code analytics, GitHub integration, team collaboration features, sprint management, and burndown charts.',
    features: ['GitHub / GitLab OAuth integration', 'Real-time commit analytics', 'Team velocity burndown charts', 'Sprint planning & retrospectives', 'Slack & Discord notifications'],
    color: '#34d399',
  },
  {
    title: 'ArtBoard Infinite',
    tags: ['Canvas API', 'WebSocket', 'Node.js', 'SVG'],
    desc: 'Infinite collaborative canvas inspired by Figma & Miro. Features real-time multi-user collaboration, vector drawing tools, AI design suggestions, and cloud save with version history.',
    features: ['Real-time sync via WebSockets', 'Infinite pan & zoom canvas', 'Vector drawing toolset', 'AI design suggestion sidebar', 'Version history & cloud save'],
    color: '#60a5fa',
  },
];

let modalScene, modalCamera, modalRenderer, modalAnimId;

window.showProjectModal = function(idx) {
  const data     = projectData[idx];
  const overlay  = document.getElementById('modal-overlay');
  const title    = document.getElementById('modal-title');
  const desc     = document.getElementById('modal-desc');
  const tagsEl   = document.getElementById('modal-tags');
  const features = document.getElementById('modal-features');

  title.textContent  = data.title;
  desc.textContent   = data.desc;
  tagsEl.innerHTML   = data.tags.map(t => `<span class="proj-tag">${t}</span>`).join('');
  features.innerHTML = data.features.map(f => `<div class="modal-feature-item"><div class="modal-feature-dot"></div>${f}</div>`).join('');

  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';

  // Init modal mini-scene
  initModalScene(data.color);
};

window.closeModal = function() {
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.remove('open');
  document.body.style.overflow = '';
  if (modalAnimId) cancelAnimationFrame(modalAnimId);
  if (modalRenderer) { modalRenderer.dispose(); modalRenderer = null; }
};

function initModalScene(color) {
  const canvas = document.getElementById('modal-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  if (modalRenderer) { modalRenderer.dispose(); modalRenderer = null; }
  if (modalAnimId) cancelAnimationFrame(modalAnimId);

  modalScene    = new THREE.Scene();
  modalCamera   = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  modalCamera.position.set(0, 0, 5);
  modalRenderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  modalRenderer.setSize(canvas.clientWidth, canvas.clientHeight);
  modalRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const col = new THREE.Color(color);

  // Floating torus knot
  const geo  = new THREE.TorusKnotGeometry(1.2, 0.38, 180, 32, 2, 3);
  const mat  = new THREE.MeshNormalMaterial({ wireframe: false });
  const mesh = new THREE.Mesh(geo, mat);
  modalScene.add(mesh);

  // Particles
  const pGeo = new THREE.BufferGeometry();
  const pPos = [];
  for (let i = 0; i < 600; i++) {
    pPos.push(rand(-5, 5), rand(-3, 3), rand(-5, 5));
  }
  pGeo.setAttribute('position', new THREE.Float32BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: col, size: 0.04, transparent: true, opacity: 0.7 });
  modalScene.add(new THREE.Points(pGeo, pMat));

  // Ambient + directional light
  modalScene.add(new THREE.AmbientLight(0xffffff, 0.5));
  const dl = new THREE.DirectionalLight(col, 2);
  dl.position.set(3, 3, 3);
  modalScene.add(dl);

  function animate() {
    modalAnimId = requestAnimationFrame(animate);
    mesh.rotation.x += 0.006;
    mesh.rotation.y += 0.009;
    modalRenderer.render(modalScene, modalCamera);
  }
  animate();
}

/* ============================================================
   HERO CANVAS — Space Portfolio Background
   Deep indigo void · Dense star field · Glowing purple nebula halo
   ============================================================ */
function initHeroCanvas() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const W = window.innerWidth, H = window.innerHeight;
  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 1000);
  camera.position.set(0, 0, 1);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setSize(W, H);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  // Deep indigo space background — same vibe as sanidhyy/space-portfolio
  renderer.setClearColor(0x030014, 1);

  /* --------------------------------------------------
     1.  STAR FIELD  — 12,000 stars, mostly white/blue-white
     -------------------------------------------------- */
  const STARS = 12000;
  const starPos   = new Float32Array(STARS * 3);
  const starColor = new Float32Array(STARS * 3);

  // Colour variants: white, warm-white, blue-white, faint purple
  const starPalette = [
    new THREE.Color(1.0,  1.0,  1.0),   // pure white
    new THREE.Color(0.85, 0.9,  1.0),   // blue-white
    new THREE.Color(0.9,  0.85, 1.0),   // purple-white
    new THREE.Color(0.7,  0.75, 1.0),   // cool blue
    new THREE.Color(1.0,  0.95, 0.88),  // warm white
  ];

  for (let i = 0; i < STARS; i++) {
    // Spread stars in a wide flat slab — sky-like, NOT spherical
    const x = rand(-8, 8);
    const y = rand(-5, 5);
    const z = rand(-10, -0.5);
    starPos[i * 3]     = x;
    starPos[i * 3 + 1] = y;
    starPos[i * 3 + 2] = z;

    const c = starPalette[i % starPalette.length];
    // Dim stars slightly at random for depth
    const brightness = rand(0.4, 1.0);
    starColor[i * 3]     = c.r * brightness;
    starColor[i * 3 + 1] = c.g * brightness;
    starColor[i * 3 + 2] = c.b * brightness;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  starGeo.setAttribute('color',    new THREE.Float32BufferAttribute(starColor, 3));

  const starMat = new THREE.PointsMaterial({
    size:           0.018,
    vertexColors:   true,
    transparent:    true,
    opacity:        0.92,
    sizeAttenuation:true,
    blending:       THREE.AdditiveBlending,
    depthWrite:     false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  /* --------------------------------------------------
     2.  NEBULA HALO RING  — the iconic glowing ring at the top
         Built with multiple stacked torus + sprite-like planes
     -------------------------------------------------- */
  const haloGroup = new THREE.Group();
  // Position ring at upper-centre, slightly behind
  haloGroup.position.set(0.15, 1.6, -3.5);
  haloGroup.rotation.x = Math.PI * 0.08; // slight tilt toward viewer
  scene.add(haloGroup);

  // Core bright ring
  const coreRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.06, 32, 180),
    new THREE.MeshBasicMaterial({
      color: 0xd8b4fe,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  haloGroup.add(coreRing);

  // Inner bright hot-spot (white-purple core)
  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.72, 0.02, 32, 180),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  haloGroup.add(innerRing);

  // Glow halos — progressively larger, more transparent
  const haloRings = [
    { r: 0.74, tube: 0.14, opacity: 0.30, color: 0xb57bee },
    { r: 0.76, tube: 0.26, opacity: 0.18, color: 0x9f52e8 },
    { r: 0.78, tube: 0.42, opacity: 0.10, color: 0x7c3aed },
    { r: 0.80, tube: 0.65, opacity: 0.06, color: 0x5b21b6 },
    { r: 0.85, tube: 1.00, opacity: 0.03, color: 0x4c1d95 },
    { r: 0.90, tube: 1.50, opacity: 0.015, color: 0x3b0764 },
  ];
  haloRings.forEach(({ r, tube, opacity, color }) => {
    const m = new THREE.Mesh(
      new THREE.TorusGeometry(r, tube, 16, 120),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    haloGroup.add(m);
  });

  // Bottom lens-flare arc (the bright bottom arc in the reference)
  const arcGeo = new THREE.TorusGeometry(0.72, 0.055, 16, 180, Math.PI * 0.7);
  const arcMat = new THREE.MeshBasicMaterial({
    color: 0xf5d0fe,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const arc = new THREE.Mesh(arcGeo, arcMat);
  arc.rotation.z = Math.PI * 0.65;
  haloGroup.add(arc);

  /* --------------------------------------------------
     3.  RADIAL PURPLE NEBULA GLOW — large soft disc
         behind the halo, lights up the sky
     -------------------------------------------------- */
  // We fake a soft round glowing disc with a flat circle + additive blend
  const glowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(3.2, 64),
    new THREE.MeshBasicMaterial({
      color: 0x4a0d96,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  glowDisc.position.set(0.15, 1.6, -4.0);
  scene.add(glowDisc);

  // Second tighter glow
  const glowDisc2 = new THREE.Mesh(
    new THREE.CircleGeometry(1.6, 64),
    new THREE.MeshBasicMaterial({
      color: 0x7c3aed,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  glowDisc2.position.set(0.15, 1.6, -3.8);
  scene.add(glowDisc2);

  // Tight bright center glow
  const glowCenter = new THREE.Mesh(
    new THREE.CircleGeometry(0.55, 64),
    new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  glowCenter.position.set(0.15, 1.6, -3.6);
  scene.add(glowCenter);

  /* --------------------------------------------------
     4.  SUBTLE NEBULA DUST CLOUD — purple/violet wisps
     -------------------------------------------------- */
  const DUST = 3000;
  const dustPos = new Float32Array(DUST * 3);
  const dustCol = new Float32Array(DUST * 3);
  const dustPalette = [
    new THREE.Color(0.55, 0.20, 0.90),  // vivid purple
    new THREE.Color(0.40, 0.10, 0.75),  // deep violet
    new THREE.Color(0.70, 0.30, 1.00),  // lavender
    new THREE.Color(0.30, 0.05, 0.60),  // dark indigo
  ];
  for (let i = 0; i < DUST; i++) {
    // Concentrate dust near the halo
    const ang = rand(0, Math.PI * 2);
    const rad = rand(0.1, 3.5);
    dustPos[i * 3]     = Math.cos(ang) * rad * rand(0.6, 1.4) + 0.15;
    dustPos[i * 3 + 1] = Math.sin(ang) * rad * rand(0.3, 0.7) + 1.6;
    dustPos[i * 3 + 2] = rand(-5.5, -2.5);
    const c = dustPalette[i % dustPalette.length];
    const br = rand(0.25, 0.85);
    dustCol[i * 3]     = c.r * br;
    dustCol[i * 3 + 1] = c.g * br;
    dustCol[i * 3 + 2] = c.b * br;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.Float32BufferAttribute(dustPos, 3));
  dustGeo.setAttribute('color',    new THREE.Float32BufferAttribute(dustCol, 3));
  const dustMat = new THREE.PointsMaterial({
    size: 0.035,
    vertexColors: true,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  scene.add(dust);

  /* --------------------------------------------------
     5.  ANIMATION LOOP
     -------------------------------------------------- */
  let t = 0;
  // Slight drift targets for parallax
  let camX = 0, camY = 0;

  function animate() {
    requestAnimationFrame(animate);
    t += 0.004;

    // Gentle mouse parallax — moves stars and halo slightly
    camX = lerp(camX, mouse.nx * 0.12, 0.025);
    camY = lerp(camY, mouse.ny * -0.07, 0.025);
    camera.position.x = camX;
    camera.position.y = camY;
    camera.lookAt(0, 0, -1);

    // Stars very slowly drift
    stars.rotation.y  = t * 0.012;
    stars.rotation.x  = Math.sin(t * 0.15) * 0.008;

    // Halo slowly pulses and breathes
    const pulse = 1 + Math.sin(t * 1.2) * 0.018;
    haloGroup.scale.set(pulse, pulse, 1);
    haloGroup.rotation.z = Math.sin(t * 0.4) * 0.015;

    // Arc shimmers
    arc.material.opacity = 0.7 + Math.sin(t * 2.5) * 0.2;

    // Glow disc breathes
    glowCenter.material.opacity = 0.38 + Math.sin(t * 1.8) * 0.09;
    glowDisc2.material.opacity  = 0.18 + Math.sin(t * 1.1) * 0.05;

    // Dust slowly rotates
    dust.rotation.z = t * 0.006;

    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    const W2 = window.innerWidth, H2 = window.innerHeight;
    camera.aspect = W2 / H2;
    camera.updateProjectionMatrix();
    renderer.setSize(W2, H2);
  });
}

/* ============================================================
   ABOUT CANVAS — Flowing Waves
   ============================================================ */
function initAboutCanvas() {
  const canvas = document.getElementById('about-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene    = new THREE.Scene();
  const camera   = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 3, 6);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  renderer.setPixelRatio(1);

  // Grid plane with vertex displacement
  const SEGS = 60;
  const geo  = new THREE.PlaneGeometry(20, 20, SEGS, SEGS);
  geo.rotateX(-Math.PI / 2);

  const mat = new THREE.MeshBasicMaterial({
    color: 0xa78bfa,
    wireframe: true,
    transparent: true,
    opacity: 0.12,
  });

  const mesh = new THREE.Mesh(geo, mat);
  scene.add(mesh);

  const pos = geo.attributes.position;
  const origY = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) origY[i] = pos.getY(i);

  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.018;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const wave = Math.sin(x * 0.5 + t) * 0.25 + Math.sin(z * 0.4 + t * 0.8) * 0.2;
      pos.setY(i, origY[i] + wave);
    }
    pos.needsUpdate = true;

    mesh.rotation.y += 0.002;
    renderer.render(scene, camera);
  }
  animate();
}

/* ============================================================
   SKILLS 3D VIZ — Floating Spheres
   ============================================================ */
function initSkills3D() {
  const container = document.getElementById('skills-3d');
  if (!container || typeof THREE === 'undefined') return;

  const canvas   = document.createElement('canvas');
  canvas.style.cssText = 'width:100%;height:200px;display:block;';
  container.appendChild(canvas);

  const scene    = new THREE.Scene();
  const W = container.clientWidth, H = 200;
  const camera   = new THREE.PerspectiveCamera(60, W / H, 0.1, 100);
  camera.position.z = 8;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setSize(W, H);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const skills = [
    { label: 'React',   color: '#61dafb', size: 0.5 },
    { label: 'Three.js',color: '#a78bfa', size: 0.6 },
    { label: 'Node',    color: '#68a063', size: 0.4 },
    { label: 'TS',      color: '#3178c6', size: 0.45 },
    { label: 'GSAP',    color: '#88ce02', size: 0.4 },
    { label: 'Figma',   color: '#f24e1e', size: 0.42 },
    { label: 'CSS',     color: '#06b6d4', size: 0.48 },
    { label: 'WebGL',   color: '#f472b6', size: 0.5 },
  ];

  const meshes = skills.map((s, i) => {
    const a = (i / skills.length) * Math.PI * 2;
    const r = 3;
    const geo = new THREE.SphereGeometry(s.size, 32, 32);
    const mat = new THREE.MeshPhongMaterial({ color: s.color, emissive: s.color, emissiveIntensity: 0.3, transparent: true, opacity: 0.9 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(Math.cos(a) * r, Math.sin(a * 0.5) * 0.8, Math.sin(a) * r * 0.3);
    mesh.userData = { baseA: a, r, speed: rand(0.003, 0.007), phase: rand(0, Math.PI * 2) };
    scene.add(mesh);
    return mesh;
  });

  scene.add(new THREE.AmbientLight(0xffffff, 0.6));
  const pl = new THREE.PointLight(0xa78bfa, 2, 20);
  pl.position.set(0, 3, 3);
  scene.add(pl);

  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.01;
    meshes.forEach(m => {
      const { baseA, r, speed, phase } = m.userData;
      const a = baseA + t * speed * 30;
      m.position.x = Math.cos(a) * r;
      m.position.y = Math.sin(t + phase) * 0.5;
      m.position.z = Math.sin(a) * r * 0.3;
      m.rotation.y += 0.02;
    });
    renderer.render(scene, camera);
  }
  animate();
}

/* ============================================================
   PROJECTS CANVAS — Background Grid
   ============================================================ */
function initProjectsCanvas() {
  const canvas = document.getElementById('projects-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene    = new THREE.Scene();
  const camera   = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 5, 8);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(1);

  // Floating cubes
  const cubes = [];
  for (let i = 0; i < 20; i++) {
    const size = rand(0.2, 0.6);
    const geo  = new THREE.BoxGeometry(size, size, size);
    const mat  = new THREE.MeshBasicMaterial({ color: 0x06b6d4, wireframe: true, transparent: true, opacity: rand(0.04, 0.12) });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(rand(-12, 12), rand(-4, 4), rand(-8, -1));
    mesh.userData = { rx: rand(-0.01, 0.01), ry: rand(-0.01, 0.01), vy: rand(-0.002, 0.002) };
    scene.add(mesh);
    cubes.push(mesh);
  }

  function animate() {
    requestAnimationFrame(animate);
    cubes.forEach(c => {
      c.rotation.x += c.userData.rx;
      c.rotation.y += c.userData.ry;
      c.position.y += c.userData.vy;
      if (c.position.y > 5 || c.position.y < -5) c.userData.vy *= -1;
    });
    renderer.render(scene, camera);
  }
  animate();
}

/* ============================================================
   CONTACT CANVAS — Space Warp
   ============================================================ */
function initContactCanvas() {
  const canvas = document.getElementById('contact-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene    = new THREE.Scene();
  const camera   = new THREE.PerspectiveCamera(80, canvas.clientWidth / canvas.clientHeight, 0.01, 100);
  camera.position.z = 1;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false });
  renderer.setSize(canvas.clientWidth, canvas.clientHeight);
  renderer.setPixelRatio(1);

  // Star warp
  const N = 5000;
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pos[i * 3]     = rand(-1, 1);
    pos[i * 3 + 1] = rand(-1, 1);
    pos[i * 3 + 2] = rand(-1, 0);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ color: 0xa78bfa, size: 0.004, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false });
  scene.add(new THREE.Points(geo, mat));

  function animate() {
    requestAnimationFrame(animate);
    const positions = geo.attributes.position.array;
    for (let i = 0; i < N; i++) {
      positions[i * 3 + 2] += 0.003;
      if (positions[i * 3 + 2] > 1) {
        positions[i * 3]     = rand(-1, 1);
        positions[i * 3 + 1] = rand(-1, 1);
        positions[i * 3 + 2] = -1;
      }
    }
    geo.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
  }
  animate();
}

/* ============================================================
   PROJECT CARD MINI CANVASES
   ============================================================ */
const miniColors = ['#a78bfa', '#06b6d4', '#f472b6', '#fbbf24', '#34d399', '#60a5fa'];
const miniScenes = [];

function initProjectMiniCanvases() {
  if (typeof THREE === 'undefined') return;

  for (let idx = 0; idx < 6; idx++) {
    const canvas = document.getElementById(`proj-canvas-${idx}`);
    if (!canvas) continue;

    const scene    = new THREE.Scene();
    const camera   = new THREE.PerspectiveCamera(60, canvas.clientWidth / (canvas.clientHeight || 200), 0.1, 100);
    camera.position.z = 3;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setSize(canvas.clientWidth || 300, canvas.clientHeight || 200);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

    const col = new THREE.Color(miniColors[idx]);
    scene.background = new THREE.Color(0x050508);

    // Particles
    const N = 300;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { pos[i*3]=rand(-3,3); pos[i*3+1]=rand(-2,2); pos[i*3+2]=rand(-2,1); }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const pMat = new THREE.PointsMaterial({ color: col, size: 0.05, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false });
    scene.add(new THREE.Points(pGeo, pMat));

    // Central geometry (varies per project)
    const geos = [
      new THREE.OctahedronGeometry(0.7, 0),
      new THREE.TorusKnotGeometry(0.5, 0.18, 100, 16),
      new THREE.IcosahedronGeometry(0.65, 0),
      new THREE.DodecahedronGeometry(0.65, 0),
      new THREE.ConeGeometry(0.5, 1, 8),
      new THREE.TorusGeometry(0.55, 0.22, 8, 32),
    ];
    const mats = [
      new THREE.MeshPhongMaterial({ color: col, emissive: col, emissiveIntensity: 0.4, wireframe: false }),
      new THREE.MeshNormalMaterial({ wireframe: false }),
      new THREE.MeshPhongMaterial({ color: col, emissive: col, emissiveIntensity: 0.3, wireframe: false }),
      new THREE.MeshBasicMaterial({ color: col, wireframe: true }),
      new THREE.MeshPhongMaterial({ color: col, emissive: col, emissiveIntensity: 0.4 }),
      new THREE.MeshNormalMaterial({ wireframe: true }),
    ];

    const mesh = new THREE.Mesh(geos[idx % geos.length], mats[idx % mats.length]);
    scene.add(mesh);

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const dl = new THREE.DirectionalLight(col, 2);
    dl.position.set(2, 3, 2);
    scene.add(dl);

    miniScenes.push({ scene, camera, renderer, mesh, canvas });
  }

  // Animate all mini scenes
  function animateMini() {
    requestAnimationFrame(animateMini);
    miniScenes.forEach(({ scene, camera, renderer, mesh }) => {
      if (mesh) { mesh.rotation.x += 0.008; mesh.rotation.y += 0.012; }
      renderer.render(scene, camera);
    });
  }
  animateMini();
}

/* ============================================================
   HTML PARTICLES (Hero Section) — proper glowing circles
   ============================================================ */
function initHTMLParticles() {
  const container = document.getElementById('hero-particles');
  if (!container) return;

  const colors = ['#a78bfa', '#22d3ee', '#f472b6'];

  // Inject a single shared keyframe pool
  const kfStyle = document.createElement('style');
  kfStyle.textContent = [
    '@keyframes fp0{0%{transform:translate(0,0) scale(1)}50%{transform:translate(18px,-22px) scale(1.2)}100%{transform:translate(-12px,14px) scale(0.9)}}',
    '@keyframes fp1{0%{transform:translate(0,0) scale(1)}50%{transform:translate(-20px,16px) scale(0.8)}100%{transform:translate(14px,-18px) scale(1.15)}}',
    '@keyframes fp2{0%{transform:translate(0,0) scale(1)}50%{transform:translate(24px,20px) scale(1.1)}100%{transform:translate(-16px,-10px) scale(0.85)}}',
    '@keyframes fp3{0%{transform:translate(0,0) scale(1)}50%{transform:translate(-14px,-26px) scale(1.3)}100%{transform:translate(20px,12px) scale(0.95)}}',
    '@keyframes fp4{0%{transform:translate(0,0) scale(1)}50%{transform:translate(10px,28px) scale(0.85)}100%{transform:translate(-22px,-14px) scale(1.2)}}',
  ].join('');
  document.head.appendChild(kfStyle);

  for (let i = 0; i < 28; i++) {
    const el   = document.createElement('div');
    const size = rand(3, 7);
    const col  = colors[i % colors.length];
    const dur  = rand(7, 16).toFixed(1);
    const del  = rand(0, 8).toFixed(1);
    const kf   = 'fp' + (i % 5);
    const blur = rand(0, 2.5).toFixed(1);

    el.style.position        = 'absolute';
    el.style.width           = size + 'px';
    el.style.height          = size + 'px';
    el.style.borderRadius    = '50%';
    el.style.background      = col;
    el.style.opacity         = rand(0.25, 0.65).toFixed(2);
    el.style.left            = rand(2, 98).toFixed(1) + '%';
    el.style.top             = rand(2, 98).toFixed(1) + '%';
    el.style.filter          = `blur(${blur}px)`;
    el.style.boxShadow       = `0 0 ${(size * 2).toFixed(0)}px ${col}`;
    el.style.animation       = `${kf} ${dur}s ${del}s ease-in-out infinite alternate`;
    el.style.pointerEvents   = 'none';
    container.appendChild(el);
  }
}



/* ============================================================
   FORM HANDLER
   ============================================================ */
window.handleFormSubmit = function(e) {
  e.preventDefault();
  const btn     = document.getElementById('form-submit-btn');
  const success = document.getElementById('form-success');
  const form    = document.getElementById('contact-form');

  btn.disabled = true;
  btn.querySelector('.btn-text').textContent = 'Sending...';

  // Simulate send
  setTimeout(() => {
    success.classList.add('visible');
    form.reset();
    btn.disabled = false;
    btn.querySelector('.btn-text').textContent = 'Send Message';
    setTimeout(() => success.classList.remove('visible'), 5000);
  }, 1500);
};

/* ============================================================
   DOWNLOAD CV
   ============================================================ */
window.downloadCV = function() {
  const content = `ARSH - Frontend Developer\n\nEmail: arsh@example.com\nGitHub: github.com/arsh\nLinkedIn: linkedin.com/in/arsh\n\nSKILLS\n• React, Next.js, TypeScript\n• Three.js, WebGL, GSAP\n• Node.js, MongoDB\n• Figma, UI/UX Design\n\nEXPERIENCE\n3+ years building immersive web experiences\n\nPROJECTS\n• Galaxy Visualizer\n• NexaStore Platform\n• Lumina Design System`;
  const blob  = new Blob([content], { type: 'text/plain' });
  const url   = URL.createObjectURL(blob);
  const a     = document.createElement('a');
  a.href = url; a.download = 'Arsh_CV.txt';
  a.click();
  URL.revokeObjectURL(url);
};

/* ============================================================
   SCROLL TO TOP
   ============================================================ */
window.scrollToTop = function() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

/* ============================================================
   HERO ENTRANCE ANIMATION
   ============================================================ */
function startHeroAnimations() {
  const elements = [
    document.querySelector('.hero-badge'),
    document.querySelector('.hero-title'),
    document.querySelector('.hero-subtitle-wrap'),
    document.querySelector('.hero-desc'),
    document.querySelector('.hero-actions'),
    document.querySelector('.hero-stats'),
    document.querySelector('.hero-scroll-hint'),
  ];

  elements.forEach((el, i) => {
    if (!el) return;
    el.style.opacity   = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition= `opacity 0.8s ease ${i * 0.12}s, transform 0.8s cubic-bezier(0.4,0,0.2,1) ${i * 0.12}s`;
    setTimeout(() => {
      el.style.opacity   = '1';
      el.style.transform = 'translateY(0)';
    }, 100 + i * 120);
  });

  // Start counter after hero reveals
  setTimeout(animateCounters, 1200);
}

/* ============================================================
   MOUSE GLOW ON SECTIONS
   ============================================================ */
(function initSectionGlow() {
  const cards = document.querySelectorAll('.project-card, .skill-category, .contact-card');
  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width  * 100).toFixed(2);
      const y = ((e.clientY - rect.top)  / rect.height * 100).toFixed(2);
      card.style.setProperty('--mx', x + '%');
      card.style.setProperty('--my', y + '%');
      card.style.background = `radial-gradient(circle at ${x}% ${y}%, rgba(167,139,250,0.08) 0%, var(--surface) 60%)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.background = '';
    });
  });
})();

/* ============================================================
   COUNTER — stats observer
   ============================================================ */
(function initStatsObserver() {
  const statsEl = document.querySelector('.hero-stats');
  if (!statsEl) return;
  let counted = false;
  const io = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !counted) {
      counted = true;
      animateCounters();
    }
  }, { threshold: 0.5 });
  io.observe(statsEl);
})();

/* ============================================================
   BOOT SEQUENCE — wait for THREE.js then init all
   ============================================================ */
function bootAll() {
  initHeroCanvas();
  initAboutCanvas();
  initSkills3D();
  initProjectsCanvas();
  initContactCanvas();
  initHTMLParticles();
  initProjectMiniCanvases();
}

// Wait for THREE.js to load
if (typeof THREE !== 'undefined') {
  bootAll();
} else {
  window.addEventListener('load', () => {
    // Poll for THREE
    let tries = 0;
    const poll = setInterval(() => {
      if (typeof THREE !== 'undefined') { clearInterval(poll); bootAll(); }
      if (++tries > 30) clearInterval(poll);
    }, 200);
  });
}

/* ---- Intersection observer for skills ---- */
(function() {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.querySelectorAll('.skill-fill').forEach((b, i) => {
          setTimeout(() => { b.style.width = b.dataset.pct + '%'; }, i * 150 + 200);
        });
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });
  document.querySelectorAll('.skill-category').forEach(el => io.observe(el));
})();

console.log('%c ✦ Arsh Portfolio Loaded ✦ ', 'background: linear-gradient(135deg,#a78bfa,#06b6d4); color: #fff; font-size: 16px; font-weight: bold; padding: 8px 16px; border-radius: 8px;');
