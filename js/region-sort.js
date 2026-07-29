// MENASCO — Projects page: region selector that brings the selected region's
// projects to the front and shuffles the remaining projects into a mixed order
document.addEventListener('DOMContentLoaded', () => {
  const grid = document.querySelector('[data-project-grid]');
  const tabs = document.querySelectorAll('.region-tab');
  if (!grid || !tabs.length) return;

  // Snapshot the original order once
  const originalOrder = Array.from(grid.children);

  // Fisher–Yates shuffle
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const applyOrder = (region) => {
    grid.style.opacity = '0.35';
    window.setTimeout(() => {
      const matched = shuffle(originalOrder.filter(card => card.dataset.country === region));
      const rest = shuffle(originalOrder.filter(card => card.dataset.country !== region));
      matched.forEach(card => grid.appendChild(card));
      rest.forEach(card => grid.appendChild(card));
      grid.style.opacity = '1';
    }, 160);
  };

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      applyOrder(tab.getAttribute('data-region'));
    });
  });

  // If arriving from a homepage region link (e.g. projects.html?region=ksa),
  // activate that tab instead of the default.
  const params = new URLSearchParams(window.location.search);
  const requestedRegion = params.get('region');
  if (requestedRegion) {
    const requestedTab = Array.from(tabs).find(t => t.getAttribute('data-region') === requestedRegion);
    if (requestedTab) {
      tabs.forEach(t => t.classList.remove('is-active'));
      requestedTab.classList.add('is-active');
    }
  }

  // Apply the default active region's order on first load
  const initialTab = document.querySelector('.region-tab.is-active') || tabs[0];
  if (initialTab) applyOrder(initialTab.getAttribute('data-region'));
});
