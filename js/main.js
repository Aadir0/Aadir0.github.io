/**
 * Aaditya Raj - Portfolio Application (v10.0)
 * Clean, lightweight vanilla JS.
 * - Name Swap: Aaditya Raj <-> cholebhature
 * - Tab navigation: home / projects / contact
 * - Clipboard copy buttons
 * - Twinkling glitter background + smooth cursor light effect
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
        const originalLabel = btn.querySelector('.copy-label') ? btn.querySelector('.copy-label').textContent : '';
        if (btn.querySelector('.copy-label')) {
          btn.querySelector('.copy-label').textContent = 'copied!';
        }
        showToast(`✓ Copied "${textToCopy}" to clipboard!`);

        setTimeout(() => {
          btn.classList.remove('copied');
          if (btn.querySelector('.copy-label')) {
            btn.querySelector('.copy-label').textContent = originalLabel || 'copy';
          }
        }, 1800);
      }).catch(() => {
        showToast('Press Ctrl+C to copy');
      });
    });
  });
}

/* ==========================================================================
   4. Mouse Light Effect & Twinkling Glitter Particles
   ========================================================================== */
function initMouseTorchAndGlitter() {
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

  // Glitter Star Twinkle System
  if (canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const particles = [];
    const COUNT = 36;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
    }

    class GlitterParticle {
      constructor() {
        this.reset();
      }

      reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 1.6 + 0.6;
        this.alpha = Math.random() * 0.4 + 0.1;
        this.twinkleSpeed = (Math.random() * 0.015 + 0.005) * (Math.random() > 0.5 ? 1 : -1);
      }

      update() {
        this.alpha += this.twinkleSpeed;
        if (this.alpha > 0.55) {
          this.alpha = 0.55;
          this.twinkleSpeed = -Math.abs(this.twinkleSpeed);
        } else if (this.alpha < 0.08) {
          this.alpha = 0.08;
          this.twinkleSpeed = Math.abs(this.twinkleSpeed);
        }
      }

      draw() {
        ctx.fillStyle = `rgba(240, 235, 225, ${this.alpha})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });

    for (let i = 0; i < COUNT; i++) {
      particles.push(new GlitterParticle());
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
