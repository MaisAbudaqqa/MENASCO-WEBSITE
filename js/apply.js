// MENASCO — Apply page (static demo, no backend wired up)
document.addEventListener('DOMContentLoaded', () => {
  const summary = document.getElementById('applySummary');
  if (!summary) return; // not on the apply page

  const JOBS = window.MENASCO_JOBS || [];
  const params = new URLSearchParams(window.location.search);
  const jobId = params.get('job');
  const job = JOBS.find(j => j.id === jobId) || null;

  // ---- Populate summary sidebar + back link + hero title ----
  const heroTitle = document.querySelector('.apply-hero h1');
  const backLink = document.getElementById('applyBackLink');
  const confirmMessage = document.getElementById('confirmMessage');

  if (job) {
    document.title = `Apply — ${job.title} — MENASCO`;
    if (heroTitle) heroTitle.textContent = `Apply — ${job.title}`;
    document.getElementById('asRole').textContent = job.title;
    document.getElementById('asLocation').textContent = job.locationLabel;
    document.getElementById('asType').textContent = job.type;
    document.getElementById('asWorkType').textContent = job.workType;
    document.getElementById('asClosing').textContent = job.closing;
    if (backLink) backLink.href = `careers.html?job=${encodeURIComponent(job.id)}`;
    if (confirmMessage) confirmMessage.textContent = `Thanks for applying to ${job.title} — our HR team reviews every application and will reach out if there's a fit.`;
  } else {
    document.getElementById('asRole').textContent = 'General Application';
    document.getElementById('asLocation').textContent = 'Any MENASCO location';
    document.getElementById('asType').textContent = 'Open to all types';
    document.getElementById('asWorkType').textContent = '—';
    document.getElementById('asClosing').textContent = 'Rolling basis';
    if (backLink) backLink.href = 'careers.html';
  }

  // ---- Elements ----
  const step1 = document.getElementById('applyStep1');
  const step2 = document.getElementById('applyStep2');
  const step3 = document.getElementById('applyStep3');

  const dropzone = document.getElementById('uploadDropzone');
  const dropzoneBody = document.getElementById('uploadDropzoneBody');
  const fileInput = document.getElementById('resumeInput');
  const uploadError = document.getElementById('uploadError');
  const continueBtn = document.getElementById('continueBtn');

  const resumeChip = document.getElementById('resumeChip');
  const resumeChipName = document.getElementById('resumeChipName');
  const resumeChipRemove = document.getElementById('resumeChipRemove');

  const backToStep1 = document.getElementById('backToStep1');
  const applyForm = document.getElementById('applyForm');

  const ACCEPTED = ['.pdf', '.doc', '.docx'];
  const MAX_BYTES = 10 * 1024 * 1024;
  let selectedFile = null;

  const formatSize = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const isValidFile = (file) => {
    const name = file.name.toLowerCase();
    const okExt = ACCEPTED.some(ext => name.endsWith(ext));
    return okExt && file.size <= MAX_BYTES;
  };

  const setFile = (file) => {
    if (!file) return;
    if (!isValidFile(file)) {
      uploadError.style.display = 'block';
      selectedFile = null;
      continueBtn.disabled = true;
      dropzoneBody.innerHTML = `
        <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 16V4M12 4l-4 4M12 4l4 4"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>
        <strong>Select a file</strong>
        <span>Click or tap to browse from your device</span>`;
      return;
    }
    uploadError.style.display = 'none';
    selectedFile = file;
    continueBtn.disabled = false;
    dropzone.classList.add('has-file');
    dropzoneBody.innerHTML = `
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>
      <strong>${file.name}</strong>
      <span>${formatSize(file.size)} — click to replace</span>`;
    resumeChipName.textContent = file.name;
  };

  // ---- Dropzone interactions ----
  dropzone.addEventListener('click', () => fileInput.click());
  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.click(); }
  });
  fileInput.addEventListener('change', () => {
    if (fileInput.files && fileInput.files[0]) setFile(fileInput.files[0]);
  });
  ['dragover', 'dragenter'].forEach(evt => {
    dropzone.addEventListener(evt, (e) => { e.preventDefault(); dropzone.classList.add('is-dragging'); });
  });
  ['dragleave', 'dragend'].forEach(evt => {
    dropzone.addEventListener(evt, () => dropzone.classList.remove('is-dragging'));
  });
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('is-dragging');
    if (e.dataTransfer.files && e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
  });

  // ---- Step navigation ----
  continueBtn.addEventListener('click', () => {
    if (!selectedFile) return;
    step1.style.display = 'none';
    step2.style.display = '';
    document.getElementById('apply-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  backToStep1.addEventListener('click', () => {
    step2.style.display = 'none';
    step1.style.display = '';
    document.getElementById('apply-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  resumeChipRemove.addEventListener('click', () => {
    selectedFile = null;
    fileInput.value = '';
    continueBtn.disabled = true;
    dropzone.classList.remove('has-file');
    dropzoneBody.innerHTML = `
      <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 16V4M12 4l-4 4M12 4l4 4"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>
      <strong>Select a file</strong>
      <span>Click or tap to browse from your device</span>`;
    step2.style.display = 'none';
    step1.style.display = '';
    document.getElementById('apply-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // ---- Submit (static demo — no backend wired up) ----
  applyForm.addEventListener('submit', (e) => {
    e.preventDefault();
    step2.style.display = 'none';
    step3.style.display = '';
    document.getElementById('apply-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});
