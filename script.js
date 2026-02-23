/* ═══════════════════════════════════════════════════════════
   KAPARTH METALS — Main Script
   Three.js 3D Hero + Smooth Scrolling + Loading Screen
   ════════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  /* ── Loading Screen ──────────────────────────────────── */
  const loader = document.getElementById('loader');
  const loaderBarFill = document.getElementById('loaderBarFill');
  const loaderPercent = document.getElementById('loaderPercent');
  const loaderName = document.querySelector('.loader-name');
  const loaderTagline = document.querySelector('.loader-tagline');

  let loadingDone = false;
  const loadDuration = 3200; // total loading time in ms
  let loadStartTime = null;

  // Easing: slow start, smooth middle, gentle ease into 100%
  function easeInOutCubic(t) {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  // Displayed value smoothing (sub-pixel for the reveal bar)
  let displayedProgress = 0;

  function updateLoader(timestamp) {
    if (loadingDone) return;

    if (!loadStartTime) loadStartTime = timestamp;
    const elapsed = timestamp - loadStartTime;
    const rawT = Math.min(elapsed / loadDuration, 1);
    const easedProgress = easeInOutCubic(rawT) * 100;

    // Smooth the displayed value with lerp for extra fluidity
    displayedProgress += (easedProgress - displayedProgress) * 0.18;
    if (rawT >= 1) displayedProgress = 100;

    const pInt = Math.round(displayedProgress);
    const pSmooth = displayedProgress.toFixed(2);

    // Use smooth (non-rounded) value for bar and text reveal
    loaderBarFill.style.width = pSmooth + '%';
    loaderPercent.textContent = pInt + '%';

    if (loaderName) {
      loaderName.style.setProperty('--reveal', pSmooth + '%');
    }

    // Show tagline after 55%
    if (displayedProgress >= 55 && loaderTagline) {
      loaderTagline.classList.add('visible');
    }

    if (displayedProgress >= 100) {
      loadingDone = true;
      setTimeout(dismissLoader, 500);
    }

    requestAnimationFrame(updateLoader);
  }

  function dismissLoader() {
    loader.classList.add('done');
    document.body.style.overflow = '';
    initSmoothScroll();
    setTimeout(() => {
      loader.classList.add('hidden');
      triggerVisibleReveals();
    }, 1400);
  }

  // Start loading
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(updateLoader);

  /* ── Smooth Scroll (Lenis-like custom implementation) ── */
  let smoothScroll = {
    current: 0,
    target: 0,
    ease: 0.08,
    running: false,
  };

  function initSmoothScroll() {
    // Use native smooth scrolling with enhanced behavior
    document.documentElement.style.scrollBehavior = 'smooth';
    smoothScroll.running = true;

    // Smooth anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const id = this.getAttribute('href');
        if (id === '#') return;
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          // Close mobile menu if open
          closeMobileMenu();
        }
      });
    });
  }

  /* ── Navigation ──────────────────────────────────────── */
  const navbar = document.getElementById('navbar');
  const navBurger = document.getElementById('navBurger');
  const mobileMenu = document.getElementById('mobileMenu');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 80) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }, { passive: true });

  if (navBurger) {
    navBurger.addEventListener('click', () => {
      navBurger.classList.toggle('active');
      mobileMenu.classList.toggle('active');
    });
  }

  function closeMobileMenu() {
    if (navBurger) navBurger.classList.remove('active');
    if (mobileMenu) mobileMenu.classList.remove('active');
  }

  document.querySelectorAll('.mobile-link').forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });

  /* ── Scroll Reveal ──────────────────────────────────── */
  function setupScrollReveal() {
    const reveals = document.querySelectorAll('.scroll-reveal');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            // Staggered delay
            const delay = Array.from(entry.target.parentElement.children)
              .filter(c => c.classList.contains('scroll-reveal'))
              .indexOf(entry.target) * 100;

            setTimeout(() => {
              entry.target.classList.add('revealed');
            }, Math.min(delay, 400));

            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );

    reveals.forEach(el => observer.observe(el));
  }

  setupScrollReveal();

  function triggerVisibleReveals() {
    // Reveal elements already in viewport
    document.querySelectorAll('.scroll-reveal').forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.classList.add('revealed');
      }
    });
  }

  /* ── Stat Counter Animation ─────────────────────────── */
  function animateCounters() {
    const statNumbers = document.querySelectorAll('.stat-number[data-target]');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const target = parseInt(el.dataset.target);
            const duration = 2000;
            const start = performance.now();

            function update(now) {
              const elapsed = now - start;
              const progress = Math.min(elapsed / duration, 1);
              // Ease out quart
              const eased = 1 - Math.pow(1 - progress, 4);
              el.textContent = Math.round(target * eased);

              if (progress < 1) {
                requestAnimationFrame(update);
              } else {
                el.textContent = target;
              }
            }

            requestAnimationFrame(update);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.5 }
    );

    statNumbers.forEach(el => observer.observe(el));
  }

  animateCounters();

  /* ── Service Card Tilt Effect ───────────────────────── */
  function setupTilt() {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = (y - centerY) / centerY * -6;
        const rotateY = (x - centerX) / centerX * 6;

        card.style.transform = `perspective(800px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(4px)`;
        card.style.setProperty('--mouse-x', x + 'px');
        card.style.setProperty('--mouse-y', y + 'px');
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(800px) rotateX(0) rotateY(0) translateZ(0)';
      });
    });
  }

  setupTilt();

  /* ── Custom Cursor ──────────────────────────────────── */
  function setupCursor() {
    const dot = document.getElementById('cursorDot');
    const ring = document.getElementById('cursorRing');
    if (!dot || !ring) return;

    // Only show on non-touch devices
    if (window.matchMedia('(pointer: coarse)').matches) return;

    let mouseX = 0, mouseY = 0;
    let ringX = 0, ringY = 0;

    document.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = mouseX + 'px';
      dot.style.top = mouseY + 'px';
    });

    function animateRing() {
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;
      ring.style.left = ringX + 'px';
      ring.style.top = ringY + 'px';
      requestAnimationFrame(animateRing);
    }
    animateRing();

    // Hover effect on interactive elements
    const hoverTargets = document.querySelectorAll('a, button, .service-card, .material-item, input, textarea, select');
    hoverTargets.forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('hover'));
      el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
    });
  }

  setupCursor();

  /* ── Contact Form ──────────────────────────────────── */
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      btn.textContent = 'Sent Successfully!';
      btn.style.background = '#4ade80';
      btn.style.color = '#000';
      setTimeout(() => {
        btn.textContent = 'Send Inquiry';
        btn.style.background = '';
        btn.style.color = '';
        form.reset();
      }, 3000);
    });
  }

  /* ── Parallax on Floating Shapes ────────────────────── */
  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    document.querySelectorAll('.float-shape').forEach((shape, i) => {
      const speed = 0.02 + i * 0.015;
      shape.style.transform = `translateY(${scrollY * speed}px) rotate(${45 + scrollY * 0.02}deg)`;
    });
  }, { passive: true });

  /* ═══════════════════════════════════════════════════════════
     THREE.JS — 3D Hero Scene
     ════════════════════════════════════════════════════════════ */
  function initThreeScene() {
    const canvas = document.getElementById('heroCanvas');
    if (!canvas) return;

    // ── Setup ──
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 30;

    const renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);

    // ── Lighting ──
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0xc8a45e, 2, 100);
    pointLight1.position.set(15, 15, 15);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x4488ff, 1.5, 100);
    pointLight2.position.set(-15, -10, 10);
    scene.add(pointLight2);

    const pointLight3 = new THREE.PointLight(0xc8a45e, 1, 80);
    pointLight3.position.set(0, -15, 20);
    scene.add(pointLight3);

    // ── Materials ──
    const metalMaterial = new THREE.MeshStandardMaterial({
      color: 0xc8a45e,
      metalness: 0.9,
      roughness: 0.2,
      wireframe: false,
    });

    const wireframeMaterial = new THREE.MeshBasicMaterial({
      color: 0xc8a45e,
      wireframe: true,
      transparent: true,
      opacity: 0.15,
    });

    const darkMetalMaterial = new THREE.MeshStandardMaterial({
      color: 0x888888,
      metalness: 0.95,
      roughness: 0.1,
    });

    const glowMaterial = new THREE.MeshBasicMaterial({
      color: 0xc8a45e,
      transparent: true,
      opacity: 0.06,
    });

    // ── Create 3D Objects ──
    const objects = [];

    // Large wireframe icosahedron (background)
    const icoGeo = new THREE.IcosahedronGeometry(12, 1);
    const icoMesh = new THREE.Mesh(icoGeo, wireframeMaterial);
    icoMesh.position.set(0, 0, -15);
    scene.add(icoMesh);
    objects.push({ mesh: icoMesh, rotSpeed: { x: 0.001, y: 0.002 }, floatSpeed: 0.3, floatAmp: 1 });

    // Metallic torus
    const torusGeo = new THREE.TorusGeometry(3, 0.8, 16, 50);
    const torusMesh = new THREE.Mesh(torusGeo, metalMaterial);
    torusMesh.position.set(-12, 4, 5);
    torusMesh.rotation.x = 0.5;
    scene.add(torusMesh);
    objects.push({ mesh: torusMesh, rotSpeed: { x: 0.005, y: 0.008 }, floatSpeed: 0.5, floatAmp: 2 });

    // Metallic octahedron
    const octaGeo = new THREE.OctahedronGeometry(2.5, 0);
    const octaMesh = new THREE.Mesh(octaGeo, metalMaterial);
    octaMesh.position.set(14, -3, 3);
    scene.add(octaMesh);
    objects.push({ mesh: octaMesh, rotSpeed: { x: 0.006, y: 0.004 }, floatSpeed: 0.7, floatAmp: 1.5 });

    // Small floating spheres (particles)
    const sphereGeo = new THREE.SphereGeometry(0.3, 12, 12);
    for (let i = 0; i < 35; i++) {
      const mesh = new THREE.Mesh(sphereGeo, i % 3 === 0 ? metalMaterial.clone() : darkMetalMaterial.clone());
      mesh.position.set(
        (Math.random() - 0.5) * 50,
        (Math.random() - 0.5) * 30,
        (Math.random() - 0.5) * 30
      );
      const scale = 0.3 + Math.random() * 0.7;
      mesh.scale.set(scale, scale, scale);
      if (mesh.material.color) {
        mesh.material.opacity = 0.4 + Math.random() * 0.6;
        mesh.material.transparent = true;
      }
      scene.add(mesh);
      objects.push({
        mesh: mesh,
        rotSpeed: { x: 0, y: 0 },
        floatSpeed: 0.2 + Math.random() * 0.8,
        floatAmp: 0.5 + Math.random() * 2,
        initialY: mesh.position.y
      });
    }

    // Wireframe dodecahedron
    const dodecGeo = new THREE.DodecahedronGeometry(2, 0);
    const dodecMesh = new THREE.Mesh(dodecGeo, wireframeMaterial.clone());
    dodecMesh.material.opacity = 0.25;
    dodecMesh.position.set(8, 8, -5);
    scene.add(dodecMesh);
    objects.push({ mesh: dodecMesh, rotSpeed: { x: 0.003, y: 0.005 }, floatSpeed: 0.4, floatAmp: 1.5 });

    // Glow sphere in the center
    const glowGeo = new THREE.SphereGeometry(6, 32, 32);
    const glowMesh = new THREE.Mesh(glowGeo, glowMaterial);
    glowMesh.position.set(0, 0, -5);
    scene.add(glowMesh);
    objects.push({ mesh: glowMesh, rotSpeed: { x: 0, y: 0.001 }, floatSpeed: 0.2, floatAmp: 0.5 });

    // Metallic cone
    const coneGeo = new THREE.ConeGeometry(1.5, 4, 6);
    const coneMesh = new THREE.Mesh(coneGeo, darkMetalMaterial);
    coneMesh.position.set(-8, -8, 2);
    coneMesh.rotation.z = 0.3;
    scene.add(coneMesh);
    objects.push({ mesh: coneMesh, rotSpeed: { x: 0.004, y: 0.006 }, floatSpeed: 0.6, floatAmp: 1.2 });

    // Torus knot
    const knotGeo = new THREE.TorusKnotGeometry(1.5, 0.4, 64, 8, 2, 3);
    const knotMesh = new THREE.Mesh(knotGeo, metalMaterial);
    knotMesh.position.set(10, 6, -8);
    scene.add(knotMesh);
    objects.push({ mesh: knotMesh, rotSpeed: { x: 0.003, y: 0.005 }, floatSpeed: 0.35, floatAmp: 1 });

    // ── Connection lines (particles connected by thin lines) ──
    const linesMaterial = new THREE.LineBasicMaterial({
      color: 0xc8a45e,
      transparent: true,
      opacity: 0.06,
    });

    const linePoints = [];
    for (let i = 0; i < 20; i++) {
      linePoints.push(new THREE.Vector3(
        (Math.random() - 0.5) * 40,
        (Math.random() - 0.5) * 25,
        (Math.random() - 0.5) * 20
      ));
    }

    for (let i = 0; i < linePoints.length; i++) {
      for (let j = i + 1; j < linePoints.length; j++) {
        if (linePoints[i].distanceTo(linePoints[j]) < 18) {
          const geo = new THREE.BufferGeometry().setFromPoints([linePoints[i], linePoints[j]]);
          const line = new THREE.Line(geo, linesMaterial);
          scene.add(line);
        }
      }
    }

    // ── Mouse interaction ──
    let mouseX = 0, mouseY = 0;
    let targetMouseX = 0, targetMouseY = 0;

    document.addEventListener('mousemove', (e) => {
      targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    // ── Animation loop ──
    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);
      const time = clock.getElapsedTime();

      // Smooth mouse follow
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      // Camera subtle movement
      camera.position.x = mouseX * 2;
      camera.position.y = -mouseY * 1.5;
      camera.lookAt(0, 0, 0);

      // Animate objects
      objects.forEach((obj) => {
        obj.mesh.rotation.x += obj.rotSpeed.x;
        obj.mesh.rotation.y += obj.rotSpeed.y;

        if (obj.initialY !== undefined) {
          obj.mesh.position.y = obj.initialY + Math.sin(time * obj.floatSpeed) * obj.floatAmp;
        } else {
          obj.mesh.position.y += Math.sin(time * obj.floatSpeed) * 0.005;
        }
      });

      // Animate lights subtly
      pointLight1.position.x = 15 + Math.sin(time * 0.5) * 5;
      pointLight2.position.y = -10 + Math.cos(time * 0.3) * 5;

      renderer.render(scene, camera);
    }

    animate();

    // ── Resize ──
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  }

  /* ── Load Three.js from CDN then init ──────────────── */
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  loadScript('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js')
    .then(() => {
      initThreeScene();
    })
    .catch(() => {
      // Fallback: still works without Three.js, just no 3D hero
      console.warn('Three.js could not be loaded. 3D hero disabled.');
    });

})();
