// MENASCO — Services page: zoom in/out, drag-to-pan, and fullscreen viewer for showcase images
document.addEventListener('DOMContentLoaded', () => {
  const panels = document.querySelectorAll('.svc-split-media');
  if (!panels.length) return;

  const ICONS = {
    plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
    expand: '<svg viewBox="0 0 24 24"><path d="M9 3H3v6M15 3h6v6M9 21H3v-6M15 21h6v-6"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };

  const MIN_SCALE = 1.5;
  const MAX_SCALE = 3;
  const STEP = 0.5;

  panels.forEach(panel => {
    const stage = panel.querySelector('.svc-tilt');
    if (!stage) return;

    // Build controls
    const controls = document.createElement('div');
    controls.className = 'svc-zoom-controls';
    controls.innerHTML = `
      <button type="button" class="svc-zoom-btn" data-action="in" aria-label="Zoom in">${ICONS.plus}</button>
      <button type="button" class="svc-zoom-btn" data-action="out" aria-label="Zoom out">${ICONS.minus}</button>
      <button type="button" class="svc-zoom-btn" data-action="fullscreen" aria-label="View fullscreen">${ICONS.expand}</button>
    `;
    panel.appendChild(controls);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'svc-zoom-close';
    closeBtn.setAttribute('aria-label', 'Close fullscreen');
    closeBtn.innerHTML = ICONS.close;
    panel.appendChild(closeBtn);

    let scale = MIN_SCALE, x = 0, y = 0;
    let dragging = false, startX = 0, startY = 0, startPanX = 0, startPanY = 0;

    const clamp = () => {
      const rect = panel.getBoundingClientRect();
      const maxX = (scale - 1) * rect.width / 2;
      const maxY = (scale - 1) * rect.height / 2;
      x = Math.max(-maxX, Math.min(maxX, x));
      y = Math.max(-maxY, Math.min(maxY, y));
    };

    const apply = () => {
      stage.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
      stage.style.cursor = scale > 1 ? 'grab' : 'default';
      const inBtn = controls.querySelector('[data-action="in"]');
      const outBtn = controls.querySelector('[data-action="out"]');
      inBtn.disabled = scale >= MAX_SCALE;
      outBtn.disabled = scale <= MIN_SCALE;
    };

    const zoomBy = (delta) => {
      const next = Math.max(MIN_SCALE, Math.min(MAX_SCALE, +(scale + delta).toFixed(2)));
      scale = next;
      if (scale <= MIN_SCALE) { x = 0; y = 0; }
      clamp();
      apply();
    };

    controls.addEventListener('click', (e) => {
      const btn = e.target.closest('.svc-zoom-btn');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      if (action === 'in') zoomBy(STEP);
      else if (action === 'out') zoomBy(-STEP);
      else if (action === 'fullscreen') enterFullscreen();
    });

    // Drag to pan (mouse)
    stage.addEventListener('mousedown', (e) => {
      if (scale <= MIN_SCALE) return;
      dragging = true;
      stage.classList.add('is-dragging');
      startX = e.clientX; startY = e.clientY;
      startPanX = x; startPanY = y;
      e.preventDefault();
    });
    window.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      x = startPanX + (e.clientX - startX);
      y = startPanY + (e.clientY - startY);
      clamp();
      apply();
    });
    window.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('is-dragging');
    });

    // Drag to pan (touch)
    stage.addEventListener('touchstart', (e) => {
      if (scale <= MIN_SCALE || !e.touches.length) return;
      dragging = true;
      stage.classList.add('is-dragging');
      startX = e.touches[0].clientX; startY = e.touches[0].clientY;
      startPanX = x; startPanY = y;
    }, { passive: true });
    stage.addEventListener('touchmove', (e) => {
      if (!dragging || !e.touches.length) return;
      x = startPanX + (e.touches[0].clientX - startX);
      y = startPanY + (e.touches[0].clientY - startY);
      clamp();
      apply();
    }, { passive: true });
    stage.addEventListener('touchend', () => {
      dragging = false;
      stage.classList.remove('is-dragging');
    });

    const enterFullscreen = () => {
      scale = MIN_SCALE; x = 0; y = 0;
      apply();
      panel.classList.add('is-fullscreen');
      document.body.style.overflow = 'hidden';
    };
    const exitFullscreen = () => {
      scale = MIN_SCALE; x = 0; y = 0;
      apply();
      panel.classList.remove('is-fullscreen');
      document.body.style.overflow = '';
    };
    closeBtn.addEventListener('click', exitFullscreen);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && panel.classList.contains('is-fullscreen')) exitFullscreen();
    });

    apply();
  });
});
