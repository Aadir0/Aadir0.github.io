/**
 * Aaditya Raj - Portfolio Application (v9.0)
 * Ultra-lightweight vanilla JS (< 5KB), zero external dependencies.
 * Loads and paints instantly.
 */

document.addEventListener('DOMContentLoaded', () => {
  initNameSwap();
  initTabNavigation();
  initClipboardButtons();
  initMouseTorchAndGlitter();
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
   2. Tab Navigation (home / about / projects / contact)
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
   3. 1-Click Clipboard Copy with Toast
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
    }, 2200);
  }

  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const textToCopy = btn.getAttribute('data-copy');
      if (!textToCopy) return;

      navigator.clipboard.writeText(textToCopy).then(() => {
        btn.classList.add('copied');
        const originalLabel = btn.querySelector('.copy-label') ? btn.querySelector('.copy-label').textContent : '';
        if (btn.querySelector('.copy-label')) {
          btn.querySelector('.copy-label').textContent = 'Copied!';
        }
        showToast(`✓ Copied "${textToCopy}" to clipboard!`);

        setTimeout(() => {
          btn.classList.remove('copied');
          if (btn.querySelector('.copy-label')) {
            btn.querySelector('.copy-label').textContent = originalLabel || 'Copy';
          }
        }, 2000);
      }).catch(() => {
        showToast('Press Ctrl+C to copy');
      });
    });
  });
}

/* ==========================================================================
   4. Mouse Spotlight & Lightweight Ember Star Dust
   ========================================================================== */
function initMouseTorchAndGlitter() {
  const torch = document.getElementById('cursorGlowLight');
  const canvas = document.getElementById('glitterCanvas');

  // Smooth Torch Glow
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

  // Lightweight Ember Particle System
  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const particles = [];
    const COUNT = 22; // Very lightweight

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    }

    class SparkParticle {
      constructor() {
        this.reset(true);
      }
      reset(init = false) {
        this.x = Math.random() * width;
        this.y = init ? Math.random() * height : height + 10;
        this.size = Math.random() * 1.5 + 0.6;
        this.vy = -(Math.random() * 0.4 + 0.2);
        this.vx = (Math.random() - 0.5) * 0.3;
        this.alpha = Math.random() * 0.5 + 0.2;
        this.life = Math.random() * 200 + 100;
        this.age = 0;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;
        this.age++;
        if (this.y < -10 || this.age > this.life) {
          this.reset(false);
        }
      }
      draw() {
        ctx.fillStyle = `rgba(255, 120, 50, ${this.alpha * (1 - this.age / this.life)})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    for (let i = 0; i < COUNT; i++) {
      particles.push(new SparkParticle());
    }

    function animateGlitter() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
      }
      requestAnimationFrame(animateGlitter);
    }
    animateGlitter();
  }
}
