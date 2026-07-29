// MENASCO — Careers job board (client-side, static demo dataset)
document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('jobsGrid');
  if (!grid) return; // not on the careers page

  const JOBS = window.MENASCO_JOBS || [];

  const els = {
    search: document.getElementById('jobSearchInput'),
    country: document.getElementById('jobCountrySelect'),
    city: document.getElementById('jobCitySelect'),
    type: document.getElementById('jobTypeSelect'),
    count: document.getElementById('jobsCount'),
    empty: document.getElementById('jobsEmpty'),
    listView: document.getElementById('jobsListView'),
    detailView: document.getElementById('jobDetailView'),
    backLink: document.getElementById('jobBackLink')
  };

  // Populate filter dropdowns from the dataset
  const fillOptions = (select, values) => {
    values.forEach(v => {
      const opt = document.createElement('option');
      opt.value = v;
      opt.textContent = v;
      select.appendChild(opt);
    });
  };
  fillOptions(els.country, [...new Set(JOBS.map(j => j.country))]);
  fillOptions(els.city, [...new Set(JOBS.map(j => j.city))]);
  fillOptions(els.type, [...new Set(JOBS.map(j => j.type))]);

  const badgeClass = (type) => type === 'Contract' ? 'badge-contract' : 'badge-permanent';

  const jobCardHTML = (job) => `
    <div class="job-card" data-reveal>
      <div class="jc-head">
        <h3>${job.title}</h3>
        <span class="job-badge ${badgeClass(job.type)}">${job.type}</span>
      </div>
      <div class="jc-meta">
        <span><svg viewBox="0 0 24 24"><path d="M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.4"/></svg>${job.locationLabel}</span>
        <span><svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="1.5"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>${job.type}</span>
      </div>
      <p class="jc-desc">${job.description}</p>
      <div class="jc-foot">
        <span class="jc-posted">Posted ${job.posted}</span>
        <button type="button" class="btn btn-gold" data-view-job="${job.id}">View Details</button>
      </div>
    </div>`;

  const render = () => {
    const q = (els.search.value || '').trim().toLowerCase();
    const country = els.country.value;
    const city = els.city.value;
    const type = els.type.value;

    const filtered = JOBS.filter(j =>
      (!q || j.title.toLowerCase().includes(q)) &&
      (!country || j.country === country) &&
      (!city || j.city === city) &&
      (!type || j.type === type)
    );

    grid.innerHTML = filtered.map(jobCardHTML).join('');
    grid.style.display = filtered.length ? 'grid' : 'none';
    els.empty.style.display = filtered.length ? 'none' : 'block';
    els.count.textContent = filtered.length
      ? `Showing 1\u2013${filtered.length} of ${filtered.length} position${filtered.length === 1 ? '' : 's'}`
      : 'Showing 0 of 0 positions';

    grid.querySelectorAll('[data-view-job]').forEach(btn => {
      btn.addEventListener('click', () => showDetail(btn.getAttribute('data-view-job')));
    });
  };

  const showDetail = (id, opts) => {
    const job = JOBS.find(j => j.id === id);
    if (!job) return;
    document.getElementById('jdTitle').textContent = job.title;
    document.getElementById('jdAbout').textContent = job.description;
    document.getElementById('jdResponsibilities').textContent = job.responsibilities;
    document.getElementById('jdRequirements').textContent = job.requirements;
    document.getElementById('jdLocation').textContent = job.locationLabel;
    document.getElementById('jdType').textContent = job.type;
    document.getElementById('jdWorkType').textContent = job.workType;
    document.getElementById('jdPosted').textContent = job.posted;
    document.getElementById('jdClosing').textContent = job.closing;

    const applyLink = document.getElementById('jdApplyLink');
    if (applyLink) applyLink.href = `apply.html?job=${encodeURIComponent(job.id)}`;

    els.listView.style.display = 'none';
    els.detailView.classList.add('is-open');
    if (!opts || !opts.skipScroll) {
      document.getElementById('openings').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const showList = () => {
    els.detailView.classList.remove('is-open');
    els.listView.style.display = '';
    document.getElementById('openings').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  els.search.addEventListener('input', render);
  els.country.addEventListener('change', render);
  els.city.addEventListener('change', render);
  els.type.addEventListener('change', render);
  els.backLink.addEventListener('click', (e) => { e.preventDefault(); showList(); });

  render();

  // Deep link support: careers.html?job=design-er opens straight to that role
  // (used by the "Back to Job Details" link on the Apply page)
  const params = new URLSearchParams(window.location.search);
  const jobParam = params.get('job');
  if (jobParam && JOBS.some(j => j.id === jobParam)) {
    showDetail(jobParam, { skipScroll: true });
  }
});
