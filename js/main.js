/**
 * Aaditya Raj - Portfolio Application (v11.0)
 * Clean, lightweight vanilla JS.
 * - Name Swap: Aaditya Raj <-> cholebhature
 * - Tab navigation: home / projects / contact
 * - Clipboard copy buttons
 * - Natural organic ambient star particles & cursor light effect
 */

document.addEventListener('DOMContentLoaded', () => {
  initNameSwap();
  initTabNavigation();
  initClipboardButtons();
  initMouseTorchAndNaturalGlitter();
});

/* ==========================================================================
   1. Name Swap Effect: Aaditya Raj <-> cholebhature
   ========================================================================== */
function initNameSwap() {
  const nameSwap = document.getElementById('heroNameSwap') || document.querySelector('.name-swap');
  if (!nameSwap) return;

  nameSwap.addEventListener('mouseenter', () => nameSwap.classList.add('swapped'));
  nameSwap.addEventListener('mouseleave', () => nameSwap.classList.remove('swapped'));
  nameSwap.addEventListener('click', () => nameSwap.classList.toggle('swapped'));
}

/* ==========================================================================
   2. Tab Navigation (home / projects / contact)
   ========================================================================== */
function initTabNavigation() {
  const navBtns = document.querySelectorAll('.nav-btn');
  const panels = document.querySelectorAll('.page-panel');
  const allTriggers = document.querySelectorAll('[data-tab-target]');

  if (!panels.length) return;

  function switchTab(targetId, updateHash = true) {
    if (!targetId) return;
    const cleanId = targetId.replace(/^#/, '');
    const targetPanel = document.getElementById(cleanId);
    if (!targetPanel) return;

    panels.forEach(p => p.classList.toggle('active', p.id === cleanId));

    navBtns.forEach(btn => {
      const isTarget = btn.getAttribute('data-tab-target') === cleanId;
      btn.classList.toggle('active', isTarget);
      btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    });

    if (updateHash && window.location.hash !== `#${cleanId}`) {
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', `#${cleanId}`);
      } else {
        window.location.hash = cleanId;
      }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  allTriggers.forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const target = el.getAttribute('data-tab-target');
      if (target) switchTab(target, true);
    });
  });

  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace(/^#/, '');
    if (hash && document.getElementById(hash)) {
      switchTab(hash, false);
    }
  });

  const initialHash = window.location.hash.replace(/^#/, '');
  if (initialHash && document.getElementById(initialHash)) {
    switchTab(initialHash, false);
  }
}

/* ==========================================================================
   3. Clipboard Copy Buttons
   ========================================================================== */
function initClipboardButtons() {
  const toast = document.getElementById('toastNotification');
  let toastTimer = null;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('visible');
    }, 2000);
  }

  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const textToCopy = btn.getAttribute('data-copy');
      if (!textToCopy) return;

      navigator.clipboard.writeText(textToCopy).then(() => {
        btn.classList.add('copied');
        const textSpan = btn.querySelector('.copy-text');
        const originalLabel = textSpan ? textSpan.textContent : '';
        if (textSpan) {
          textSpan.textContent = 'copied!';
        }
        showToast(`✓ Copied "${textToCopy}" to clipboard!`);

        setTimeout(() => {
          btn.classList.remove('copied');
          if (textSpan) {
            textSpan.textContent = originalLabel || 'copy';
          }
        }, 1800);
      }).catch(() => {
        showToast('Press Ctrl+C to copy');
      });
    });
  });
}

/* ==========================================================================
   4. Natural Organic Ambient Star Dust Particles & Mouse Light Torch
   ========================================================================== */
function initMouseTorchAndNaturalGlitter() {
  const torch = document.getElementById('cursorGlowLight');
  const canvas = document.getElementById('glitterCanvas');

  // Mouse Light Spotlight
  if (torch) {
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let currentX = mouseX;
    let currentY = mouseY;
    let active = false;

    window.addEventListener('pointermove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!active) {
        active = true;
        torch.classList.add('active');
      }
    }, { passive: true });

    window.addEventListener('pointerleave', () => {
      torch.classList.remove('active');
      active = false;
    });

    function loopTorch() {
      if (active) {
        currentX += (mouseX - currentX) * 0.15;
        currentY += (mouseY - currentY) * 0.15;
        torch.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      }
      requestAnimationFrame(loopTorch);
    }
    loopTorch();
  }

  // Natural Organic Drifting Particles (No abrupt flickering, soft breathing float)
  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const particles = [];
    const COUNT = 28; // Subtle, high quality, non-distracting

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    }

    class NaturalParticle {
      constructor() {
        this.reset(true);
      }

      reset(init = false) {
        this.x = Math.random() * width;
        this.y = init ? Math.random() * height : height + 10;
        this.radius = Math.random() * 1.4 + 0.6;
        this.speedY = Math.random() * 0.22 + 0.1;
        this.baseAlpha = Math.random() * 0.35 + 0.15;
        this.phase = Math.random() * Math.PI * 2;
        this.pulseFreq = Math.random() * 0.0018 + 0.001;
        this.driftAmp = Math.random() * 0.4 + 0.2;
      }

      update(time) {
        this.y -= this.speedY;
        this.x += Math.sin(this.phase + time * 0.0008) * this.driftAmp;

        // Reset when floating past the top
        if (this.y < -15) {
          this.reset(false);
        }
      }

      draw(time) {
        // Natural sinusoidal breathing: smooth, gentle, organic
        const currentAlpha = Math.max(0, this.baseAlpha * (0.65 + 0.35 * Math.sin(this.phase + time * this.pulseFreq)));

        // Soft-edged radial particle (warm champagne / soft amber dust)
        const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius * 2);
        grad.addColorStop(0, `rgba(245, 220, 185, ${currentAlpha})`);
        grad.addColorStop(1, 'rgba(245, 220, 185, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    for (let i = 0; i < COUNT; i++) {
      particles.push(new NaturalParticle());
    }

    let startTime = performance.now();
    function animateParticles(currentTime) {
      const elapsed = currentTime - startTime;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        particles[i].update(elapsed);
        particles[i].draw(elapsed);
      }
      requestAnimationFrame(animateParticles);
    }
    requestAnimationFrame(animateParticles);
  }
}
