window.FFVal = {
  formatINR(val) {
    if (!Number.isFinite(val)) return '—';
    return '₹' + Number(val).toLocaleString('en-IN', { maximumFractionDigits: 2 });
  },
  formatPct(val) {
    if (!Number.isFinite(val)) return '—';
    return val.toFixed(2) + '%';
  },
  num(id, fallback = 0) {
    const el = document.getElementById(id);
    if (!el) return fallback;
    const v = parseFloat(el.value);
    return Number.isFinite(v) ? v : fallback;
  },
  setError(el, msg) {
    if (!el) return;
    el.classList.toggle('invalid', Boolean(msg));
    const err = el.parentElement.querySelector('.error-msg');
    if (err) err.textContent = msg || '';
  },
  clearErrors(form) {
    form.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
    form.querySelectorAll('.error-msg').forEach(el => (el.textContent = ''));
  }
};
