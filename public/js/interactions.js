// Optional premium interaction layer — pairs with the "DRAMATIC UPGRADE PACK"
// section in style.css. Include with: <script src="js/interactions.js" defer></script>
// Add class="tilt-card" to product cards (with a .tilt-shine div inside),
// and wrap CTA buttons in <span class="magnetic"><button class="btn ...">...</button></span>

(function () {
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MAX_TILT = 8; // degrees
  const MAGNET_STRENGTH = 0.35;

  // ---- Cursor-tracked 3D tilt ----
  // Safe to call repeatedly (e.g. after re-rendering a product grid) — it
  // skips any card already wired up via a data attribute flag.
  function initTiltCards(root = document) {
    if (REDUCED_MOTION) return;
    root.querySelectorAll('.tilt-card:not([data-tilt-init])').forEach((card) => {
      card.dataset.tiltInit = 'true';
      card.style.perspective = '800px';

      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;  // 0..1
        const y = (e.clientY - rect.top) / rect.height;  // 0..1
        const rotateY = (x - 0.5) * MAX_TILT * 2;
        const rotateX = (0.5 - y) * MAX_TILT * 2;
        card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-6px)`;

        const shine = card.querySelector('.tilt-shine');
        if (shine) {
          shine.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,0.45), transparent 55%)`;
        }
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'rotateX(0) rotateY(0) translateY(0)';
      });
    });
  }

  // ---- Magnetic buttons ----
  function initMagnetic(root = document) {
    if (REDUCED_MOTION) return;
    root.querySelectorAll('.magnetic:not([data-magnet-init])').forEach((wrap) => {
      wrap.dataset.magnetInit = 'true';
      const el = wrap.querySelector('button, a');
      if (!el) return;

      wrap.addEventListener('mousemove', (e) => {
        const rect = wrap.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        el.style.transform = `translate(${x * MAGNET_STRENGTH}px, ${y * MAGNET_STRENGTH}px)`;
      });

      wrap.addEventListener('mouseleave', () => {
        el.style.transform = 'translate(0, 0)';
      });
    });
  }

  // Expose globally so pages that inject product cards / buttons via fetch()
  // can re-run these after updating the DOM.
  window.premiumUI = { initTiltCards, initMagnetic };

  initTiltCards();
  initMagnetic();
})();
