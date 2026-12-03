document.addEventListener('DOMContentLoaded', () => {
  // Navigation Tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    });
  });

  /* ================= TAB 1: COST OF CAPITAL ================= */
  const cocState = [];
  let lastWacc = 0;
  const cocSource = document.getElementById('coc-source');
  const cocMethod = document.getElementById('coc-method');
  const cocFields = document.getElementById('coc-dynamic-fields');

  const methodOptions = {
    equity: [
      { v: 'direct', t: 'Simple — Direct Cost of Equity (%)' },
      { v: 'simple_div', t: 'Simple — Dividend Yield (D / NP)' },
      { v: 'earnings', t: 'Simple — Earnings Yield (EPS / P0)' },
      { v: 'capm', t: 'CAPM: Rf + β(Rm − Rf)' },
      { v: 'risk_premium', t: 'Risk-Free + Risk Premium' },
      { v: 'dgm', t: 'Dividend Growth Model (D1/P0 + g)' }
    ],
    preference: [
      { v: 'irredeemable', t: 'Irredeemable Preference Shares (PD / NP)' },
      { v: 'redeemable', t: 'Redeemable Preference Shares' },
      { v: 'direct', t: 'Simple — Direct Cost of Preference (%)' }
    ],
    loan: [
      { v: 'pretax', t: 'Interest Rate (Before Tax) & Tax Rate' },
      { v: 'direct_at', t: 'Direct After-Tax Cost (%)' }
    ],
    debenture: [
      { v: 'irredeemable', t: 'Irredeemable Debentures' },
      { v: 'redeemable', t: 'Redeemable Debentures (Approximation Formula)' },
      { v: 'direct', t: 'Simple — Direct Cost of Debt (%)' }
    ],
    cp: [
      { v: 'yield', t: 'Commercial Paper Yield (%)' }
    ],
    retained: [
      { v: 'direct', t: 'Simple — Direct Cost (%)' },
      { v: 'simple_div', t: 'Simple — Dividend Yield (D / P0)' },
      { v: 'dgm', t: 'Dividend Growth Model (D1/P0 + g)' }
    ]
  };

  function populateMethods(type) {
    cocMethod.innerHTML = methodOptions[type].map(o => `<option value="${o.v}">${o.t}</option>`).join('');
    renderCocFields(type, cocMethod.value);
  }

  function renderCocFields(type, method) {
    let html = '';
    if (type === 'equity') {
      const commonAmt = `
        <div class="grid-2">
          <div class="form-group"><label>Book Value / Equity Amount (₹)</label><input type="number" id="c-bv" value="600000" min="0" step="any"></div>
          <div class="form-group"><label>Market Value (₹, optional)</label><input type="number" id="c-mv" value="0" min="0" step="any"><small class="hint-inline">Leave 0 to equal Book Value or Shares×P0.</small></div>
        </div>`;
      if (method === 'direct') {
        html = commonAmt + `<div class="form-group"><label>Cost of Equity (Ke, %)</label><input type="number" id="c-direct" value="14" step="any" required></div>`;
      } else if (method === 'simple_div') {
        html = commonAmt + `
          <div class="form-group"><label>Market Price per Share (P0, ₹)</label><input type="number" id="c-price" value="60" min="0.01" step="any" required></div>
          <div class="form-group"><label>Dividend per Share (D, ₹)</label><input type="number" id="c-div" value="6" min="0" step="any" required></div>
          <div class="form-group"><label>Flotation Cost per Share (₹, optional)</label><input type="number" id="c-float" value="0" min="0" step="any"></div>`;
      } else if (method === 'earnings') {
        html = commonAmt + `
          <div class="form-group"><label>Market Price per Share (P0, ₹)</label><input type="number" id="c-price" value="120" min="0.01" step="any" required></div>
          <div class="form-group"><label>Earnings Per Share (EPS, ₹)</label><input type="number" id="c-eps" value="15" step="any" required></div>`;
      } else if (method === 'capm') {
        html = commonAmt + `
          <div class="form-group"><label>Risk-Free Rate (Rf, %)</label><input type="number" id="c-rf" value="7" step="any" required></div>
          <div class="form-group"><label>Expected Market Return (Rm, %)</label><input type="number" id="c-rm" value="12.5" step="any" required></div>
          <div class="form-group"><label>Equity Beta (β)</label><input type="number" id="c-beta" value="1.35" step="any" required></div>`;
      } else if (method === 'risk_premium') {
        html = commonAmt + `
          <div class="form-group"><label>Risk-Free Rate (Rf, %)</label><input type="number" id="c-rf" value="6" step="any" required></div>
          <div class="form-group"><label>Risk Premium (%)</label><input type="number" id="c-rp" value="8" step="any" required></div>`;
      } else if (method === 'dgm') {
        html = commonAmt + `
          <div class="form-group"><label>Market Price per Share (P0, ₹)</label><input type="number" id="c-price" value="200" min="0.01" step="any" required></div>
          <div class="form-group"><label>Dividend Given Is</label>
            <select id="c-div-type">
              <option value="d1">Expected Next Dividend (D1)</option>
              <option value="d0">Current / Last Paid Dividend (D0 → auto-calculates D1 = D0(1+g))</option>
            </select>
          </div>
          <div class="form-group"><label>Dividend per Share (₹)</label><input type="number" id="c-div" value="16" min="0" step="any" required></div>
          <div class="form-group"><label>Growth Rate (g, %)</label><input type="number" id="c-growth" value="5" step="any" required></div>
          <div class="form-group"><label>Flotation Cost per Share (₹, optional)</label><input type="number" id="c-float" value="0" min="0" step="any"></div>`;
      }
    } else if (type === 'preference') {
      if (method === 'direct') {
        html = `
          <div class="form-group"><label>Preference Share Capital Amount (₹)</label><input type="number" id="c-amt" value="200000" min="1" step="any" required></div>
          <div class="form-group"><label>Cost of Preference Shares (Kp, %)</label><input type="number" id="c-direct" value="10" step="any" required></div>`;
      } else {
        html = `
          <div class="grid-2">
            <div class="form-group"><label>Number of Shares (optional)</label><input type="number" id="c-shares" value="8000" min="0" step="any"></div>
            <div class="form-group"><label>Face Value per Share (₹)</label><input type="number" id="c-fv" value="100" min="0.01" step="any" required></div>
          </div>
          <div class="grid-2">
            <div class="form-group"><label>Preference Dividend Rate (%)</label><input type="number" id="c-pdrate" value="10" min="0" step="any"></div>
            <div class="form-group"><label>OR Fixed Dividend/Share (₹)</label><input type="number" id="c-pdamt" value="0" min="0" step="any"><small class="hint-inline">Leave 0 to use Rate × Face Value.</small></div>
          </div>
          <div class="grid-2">
            <div class="form-group"><label>Issue Price per Share (₹)</label><input type="number" id="c-ip" value="96" min="0.01" step="any" required></div>
            <div class="form-group"><label>Issue Expenses / Flotation (₹)</label><input type="number" id="c-float" value="2" min="0" step="any"></div>
          </div>` + (method === 'redeemable' ? `
          <div class="grid-2">
            <div class="form-group"><label>Redemption Value (₹)</label><input type="number" id="c-rv" value="105" min="0" step="any" required></div>
            <div class="form-group"><label>Redemption Period (Years)</label><input type="number" id="c-yrs" value="5" min="1" step="any" required></div>
          </div>` : '');
      }
    } else if (type === 'loan') {
      html = `
        <div class="form-group"><label>Loan Amount (₹)</label><input type="number" id="c-amt" value="4000000" min="1" step="any" required></div>
        <div class="form-group"><label>${method === 'direct_at' ? 'After-Tax Cost of Loan (%)' : 'Annual Interest Rate (%)'}</label><input type="number" id="c-int" value="10" min="0" step="any" required></div>
        <div class="form-group"><label>Corporate Tax Rate (%)</label><input type="number" id="c-tax" value="25" min="0" max="100" step="any" required></div>` +
        (method === 'pretax' ? `
        <div class="grid-2">
          <div class="form-group"><label>Processing Charges (₹, optional)</label><input type="number" id="c-charges" value="0" min="0" step="any"></div>
          <div class="form-group"><label>Tenure (Years, if charges &gt; 0)</label><input type="number" id="c-tenure" value="5" min="0" step="any"></div>
        </div>` : '');
    } else if (type === 'debenture') {
      if (method === 'direct') {
        html = `
          <div class="grid-2">
            <div class="form-group"><label>Debenture Amount (₹)</label><input type="number" id="c-amt" value="400000" min="1" step="any" required></div>
            <div class="form-group"><label>Market Value (₹, optional)</label><input type="number" id="c-mv" value="0" min="0" step="any"></div>
          </div>
          <div class="form-group"><label>Given Cost Basis</label>
            <select id="c-cost-basis"><option value="pretax">Before-Tax Cost (%)</option><option value="aftertax">After-Tax Cost (%)</option></select>
          </div>
          <div class="grid-2">
            <div class="form-group"><label>Cost of Debt (%)</label><input type="number" id="c-direct" value="8" step="any" required></div>
            <div class="form-group"><label>Corporate Tax Rate (%)</label><input type="number" id="c-tax" value="25" min="0" max="100" step="any" required></div>
          </div>`;
      } else {
        html = `
          <div class="grid-2">
            <div class="form-group"><label>Number of Debentures</label><input type="number" id="c-count" value="10000" min="0" step="any"></div>
            <div class="form-group"><label>Face Value per Debenture (₹)</label><input type="number" id="c-fv" value="1000" min="0.01" step="any" required></div>
          </div>
          <div class="grid-2">
            <div class="form-group"><label>Issue Price per Debenture (₹)</label><input type="number" id="c-ip" value="1000" min="0.01" step="any" required></div>
            <div class="form-group"><label>Issue Expenses / Flotation (₹)</label><input type="number" id="c-float" value="20" min="0" step="any"></div>
          </div>
          <div class="grid-2">
            <div class="form-group"><label>Annual Coupon Rate (%)</label><input type="number" id="c-coupon" value="9" min="0" step="any" required></div>
            <div class="form-group"><label>Corporate Tax Rate (%)</label><input type="number" id="c-tax" value="25" min="0" max="100" step="any" required></div>
          </div>` + (method === 'redeemable' ? `
          <div class="grid-2">
            <div class="form-group"><label>Redemption Value (₹)</label><input type="number" id="c-rv" value="1050" min="0" step="any" required></div>
            <div class="form-group"><label>Redemption Period (Years)</label><input type="number" id="c-yrs" value="5" min="1" step="any" required></div>
          </div>` : '');
      }
    } else if (type === 'cp') {
      html = `
        <div class="form-group"><label>Commercial Paper Amount (₹)</label><input type="number" id="c-amt" value="48250000" min="1" step="any" required></div>
        <div class="form-group"><label>Yield / Interest Rate (%)</label><input type="number" id="c-int" value="7.39" min="0" step="any" required></div>
        <div class="form-group"><label>Corporate Tax Rate (%, set 0 for pre-tax)</label><input type="number" id="c-tax" value="0" min="0" max="100" step="any" required></div>`;
    } else if (type === 'retained') {
      html = `<div class="form-group"><label>Retained Earnings Amount (₹)</label><input type="number" id="c-amt" value="200000" min="1" step="any" required></div>`;
      if (method === 'direct') {
        html += `<div class="form-group"><label>Cost of Retained Earnings (Kr, %)</label><input type="number" id="c-direct" value="14" step="any" required></div>`;
      } else {
        html += `
          <div class="form-group"><label>Market Price per Share (P0, ₹)</label><input type="number" id="c-price" value="60" min="0.01" step="any" required></div>
          <div class="form-group"><label>Dividend per Share (₹)</label><input type="number" id="c-div" value="6" min="0" step="any" required></div>` +
          (method === 'dgm' ? `<div class="form-group"><label>Dividend Growth Rate (g, %)</label><input type="number" id="c-growth" value="5" step="any" required></div>` : '');
      }
    }
    cocFields.innerHTML = html;
  }

  function renderWacc() {
    const mode = document.querySelector('input[name="wacc-weight"]:checked').value;
    const res = window.FFCostOfCapital.computeWACC(cocState, mode);
    const bvRes = window.FFCostOfCapital.computeWACC(cocState, 'book');
    const mvRes = window.FFCostOfCapital.computeWACC(cocState, 'market');
    lastWacc = res.wacc;

    const tbody = document.querySelector('#coc-table tbody');
    tbody.innerHTML = res.rows.map((r, i) => `
      <tr>
        <td><strong>${r.label}</strong></td>
        <td>${FFVal.formatINR(r.bookValue)}</td>
        <td>${FFVal.formatINR(r.marketValue)}</td>
        <td>${FFVal.formatINR(r.netProceeds)}</td>
        <td>${FFVal.formatPct(r.beforeTax)}</td>
        <td>${FFVal.formatPct(r.afterTax)}</td>
        <td>${(r.weight * 100).toFixed(2)}%</td>
        <td>${FFVal.formatPct(r.weightedCost)}</td>
        <td><button class="btn-danger-sm" data-del="${i}">Remove</button></td>
      </tr>`).join('') || '<tr><td colspan="9" style="text-align:center;color:#64748b;">No capital sources added yet.</td></tr>';

    tbody.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      cocState.splice(Number(b.dataset.del), 1);
      renderWacc();
    }));

    const modeLabel = mode === 'market' ? 'Market Value' : (mode === 'netproceeds' ? 'Net Proceeds' : 'Book Value');
    document.getElementById('coc-kpi-grid').innerHTML = `
      <div class="kpi good"><div class="label">Final WACC (${modeLabel})</div><div class="value">${FFVal.formatPct(res.wacc)}</div></div>
      <div class="kpi"><div class="label">Total Capital (${modeLabel})</div><div class="value">${FFVal.formatINR(res.total)}</div></div>
      ${res.debtWacc !== null ? `<div class="kpi"><div class="label">Avg Post-Tax Cost of Debt</div><div class="value">${FFVal.formatPct(res.debtWacc)}</div></div>` : ''}
      <div class="kpi"><div class="label">Sources Added</div><div class="value">${res.rows.length}</div></div>`;

    const diffEl = document.getElementById('coc-wacc-diff');
    if (res.rows.length > 0 && Math.abs(mvRes.wacc - bvRes.wacc) > 0.005) {
      const delta = mvRes.wacc - bvRes.wacc;
      diffEl.classList.remove('hidden');
      diffEl.innerHTML = `<b>Book vs. Market WACC Shift:</b> Book WACC = <b>${bvRes.wacc.toFixed(2)}%</b> → Market WACC = <b>${mvRes.wacc.toFixed(2)}%</b> (Change: <b>${delta >= 0 ? '+' : ''}${delta.toFixed(2)}%</b>)`;
    } else {
      diffEl.classList.add('hidden');
    }

    document.getElementById('coc-formulas').innerHTML = res.rows.length
      ? '<strong>Calculation Breakdown:</strong><br>' + res.rows.map(r => `• <b>${r.label}:</b> ${r.formula}`).join('<br>') + `<br>• <b>WACC (${modeLabel})</b> = Σ(Weight × After-Tax Cost) = <b>${res.wacc.toFixed(2)}%</b>`
      : 'Add a capital source above to see its formula breakdown.';

    FFCharts.drawBarChart('coc-chart', res.rows.map(r => r.label.split(' ')[0]), res.rows.map(r => r.afterTax), ['#1d4ed8', '#0ea5e9', '#10b981', '#f59e0b', '#8b5cf6'], '%');
  }

  cocSource.addEventListener('change', () => populateMethods(cocSource.value));
  cocMethod.addEventListener('change', () => renderCocFields(cocSource.value, cocMethod.value));
  document.querySelectorAll('input[name="wacc-weight"]').forEach(r => r.addEventListener('change', renderWacc));

  document.getElementById('coc-form').addEventListener('submit', e => {
    e.preventDefault();
    try {
      const data = {
        bookValue: FFVal.num('c-bv'), marketValue: FFVal.num('c-mv'), directCost: FFVal.num('c-direct'),
        shares: FFVal.num('c-shares'), price: FFVal.num('c-price'), dividend: FFVal.num('c-div'),
        divType: document.getElementById('c-div-type')?.value || 'd1',
        growth: FFVal.num('c-growth'), flotation: FFVal.num('c-float'), eps: FFVal.num('c-eps'),
        rf: FFVal.num('c-rf'), rm: FFVal.num('c-rm'), beta: FFVal.num('c-beta'), rp: FFVal.num('c-rp'),
        amount: FFVal.num('c-amt'), faceValue: FFVal.num('c-fv'), prefDivRate: FFVal.num('c-pdrate'),
        prefDivAmt: FFVal.num('c-pdamt'), issuePrice: FFVal.num('c-ip'), redemptionVal: FFVal.num('c-rv'),
        years: FFVal.num('c-yrs'), interest: FFVal.num('c-int'), tax: FFVal.num('c-tax'),
        charges: FFVal.num('c-charges'), tenure: FFVal.num('c-tenure'), count: FFVal.num('c-count'),
        coupon: FFVal.num('c-coupon'), costBasis: document.getElementById('c-cost-basis')?.value || 'pretax'
      };
      cocState.push(window.FFCostOfCapital.computeSource(cocSource.value, cocMethod.value, data));
      renderWacc();
    } catch (err) {
      alert(err.message);
    }
  });

  document.getElementById('coc-reset').addEventListener('click', () => {
    cocState.length = 0;
    populateMethods(cocSource.value);
    renderWacc();
  });

  document.getElementById('hurdle-check-btn').addEventListener('click', () => {
    const pName = document.getElementById('hurdle-name').value || 'Project';
    const ret = FFVal.num('hurdle-ret');
    const out = document.getElementById('hurdle-result');
    out.classList.remove('hidden');
    if (cocState.length === 0) {
      out.innerHTML = 'Add at least one capital source above to establish WACC first.';
      return;
    }
    let decision = 'INDIFFERENT (Expected Return = WACC — breaks even; accept only if strategically valuable)';
    if (ret > lastWacc) decision = 'ACCEPT (Expected Return > WACC — creates shareholder value)';
    else if (ret < lastWacc) decision = 'REJECT (Expected Return < WACC — destroys shareholder value)';
    out.innerHTML = `<b>${pName}:</b> Expected Return = <b>${ret.toFixed(2)}%</b> vs. WACC = <b>${lastWacc.toFixed(2)}%</b> → <b>${decision}</b>`;
  });

  populateMethods('equity');
  renderWacc();

  /* ================= TAB 2: CAPITAL BUDGETING ================= */
  const cbTbody = document.querySelector('#cb-years-table tbody');
  const defaultCFs = [60000, 70000, 80000, 90000, 50000];
  let lastCbEval = null;
  const comparedProjects = [];

  function getCbMode() {
    return document.querySelector('input[name="cb-entry-mode"]:checked')?.value || 'direct';
  }

  function applyCbUI() {
    const mode = getCbMode();
    const arrMode = document.getElementById('cb-arr-mode').value;
    const isAnnuity = mode === 'annuity';
    const isSplit = mode === 'split';
    const isYearlyPAT = arrMode === 'yearly_profit';

    document.getElementById('cb-annuity-box').classList.toggle('hidden', !isAnnuity);
    document.getElementById('cb-table-box').classList.toggle('hidden', isAnnuity && !isYearlyPAT);
    document.getElementById('cb-row-btns').classList.toggle('hidden', isAnnuity && !isYearlyPAT);
    document.getElementById('cb-direct-pat-wrap').classList.toggle('hidden', arrMode !== 'direct_avg');
    document.getElementById('cb-tax-wrap').classList.toggle('hidden', arrMode !== 'pretax');

    document.querySelectorAll('.cb-split-col').forEach(el => el.classList.toggle('hidden', !isSplit));
    document.querySelectorAll('.cb-pat-col').forEach(el => el.classList.toggle('hidden', !isYearlyPAT));

    cbTbody.querySelectorAll('.cb-net-input').forEach(inp => {
      inp.readOnly = isSplit;
      if (isSplit) {
        const tr = inp.closest('tr');
        const net = (parseFloat(tr.querySelector('.cb-in').value) || 0) - (parseFloat(tr.querySelector('.cb-out').value) || 0);
        inp.value = net;
      }
    });
  }

  function addCbRow(netOrInflow = 60000, outflow = 0, pat = 45000) {
    const yr = cbTbody.children.length + 1;
    const isSplit = getCbMode() === 'split';
    const isYearlyPAT = document.getElementById('cb-arr-mode').value === 'yearly_profit';
    const netVal = netOrInflow - outflow;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>Year ${yr}</td>
      <td class="cb-split-col ${isSplit ? '' : 'hidden'}"><input type="number" class="cb-in" value="${netOrInflow}" step="any"></td>
      <td class="cb-split-col ${isSplit ? '' : 'hidden'}"><input type="number" class="cb-out" value="${outflow}" min="0" step="any"></td>
      <td><input type="number" class="cb-net-input" value="${netVal}" step="any" ${isSplit ? 'readonly' : ''}></td>
      <td class="cb-pat-col ${isYearlyPAT ? '' : 'hidden'}"><input type="number" class="cb-pat-input" value="${pat}" step="any"></td>`;

    const syncSplit = () => {
      const net = (parseFloat(tr.querySelector('.cb-in').value) || 0) - (parseFloat(tr.querySelector('.cb-out').value) || 0);
      tr.querySelector('.cb-net-input').value = net;
    };
    tr.querySelector('.cb-in').addEventListener('input', syncSplit);
    tr.querySelector('.cb-out').addEventListener('input', syncSplit);
    tr.querySelector('.cb-net-input').addEventListener('input', e => {
      if (getCbMode() === 'direct') {
        tr.querySelector('.cb-in').value = parseFloat(e.target.value) || 0;
        tr.querySelector('.cb-out').value = 0;
      }
    });
    cbTbody.appendChild(tr);
  }

  function initCbRows() {
    cbTbody.innerHTML = '';
    defaultCFs.forEach(v => addCbRow(v, 0, v - 40000));
    applyCbUI();
  }
  initCbRows();

  document.querySelectorAll('input[name="cb-entry-mode"]').forEach(r => r.addEventListener('change', applyCbUI));
  document.getElementById('cb-arr-mode').addEventListener('change', applyCbUI);
  document.getElementById('cb-add-year').addEventListener('click', () => addCbRow(60000, 0, 45000));
  document.getElementById('cb-rem-year').addEventListener('click', () => {
    if (cbTbody.children.length > 1) cbTbody.lastElementChild.remove();
  });

  document.getElementById('cb-form').addEventListener('submit', e => {
    e.preventDefault();
    const initialInv = FFVal.num('cb-investment');
    if (initialInv <= 0) return alert('Initial investment must be greater than 0.');
    const mode = getCbMode();
    const arrMode = document.getElementById('cb-arr-mode').value;
    let cfs = [], yearlyPATs = [];
    if (mode === 'annuity') {
      const n = Math.max(1, Math.round(FFVal.num('cb-ann-yrs', 5)));
      const ann = FFVal.num('cb-ann-cf');
      cfs = Array.from({ length: n }, () => ann);
      yearlyPATs = Array.from(cbTbody.children).map(tr => parseFloat(tr.querySelector('.cb-pat-input').value) || 0);
    } else {
      cfs = Array.from(cbTbody.children).map(tr => parseFloat(tr.querySelector('.cb-net-input').value) || 0);
      yearlyPATs = Array.from(cbTbody.children).map(tr => parseFloat(tr.querySelector('.cb-pat-input').value) || 0);
    }

    const res = window.FFCapitalBudgeting.evaluate({
      name: document.getElementById('cb-name').value || 'Project',
      initialInv, rate: FFVal.num('cb-rate'), salvage: FFVal.num('cb-salvage'),
      tax: FFVal.num('cb-tax'), arrMode, directAvgPAT: FFVal.num('cb-direct-pat'),
      yearlyPATs, cfs, isAnnuity: mode === 'annuity',
      maxPB: FFVal.num('cb-max-pb'), maxDPB: FFVal.num('cb-max-dpb'), targetARR: FFVal.num('cb-target-arr')
    });
    lastCbEval = res;

    document.getElementById('cb-results').classList.remove('hidden');
    document.getElementById('cb-kpi-grid').innerHTML = `
      <div class="kpi ${res.npv > 0 ? 'good' : 'bad'}"><div class="label">NPV</div><div class="value">${FFVal.formatINR(res.npv)}</div></div>
      <div class="kpi ${res.irrRes.value !== null && res.irrRes.value > res.rate ? 'good' : 'bad'}"><div class="label">IRR (Exact)</div><div class="value">${res.irrRes.value !== null ? FFVal.formatPct(res.irrRes.value) : 'N/A'}</div></div>
      <div class="kpi ${res.pi > 1 ? 'good' : 'bad'}"><div class="label">Profitability Index</div><div class="value">${res.pi.toFixed(2)}</div></div>
      <div class="kpi"><div class="label">Payback Period</div><div class="value">${res.payback !== null ? res.payback.toFixed(2) + ' yrs' : 'Not Recovered'}</div></div>
      <div class="kpi"><div class="label">Discounted Payback</div><div class="value">${res.discPayback !== null ? res.discPayback.toFixed(2) + ' yrs' : 'Not Recovered'}</div></div>
      <div class="kpi"><div class="label">ARR</div><div class="value">${FFVal.formatPct(res.arr)}</div></div>`;

    document.getElementById('cb-recommendation').innerHTML = `
      <p><span class="badge ${res.badge}">${res.verdict}</span></p>
      <p style="margin:0.6rem 0;">${res.summary}</p>
      <ul class="suggestion-list">${res.checks.map(c => `<li><b>${c.metric}:</b> ${c.pass ? '✔' : '✖'} ${c.text}</li>`).join('')}</ul>`;

    document.getElementById('cb-schedule').innerHTML = `
      <thead><tr><th>Year</th><th>Net CF (₹)</th><th>PV Factor (${res.rate}%)</th><th>PV of CF (₹)</th><th>Cum. CF (₹)</th><th>Cum. PV (₹)</th><th>PAT (₹)</th></tr></thead>
      <tbody>${res.schedule.map(s => `<tr><td>${s.yr}</td><td>${FFVal.formatINR(s.cf)}</td><td>${s.df.toFixed(4)}</td><td>${FFVal.formatINR(s.pv)}</td><td>${FFVal.formatINR(s.cumCF)}</td><td>${FFVal.formatINR(s.cumPV)}</td><td>${FFVal.formatINR(s.pat)}</td></tr>`).join('')}</tbody>`;

    const irrText = res.irrRes.value !== null
      ? `IRR Interpolation Bracket: rL = ${res.irrRes.rL}% (NPV = ${FFVal.formatINR(res.irrRes.npvL)}), rH = ${res.irrRes.rH}% (NPV = ${FFVal.formatINR(res.irrRes.npvH)}) → Interpolated IRR = <b>${res.irrRes.interp.toFixed(2)}%</b> (Exact: ${res.irrRes.value.toFixed(2)}%)`
      : res.irrRes.note;

    document.getElementById('cb-formulas').innerHTML = `
      <b>Workings &amp; Textbook Formulas:</b><br>
      • Total PV of Cash Inflows = ${FFVal.formatINR(res.pvInflows)} ${res.isAnnuity ? `(PV Annuity Factor at ${res.rate}% = <b>${res.pvaf.toFixed(4)}</b>)` : ''}<br>
      • NPV = Total PV of Inflows − Initial Investment = ${FFVal.formatINR(res.pvInflows)} − ${FFVal.formatINR(res.initialInv)} = <b>${FFVal.formatINR(res.npv)}</b><br>
      • PI = PV of Inflows / Initial Investment = <b>${res.pi.toFixed(2)}</b><br>
      • ${irrText}<br>
      • Average Investment = (Initial + Scrap) / 2 = ${FFVal.formatINR(res.avgInv)}; Straight-Line Dep = ${FFVal.formatINR(res.dep)}/yr<br>
      • ARR = (Avg PAT ${FFVal.formatINR(res.avgPAT)} / Avg Inv ${FFVal.formatINR(res.avgInv)}) × 100 = <b>${res.arr.toFixed(2)}%</b> (Min Avg Profit for ${FFVal.num('cb-target-arr')}% Target ARR = <b>${FFVal.formatINR(res.minReqProfit)}</b>)`;

    FFCharts.drawBarChart('cb-chart', res.schedule.map(s => 'Y' + s.yr), res.schedule.map(s => s.pv / 1000), '#1d4ed8', 'k');
  });

  document.getElementById('cb-save-compare').addEventListener('click', () => {
    if (!lastCbEval) return alert('Evaluate a project first before saving to compare.');
    comparedProjects.push(lastCbEval);
    document.getElementById('cb-compare-card').classList.remove('hidden');
    document.querySelector('#cb-compare-table tbody').innerHTML = comparedProjects.map(p => `
      <tr>
        <td><strong>${p.name}</strong></td>
        <td>${FFVal.formatINR(p.initialInv)}</td>
        <td>${p.payback !== null ? p.payback.toFixed(2) + ' yrs' : 'Not Recovered'}</td>
        <td>${p.discPayback !== null ? p.discPayback.toFixed(2) + ' yrs' : 'Not Recovered'}</td>
        <td>${p.arr.toFixed(2)}%</td>
        <td>${FFVal.formatINR(p.npv)}</td>
        <td>${p.pi.toFixed(2)}</td>
        <td>${p.irrRes.value !== null ? p.irrRes.value.toFixed(2) + '%' : 'N/A'}</td>
      </tr>`).join('');
  });

  document.getElementById('cb-clear-compare').addEventListener('click', () => {
    comparedProjects.length = 0;
    document.getElementById('cb-compare-card').classList.add('hidden');
  });

  document.getElementById('cb-reset').addEventListener('click', () => {
    document.getElementById('cb-form').reset();
    initCbRows();
    lastCbEval = null;
    document.getElementById('cb-results').classList.add('hidden');
  });

  // Quick PI / NPV Solver
  const qpiMode = document.getElementById('qpi-mode');
  qpiMode.addEventListener('change', () => {
    const labels = { pv: 'Total PV of Cash Inflows (₹)', pi: 'Profitability Index (PI)', npv: 'Net Present Value (NPV, ₹)' };
    document.getElementById('qpi-val-label').textContent = labels[qpiMode.value];
  });

  document.getElementById('qpi-calc-btn').addEventListener('click', () => {
    const inv = FFVal.num('qpi-inv');
    const val = FFVal.num('qpi-val');
    if (inv <= 0) return alert('Initial investment must be > 0.');
    let pv, pi, npv;
    if (qpiMode.value === 'pv') { pv = val; pi = pv / inv; npv = pv - inv; }
    else if (qpiMode.value === 'pi') { pi = val; pv = pi * inv; npv = pv - inv; }
    else { npv = val; pv = inv + npv; pi = pv / inv; }
    const dec = pi > 1 ? 'ACCEPT (PI > 1 and NPV > 0)' : (pi < 1 ? 'REJECT (PI < 1 and NPV < 0)' : 'INDIFFERENT (PI = 1, NPV = 0)');
    const out = document.getElementById('qpi-output');
    out.classList.remove('hidden');
    out.innerHTML = `<b>PV of Cash Inflows:</b> ${FFVal.formatINR(pv)} &nbsp;|&nbsp; <b>NPV:</b> ${FFVal.formatINR(npv)} &nbsp;|&nbsp; <b>PI:</b> ${pi.toFixed(2)}<br><b>Decision:</b> ${dec}`;
  });

  /* ================= TAB 3: WORKING CAPITAL ================= */
  document.getElementById('wc-form').addEventListener('submit', e => {
    e.preventDefault();
    const res = window.FFWorkingCapital.calculate({
      rmCons: FFVal.num('wc-rm-cons'), rmInv: FFVal.num('wc-rm-inv'),
      wipInv: FFVal.num('wc-wip-inv'), dm: FFVal.num('wc-dm'), dl: FFVal.num('wc-dl'), oh: FFVal.num('wc-oh'),
      fgInv: FFVal.num('wc-fg-inv'), cogs: FFVal.num('wc-cogs'),
      creditSales: FFVal.num('wc-credit-sales'), debtors: FFVal.num('wc-debtors'),
      creditPurch: FFVal.num('wc-credit-purch'), creditors: FFVal.num('wc-creditors'),
      cash: FFVal.num('wc-cash'), otherCA: FFVal.num('wc-other-ca'),
      otherCL: FFVal.num('wc-other-cl'), stb: FFVal.num('wc-stb')
    });

    document.getElementById('wc-results').classList.remove('hidden');
    document.getElementById('wc-kpi-grid').innerHTML = `
      <div class="kpi good"><div class="label">Net Working Capital</div><div class="value">${FFVal.formatINR(res.nwc)}</div></div>
      <div class="kpi"><div class="label">Operating Cycle</div><div class="value">${res.opCycle.toFixed(1)} days</div></div>
      <div class="kpi"><div class="label">Net Operating Cycle</div><div class="value">${res.netOpCycle.toFixed(1)} days</div></div>
      <div class="kpi"><div class="label">Total Current Assets</div><div class="value">${FFVal.formatINR(res.totalCA)}</div></div>
      <div class="kpi"><div class="label">Total Current Liabilities</div><div class="value">${FFVal.formatINR(res.totalCL)}</div></div>`;

    document.getElementById('wc-suggestions').innerHTML = res.suggestions.map(s => `<li>${s}</li>`).join('');
    document.getElementById('wc-table').innerHTML = `
      <thead><tr><th>Component</th><th>Denominator Used</th><th>Days (365-day basis)</th></tr></thead>
      <tbody>
        <tr><td>Raw Material Holding Period</td><td>Annual RM Consumption</td><td>${res.rmDays.toFixed(1)} days</td></tr>
        <tr><td>WIP Holding Period</td><td>Annual Production Cost (${FFVal.formatINR(res.prodCost)})</td><td>${res.wipDays.toFixed(1)} days</td></tr>
        <tr><td>Finished Goods Holding Period</td><td>Cost of Goods Sold (COGS)</td><td>${res.fgDays.toFixed(1)} days</td></tr>
        <tr><td>Debtors Collection Period</td><td>Annual Credit Sales</td><td>${res.debDays.toFixed(1)} days</td></tr>
        <tr><td><b>Gross Operating Cycle</b></td><td>RM + WIP + FG + Debtors</td><td><b>${res.opCycle.toFixed(1)} days</b></td></tr>
        <tr><td>Less: Creditors Payment Period</td><td>Annual Credit Purchases</td><td>−${res.credDays.toFixed(1)} days</td></tr>
        <tr><td><b>Net Operating Cycle (Cash Conversion)</b></td><td>Operating Cycle − Creditors</td><td><b>${res.netOpCycle.toFixed(1)} days</b></td></tr>
      </tbody>`;

    document.getElementById('wc-formulas').innerHTML = `
      <b>Formulas Used:</b><br>
      • Operating Cycle = RM (${res.rmDays.toFixed(1)}) + WIP (${res.wipDays.toFixed(1)}) + FG (${res.fgDays.toFixed(1)}) + Debtors (${res.debDays.toFixed(1)}) = <b>${res.opCycle.toFixed(1)} days</b><br>
      • Net Operating Cycle = ${res.opCycle.toFixed(1)} − Creditors (${res.credDays.toFixed(1)}) = <b>${res.netOpCycle.toFixed(1)} days</b><br>
      • Net Working Capital = Total Current Assets (${FFVal.formatINR(res.totalCA)}) − Total Current Liabilities (${FFVal.formatINR(res.totalCL)}) = <b>${FFVal.formatINR(res.nwc)}</b>`;

    FFCharts.drawBarChart('wc-chart', ['RM', 'WIP', 'FG', 'Debtors', 'Creditors'], [res.rmDays, res.wipDays, res.fgDays, res.debDays, -res.credDays], ['#1d4ed8', '#0ea5e9', '#6366f1', '#f59e0b', '#10b981'], 'd');
  });

  document.getElementById('wc-reset').addEventListener('click', () => {
    document.getElementById('wc-form').reset();
    document.getElementById('wc-results').classList.add('hidden');
  });
});
