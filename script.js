/* ============================================
   DOODLE UI — Script
   Personal Website — Batuhan Keskintas
   ============================================ */

(function () {
  'use strict';

  // ——— DOM refs ———
  const nav = document.getElementById('nav');
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  const scrollTopBtn = document.getElementById('scroll-top');
  const canvas = document.getElementById('doodle-canvas');
  const ctx = canvas.getContext('2d');

  // ——— Mobile Menu ———
  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  // Close mobile menu on link click
  navLinks.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  // ——— Scroll: Nav shadow + active link + scroll-top ———
  const sections = document.querySelectorAll('.section[id]');
  const navLinkEls = document.querySelectorAll('.nav__link');

  function onScroll() {
    const scrollY = window.scrollY;

    // Nav shadow
    nav.classList.toggle('scrolled', scrollY > 50);

    // Scroll-to-top visibility
    scrollTopBtn.classList.toggle('visible', scrollY > 500);

    // Active nav link
    let current = '';
    sections.forEach(section => {
      const top = section.offsetTop - 120;
      if (scrollY >= top) {
        current = section.getAttribute('id');
      }
    });

    navLinkEls.forEach(link => {
      link.classList.toggle('active', link.getAttribute('data-section') === current);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Scroll to top
  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ——— IntersectionObserver: Reveal animations ———
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  revealElements.forEach(el => revealObserver.observe(el));

  // ——— Doodle Canvas Background ———
  const doodleShapes = [];
  const SHAPE_COUNT = 28;
  const palette = ['#e8734a', '#ffe066', '#4a6fa5', '#5a8a6a', '#c45a32', '#9e9892'];

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  class DoodleShape {
    constructor() {
      this.reset();
    }

    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.size = Math.random() * 20 + 8;
      this.color = palette[Math.floor(Math.random() * palette.length)];
      this.type = Math.floor(Math.random() * 5); // 0=circle, 1=cross, 2=star, 3=squiggle, 4=triangle
      this.rotation = Math.random() * Math.PI * 2;
      this.rotationSpeed = (Math.random() - 0.5) * 0.008;
      this.vx = (Math.random() - 0.5) * 0.3;
      this.vy = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.4 + 0.15;
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.rotation += this.rotationSpeed;

      // Wrap around
      if (this.x < -50) this.x = canvas.width + 50;
      if (this.x > canvas.width + 50) this.x = -50;
      if (this.y < -50) this.y = canvas.height + 50;
      if (this.y > canvas.height + 50) this.y = -50;
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.globalAlpha = this.opacity;
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const s = this.size;

      switch (this.type) {
        case 0: // Sketchy circle
          ctx.beginPath();
          for (let i = 0; i <= 20; i++) {
            const angle = (i / 20) * Math.PI * 2;
            const wobble = Math.sin(i * 1.7) * 2;
            const r = s + wobble;
            const px = Math.cos(angle) * r;
            const py = Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
          break;

        case 1: // Cross / Plus
          ctx.beginPath();
          ctx.moveTo(-s, 0);
          ctx.lineTo(s, 0);
          ctx.moveTo(0, -s);
          ctx.lineTo(0, s);
          ctx.stroke();
          break;

        case 2: // 4-point star
          ctx.beginPath();
          for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
            const r = i % 2 === 0 ? s : s * 0.4;
            const px = Math.cos(angle) * r;
            const py = Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.stroke();
          break;

        case 3: // Squiggle
          ctx.beginPath();
          ctx.moveTo(-s, 0);
          ctx.quadraticCurveTo(-s * 0.5, -s * 0.8, 0, 0);
          ctx.quadraticCurveTo(s * 0.5, s * 0.8, s, 0);
          ctx.stroke();
          break;

        case 4: // Triangle
          ctx.beginPath();
          ctx.moveTo(0, -s);
          ctx.lineTo(s * 0.87, s * 0.5);
          ctx.lineTo(-s * 0.87, s * 0.5);
          ctx.closePath();
          ctx.stroke();
          break;
      }

      ctx.restore();
    }
  }

  function initDoodles() {
    doodleShapes.length = 0;
    for (let i = 0; i < SHAPE_COUNT; i++) {
      doodleShapes.push(new DoodleShape());
    }
  }

  function animateDoodles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    doodleShapes.forEach(shape => {
      shape.update();
      shape.draw();
    });
    requestAnimationFrame(animateDoodles);
  }

  resizeCanvas();
  initDoodles();
  animateDoodles();

  window.addEventListener('resize', () => {
    resizeCanvas();
  });

  // ——— Stagger reveal for timeline items ———
  const timelineItems = document.querySelectorAll('.timeline__item');
  timelineItems.forEach((item, i) => {
    item.style.transitionDelay = `${i * 0.08}s`;
  });

  // ——— Stagger reveal for skill cards ———
  const skillCards = document.querySelectorAll('.skill-card');
  skillCards.forEach((card, i) => {
    card.style.transitionDelay = `${i * 0.1}s`;
  });

  // ——— Stagger reveal for education cards ———
  const eduCards = document.querySelectorAll('.edu-card');
  eduCards.forEach((card, i) => {
    card.style.transitionDelay = `${i * 0.1}s`;
  });

  // ——— Stagger reveal for cert items ———
  const certItems = document.querySelectorAll('.cert-item');
  certItems.forEach((item, i) => {
    item.style.transitionDelay = `${i * 0.08}s`;
  });

  // ——— Sunset Ambient Music Player (Web Audio API) ———
  const musicToggle = document.getElementById('music-toggle');
  const musicIcon = document.getElementById('music-icon');
  const musicControls = document.getElementById('music-controls');
  const musicVolume = document.getElementById('music-volume');
  const volLabel = document.getElementById('vol-label');

  let audioCtx = null;
  let masterGain = null;
  let isPlaying = false;
  let musicNodes = [];

  function createSunsetAmbient() {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.3;
    masterGain.connect(audioCtx.destination);

    // Warm pad — layered detuned oscillators
    const padFreqs = [130.81, 164.81, 196.00, 246.94, 293.66]; // C3 E3 G3 B3 D4 (Cmaj9)
    padFreqs.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;

      // Slight detune for warmth
      const detune = audioCtx.createOscillator();
      detune.type = 'sine';
      detune.frequency.value = freq * 1.003;

      // Gain per voice
      const voiceGain = audioCtx.createGain();
      voiceGain.gain.value = 0.08;

      const detuneGain = audioCtx.createGain();
      detuneGain.gain.value = 0.06;

      // LFO for gentle tremolo
      const lfo = audioCtx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.15 + i * 0.05;
      const lfoGain = audioCtx.createGain();
      lfoGain.gain.value = 0.02;

      lfo.connect(lfoGain);
      lfoGain.connect(voiceGain.gain);

      // Low-pass filter for warmth
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 800 + i * 100;
      filter.Q.value = 0.5;

      osc.connect(voiceGain);
      detune.connect(detuneGain);
      voiceGain.connect(filter);
      detuneGain.connect(filter);
      filter.connect(masterGain);

      osc.start();
      detune.start();
      lfo.start();

      musicNodes.push(osc, detune, lfo);
    });

    // Filtered noise layer (ocean breeze)
    const bufferSize = audioCtx.sampleRate * 2;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * 0.5;
    }

    const noiseNode = audioCtx.createBufferSource();
    noiseNode.buffer = noiseBuffer;
    noiseNode.loop = true;

    const noiseFilter = audioCtx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 400;
    noiseFilter.Q.value = 0.3;

    const noiseGain = audioCtx.createGain();
    noiseGain.gain.value = 0.03;

    // LFO on noise filter frequency for wave-like sweeps
    const noiseLfo = audioCtx.createOscillator();
    noiseLfo.type = 'sine';
    noiseLfo.frequency.value = 0.08;
    const noiseLfoGain = audioCtx.createGain();
    noiseLfoGain.gain.value = 200;
    noiseLfo.connect(noiseLfoGain);
    noiseLfoGain.connect(noiseFilter.frequency);

    noiseNode.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(masterGain);

    noiseNode.start();
    noiseLfo.start();

    musicNodes.push(noiseNode, noiseLfo);

    // Sub bass hum
    const sub = audioCtx.createOscillator();
    sub.type = 'sine';
    sub.frequency.value = 65.41; // C2
    const subGain = audioCtx.createGain();
    subGain.gain.value = 0.06;
    sub.connect(subGain);
    subGain.connect(masterGain);
    sub.start();
    musicNodes.push(sub);
  }

  function toggleMusic() {
    if (!isPlaying) {
      if (!audioCtx) {
        createSunsetAmbient();
      } else if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      isPlaying = true;
      musicToggle.classList.add('playing');
      musicIcon.textContent = '⏸';
      musicToggle.setAttribute('aria-label', 'Pause sunset music');
      musicControls.classList.add('visible');
    } else {
      if (audioCtx) {
        audioCtx.suspend();
      }
      isPlaying = false;
      musicToggle.classList.remove('playing');
      musicIcon.textContent = '🎵';
      musicToggle.setAttribute('aria-label', 'Play sunset music');
    }
  }

  musicToggle.addEventListener('click', toggleMusic);

  musicVolume.addEventListener('input', () => {
    const vol = musicVolume.value / 100;
    if (masterGain) {
      masterGain.gain.setTargetAtTime(vol, audioCtx.currentTime, 0.05);
    }
    volLabel.textContent = musicVolume.value + '%';
  });

  // Toggle controls visibility on hover / click
  let controlsTimeout;
  musicToggle.addEventListener('mouseenter', () => {
    musicControls.classList.add('visible');
    clearTimeout(controlsTimeout);
  });

  document.getElementById('music-player').addEventListener('mouseleave', () => {
    if (!isPlaying) {
      controlsTimeout = setTimeout(() => {
        musicControls.classList.remove('visible');
      }, 1500);
    }
  });

})();
