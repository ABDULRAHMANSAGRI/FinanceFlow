window.FFCapitalBudgeting = {
  npv(ratePct, initialInv, cfs) {
    const r = ratePct / 100;
    return cfs.reduce((acc, cf, idx) => acc + cf / Math.pow(1 + r, idx + 1), -initialInv);
  },

  irr(initialInv, cfs) {
    const full = [-initialInv, ...cfs];
    let signChanges = 0;
    for (let i = 1; i < full.length; i++) {
      if (full[i] !== 0 && full[i - 1] !== 0 && Math.sign(full[i]) !== Math.sign(full[i - 1])) signChanges++;
    }
    if (signChanges === 0) return { value: null, note: 'No valid IRR (cash flows never change sign).' };

    const f = r => full.reduce((acc, cf, t) => acc + cf / Math.pow(1 + r, t), 0);
    const roots = [];
    let prevR = -0.95, prevV = f(prevR);
    for (let r = -0.90; r <= 5.0; r += 0.05) {
      const v = f(r);
      if (Number.isFinite(prevV) && Number.isFinite(v) && prevV * v <= 0) {
        let lo = prevR, hi = r;
        for (let i = 0; i < 60; i++) {
          const mid = (lo + hi) / 2;
          const mv = f(mid);
          if (Math.abs(mv) < 1e-7) { lo = hi = mid; break; }
          if (f(lo) * mv <= 0) hi = mid; else lo = mid;
        }
        const root = ((lo + hi) / 2) * 100;
        if (!roots.some(x => Math.abs(x - root) < 0.05)) roots.push(root);
      }
      prevR = r; prevV = v;
    }
    if (!roots.length) return { value: null, note: 'No real IRR found in [−95%, 500%].' };

    const exact = roots[0];
    const rL = Math.floor(exact);
    const rH = rL + 1;
    const npvL = this.npv(rL, initialInv, cfs);
    const npvH = this.npv(rH, initialInv, cfs);
    const interp = (npvL - npvH) !== 0 ? rL + (npvL / (npvL - npvH)) * (rH - rL) : exact;

    return {
      value: exact,
      interp, rL, rH, npvL, npvH,
      multiple: signChanges > 1 || roots.length > 1,
      note: roots.length > 1 ? `Multiple IRRs detected (${roots.map(x => x.toFixed(2) + '%').join(', ')}); rely on NPV.` : ''
    };
  },

  evaluate({ name, initialInv, rate, salvage, tax, arrMode, directAvgPAT, yearlyPATs, cfs, isAnnuity, maxPB, maxDPB, targetARR }) {
    const n = cfs.length;
    const r = rate / 100;
    const dep = (initialInv - salvage) / n;
    const avgInv = (initialInv + salvage) / 2;

    let cumCF = -initialInv, cumPV = -initialInv;
    let payback = null, discPayback = null;
    let pvInflows = 0, totalPAT = 0, pvaf = 0;

    const schedule = cfs.map((cf, i) => {
      const yr = i + 1;
      const df = 1 / Math.pow(1 + r, yr);
      pvaf += df;
      const pv = cf * df;
      pvInflows += pv;

      const prevCum = cumCF;
      cumCF += cf;
      if (payback === null && cumCF >= 0 && cf > 0) payback = (yr - 1) + Math.abs(prevCum) / cf;

      const prevCumPV = cumPV;
      cumPV += pv;
      if (discPayback === null && cumPV >= 0 && pv > 0) discPayback = (yr - 1) + Math.abs(prevCumPV) / pv;

      let pat;
      if (arrMode === 'direct_avg') pat = directAvgPAT;
      else if (arrMode === 'yearly_profit') pat = yearlyPATs[i] || 0;
      else if (arrMode === 'pretax') pat = (cf - dep) * (1 - tax / 100);
      else pat = cf - dep;

      totalPAT += pat;
      return { yr, cf, df, pv, cumCF, cumPV, pat };
    });

    const npv = pvInflows - initialInv;
    const pi = pvInflows / initialInv;
    const avgPAT = arrMode === 'direct_avg' ? directAvgPAT : (totalPAT / n);
    const arr = avgInv > 0 ? (avgPAT / avgInv) * 100 : 0;
    const minReqProfit = (targetARR / 100) * avgInv;
    const irrRes = this.irr(initialInv, cfs);

    const checks = [
      { metric: 'NPV', pass: npv > 0, text: npv > 0 ? 'Positive NPV (Accept)' : 'Negative/Zero NPV (Reject)' },
      { metric: 'IRR', pass: irrRes.value !== null && irrRes.value > rate, text: irrRes.value === null ? irrRes.note : (irrRes.value > rate ? `IRR (${irrRes.value.toFixed(2)}%) > Required Return (${rate}%)` : `IRR (${irrRes.value.toFixed(2)}%) ≤ Required Return (${rate}%)`) },
      { metric: 'PI', pass: pi > 1, text: pi > 1 ? `PI (${pi.toFixed(2)}) > 1.00 (Accept)` : `PI (${pi.toFixed(2)}) ≤ 1.00 (Reject)` },
      { metric: 'Payback', pass: payback !== null && payback <= maxPB, text: payback === null ? 'Not recovered within project life' : `${payback.toFixed(2)} yrs vs max ${maxPB} yrs` },
      { metric: 'Discounted Payback', pass: discPayback !== null && discPayback <= maxDPB, text: discPayback === null ? 'Not recovered within project life' : `${discPayback.toFixed(2)} yrs vs max ${maxDPB} yrs` },
      { metric: 'ARR', pass: arr >= targetARR, text: `${arr.toFixed(2)}% vs target ${targetARR}% (Min Avg Profit needed: ₹${minReqProfit.toLocaleString('en-IN', { maximumFractionDigits: 2 })})` }
    ];

    const passed = checks.filter(c => c.pass).length;
    let verdict = 'CAUTION', badge = 'badge-caution', summary = '';
    if (passed === checks.length) {
      verdict = 'ACCEPT PROJECT'; badge = 'badge-accept';
      summary = 'All six capital budgeting criteria support accepting this project.';
    } else if (passed === 0 || (npv <= 0 && pi <= 1)) {
      verdict = 'REJECT PROJECT'; badge = 'badge-reject';
      summary = 'Core value-creation metrics (NPV/PI) are unfavourable. Reject unless strategic benefits justify the shortfall.';
    } else {
      verdict = 'MIXED SIGNALS — REVIEW'; badge = 'badge-caution';
      summary = `${passed} of 6 criteria passed. Prioritize NPV & PI for wealth creation while reviewing any failing payback or ARR targets.`;
    }

    return { name, initialInv, rate, isAnnuity, pvaf, pvInflows, npv, irrRes, pi, payback, discPayback, arr, avgPAT, avgInv, dep, minReqProfit, schedule, checks, verdict, badge, summary };
  }
};
