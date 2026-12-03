window.FFCostOfCapital = {
  computeSource(type, method, d) {
    if (type === 'equity') {
      const bv = d.bookValue > 0 ? d.bookValue : (d.shares > 0 && d.price > 0 ? d.shares * d.price : 0);
      const mv = d.marketValue > 0 ? d.marketValue : (d.shares > 0 && d.price > 0 ? d.shares * d.price : bv);
      const npTotal = bv > 0 ? bv : mv;

      if (method === 'direct') {
        if (bv <= 0 && mv <= 0) throw new Error('Enter Equity Book Value or Market Value > 0.');
        const ke = d.directCost;
        return {
          type, category: 'equity', label: 'Equity Shares (Direct)',
          bookValue: bv || mv, marketValue: mv || bv, netProceeds: npTotal,
          beforeTax: ke, afterTax: ke,
          formula: `Ke (Given) = ${ke.toFixed(2)}%`
        };
      }
      if (method === 'simple_div') {
        const np = d.price - d.flotation;
        if (np <= 0) throw new Error('Net proceeds (Market Price − Flotation) must be > 0.');
        const ke = (d.dividend / np) * 100;
        const val = bv || mv || 100000;
        return {
          type, category: 'equity', label: 'Equity Shares (Simple Div)',
          bookValue: bv || val, marketValue: mv || val, netProceeds: d.shares > 0 ? d.shares * np : val,
          beforeTax: ke, afterTax: ke,
          formula: `Ke = (D / NP) × 100 = (${d.dividend} / ${np.toFixed(2)}) × 100 = ${ke.toFixed(2)}%`
        };
      }
      if (method === 'earnings') {
        if (d.price <= 0) throw new Error('Market Price (P0) must be > 0.');
        const ke = (d.eps / d.price) * 100;
        const val = bv || mv || 100000;
        return {
          type, category: 'equity', label: 'Equity Shares (Earnings Yield)',
          bookValue: bv || val, marketValue: mv || val, netProceeds: val,
          beforeTax: ke, afterTax: ke,
          formula: `Ke = (EPS / P0) × 100 = (${d.eps} / ${d.price}) × 100 = ${ke.toFixed(2)}%`
        };
      }
      if (method === 'capm') {
        const mrp = d.rm - d.rf;
        const ke = d.rf + d.beta * mrp;
        const val = bv || mv || 100000;
        return {
          type, category: 'equity', label: 'Equity Shares (CAPM)',
          bookValue: bv || val, marketValue: mv || val, netProceeds: val,
          beforeTax: ke, afterTax: ke,
          formula: `MRP = Rm − Rf = ${d.rm}% − ${d.rf}% = ${mrp.toFixed(2)}%; Ke = Rf + β(Rm − Rf) = ${d.rf}% + ${d.beta} × ${mrp.toFixed(2)}% = ${ke.toFixed(2)}%`
        };
      }
      if (method === 'risk_premium') {
        const ke = d.rf + d.rp;
        const val = bv || mv || 100000;
        return {
          type, category: 'equity', label: 'Equity Shares (Risk Premium)',
          bookValue: bv || val, marketValue: mv || val, netProceeds: val,
          beforeTax: ke, afterTax: ke,
          formula: `Ke = Rf + Risk Premium = ${d.rf}% + ${d.rp}% = ${ke.toFixed(2)}%`
        };
      }
      if (method === 'dgm') {
        const np = d.price - d.flotation;
        if (np <= 0) throw new Error('Net proceeds (Market Price − Flotation) must be > 0.');
        const g = d.growth / 100;
        const d1 = d.divType === 'd0' ? d.dividend * (1 + g) : d.dividend;
        const ke = ((d1 / np) + g) * 100;
        const val = bv || mv || 100000;
        const dNote = d.divType === 'd0' ? `D1 = D0(1+g) = ${d.dividend}×(1+${g.toFixed(4)}) = ${d1.toFixed(4)}; ` : '';
        return {
          type, category: 'equity', label: 'Equity Shares (DGM)',
          bookValue: bv || val, marketValue: mv || val, netProceeds: d.shares > 0 ? d.shares * np : val,
          beforeTax: ke, afterTax: ke,
          formula: `${dNote}Ke = (D1 / NP) + g = (${d1.toFixed(2)} / ${np.toFixed(2)}) + ${d.growth}% = ${ke.toFixed(2)}%`
        };
      }
    }

    if (type === 'preference') {
      if (method === 'direct') {
        if (d.amount <= 0) throw new Error('Preference Share amount must be > 0.');
        return {
          type, category: 'preference', label: 'Preference Shares (Direct)',
          bookValue: d.amount, marketValue: d.amount, netProceeds: d.amount,
          beforeTax: d.directCost, afterTax: d.directCost,
          formula: `Kp (Given) = ${d.directCost.toFixed(2)}%`
        };
      }
      const pd = d.prefDivAmt > 0 ? d.prefDivAmt : d.faceValue * (d.prefDivRate / 100);
      const np = d.issuePrice - d.flotation;
      if (np <= 0) throw new Error('Net proceeds (Issue Price − Issue Expenses) must be > 0.');
      let kp, formula;
      if (method === 'redeemable') {
        if (d.years <= 0) throw new Error('Redemption period must be > 0 years.');
        kp = ((pd + (d.redemptionVal - np) / d.years) / ((d.redemptionVal + np) / 2)) * 100;
        formula = `PD = ₹${pd.toFixed(2)}, NP = ₹${np.toFixed(2)}; Kp = [PD + (RV − NP)/n] / [(RV + NP)/2] = ${kp.toFixed(2)}%`;
      } else {
        kp = (pd / np) * 100;
        formula = `PD = ₹${pd.toFixed(2)}, NP = ₹${np.toFixed(2)}; Kp = (PD / NP) × 100 = ${kp.toFixed(2)}%`;
      }
      const bv = d.shares > 0 ? d.shares * d.faceValue : (d.amount > 0 ? d.amount : 100000);
      const mv = d.shares > 0 ? d.shares * d.issuePrice : bv;
      const npTot = d.shares > 0 ? d.shares * np : bv;
      return { type, category: 'preference', label: 'Preference Shares', bookValue: bv, marketValue: mv, netProceeds: npTot, beforeTax: kp, afterTax: kp, formula };
    }

    if (type === 'loan') {
      if (d.amount <= 0) throw new Error('Loan amount must be > 0.');
      const t = d.tax / 100;
      let kdBT, kdAT, formula, npTot = d.amount;
      if (method === 'direct_at') {
        kdAT = d.interest;
        kdBT = t < 1 ? kdAT / (1 - t) : kdAT;
        formula = `Kd(AT) (Given) = ${kdAT.toFixed(2)}%`;
      } else if (d.charges > 0 && d.tenure > 0) {
        npTot = d.amount - d.charges;
        if (npTot <= 0) throw new Error('Loan net proceeds must be > 0.');
        const I = d.amount * (d.interest / 100);
        const avg = (d.amount + npTot) / 2;
        kdBT = ((I + (d.amount - npTot) / d.tenure) / avg) * 100;
        kdAT = ((I * (1 - t) + (d.amount - npTot) / d.tenure) / avg) * 100;
        formula = `Kd(BT) = ${kdBT.toFixed(2)}%; Kd(AT) = ${kdAT.toFixed(2)}%`;
      } else {
        kdBT = d.interest;
        kdAT = kdBT * (1 - t);
        formula = `Kd(BT) = ${kdBT.toFixed(2)}%; Kd(AT) = ${kdBT.toFixed(2)}% × (1 − ${t}) = ${kdAT.toFixed(2)}%`;
      }
      return { type, category: 'debt', label: 'Bank / Term Loan', bookValue: d.amount, marketValue: d.amount, netProceeds: npTot, beforeTax: kdBT, afterTax: kdAT, formula };
    }

    if (type === 'debenture') {
      const t = d.tax / 100;
      if (method === 'direct') {
        if (d.amount <= 0) throw new Error('Debenture amount must be > 0.');
        const isAT = d.costBasis === 'aftertax';
        const kdBT = isAT ? (t < 1 ? d.directCost / (1 - t) : d.directCost) : d.directCost;
        const kdAT = isAT ? d.directCost : d.directCost * (1 - t);
        return {
          type, category: 'debt', label: 'Debentures (Direct)',
          bookValue: d.amount, marketValue: d.marketValue > 0 ? d.marketValue : d.amount, netProceeds: d.amount,
          beforeTax: kdBT, afterTax: kdAT,
          formula: isAT ? `Kd(AT) (Given) = ${kdAT.toFixed(2)}%` : `Kd(AT) = ${kdBT.toFixed(2)}% × (1 − ${t}) = ${kdAT.toFixed(2)}%`
        };
      }
      const np = d.issuePrice - d.flotation;
      if (np <= 0) throw new Error('Net proceeds (Issue Price − Issue Expenses) must be > 0.');
      const I = d.faceValue * (d.coupon / 100);
      let kdBT, kdAT, formula;
      if (method === 'redeemable') {
        if (d.years <= 0) throw new Error('Redemption period must be > 0 years.');
        const avg = (d.redemptionVal + np) / 2;
        kdBT = ((I + (d.redemptionVal - np) / d.years) / avg) * 100;
        kdAT = ((I * (1 - t) + (d.redemptionVal - np) / d.years) / avg) * 100;
        formula = `I = ₹${I.toFixed(2)}, NP = ₹${np.toFixed(2)}, RV = ₹${d.redemptionVal}; Kd(BT) = ${kdBT.toFixed(2)}%; Kd(AT) = [I(1−T) + (RV−NP)/n] / [(RV+NP)/2] = ${kdAT.toFixed(2)}%`;
      } else {
        kdBT = (I / np) * 100;
        kdAT = ((I * (1 - t)) / np) * 100;
        formula = `I = ₹${I.toFixed(2)}, NP = ₹${np.toFixed(2)}; Kd(BT) = (I/NP)×100 = ${kdBT.toFixed(2)}%; Kd(AT) = ${kdAT.toFixed(2)}%`;
      }
      const bv = d.count > 0 ? d.count * d.faceValue : (d.amount > 0 ? d.amount : d.faceValue);
      const mv = d.count > 0 ? d.count * d.issuePrice : bv;
      const npTot = d.count > 0 ? d.count * np : (d.amount > 0 ? d.amount * (np / d.faceValue) : np);
      return { type, category: 'debt', label: 'Debentures / Bonds', bookValue: bv, marketValue: mv, netProceeds: npTot, beforeTax: kdBT, afterTax: kdAT, formula };
    }

    if (type === 'cp') {
      if (d.amount <= 0) throw new Error('Amount must be > 0.');
      const t = d.tax / 100;
      const kdBT = d.interest;
      const kdAT = kdBT * (1 - t);
      return {
        type, category: 'debt', label: 'Commercial Paper',
        bookValue: d.amount, marketValue: d.amount, netProceeds: d.amount,
        beforeTax: kdBT, afterTax: kdAT,
        formula: `Yield = ${kdBT.toFixed(2)}%; After-Tax = ${kdBT.toFixed(2)}% × (1 − ${t}) = ${kdAT.toFixed(2)}%`
      };
    }

    if (type === 'retained') {
      if (d.amount <= 0) throw new Error('Retained Earnings amount must be > 0.');
      if (method === 'direct') {
        return {
          type, category: 'equity', label: 'Retained Earnings (Direct)',
          bookValue: d.amount, marketValue: d.amount, netProceeds: d.amount,
          beforeTax: d.directCost, afterTax: d.directCost,
          formula: `Kr (Given) = ${d.directCost.toFixed(2)}%`
        };
      }
      if (d.price <= 0) throw new Error('Market price must be > 0.');
      const g = method === 'dgm' ? d.growth / 100 : 0;
      const d1 = method === 'dgm' && d.divType === 'd0' ? d.dividend * (1 + g) : d.dividend;
      const kr = ((d1 / d.price) + g) * 100;
      return {
        type, category: 'equity', label: 'Retained Earnings',
        bookValue: d.amount, marketValue: d.amount, netProceeds: d.amount,
        beforeTax: kr, afterTax: kr,
        formula: method === 'dgm'
          ? `Kr = (D1 / P0) + g = (${d1.toFixed(2)} / ${d.price}) + ${d.growth}% = ${kr.toFixed(2)}%`
          : `Kr = (D / P0) × 100 = (${d.dividend} / ${d.price}) × 100 = ${kr.toFixed(2)}%`
      };
    }

    throw new Error('Unknown capital source.');
  },

  computeWACC(items, weightMode = 'book') {
    const getVal = it => weightMode === 'market' ? it.marketValue : (weightMode === 'netproceeds' ? it.netProceeds : it.bookValue);
    const total = items.reduce((s, it) => s + getVal(it), 0);
    if (total <= 0) return { rows: [], wacc: 0, total: 0, debtWacc: null };
    let wacc = 0;
    const rows = items.map(it => {
      const weight = getVal(it) / total;
      const weightedCost = weight * it.afterTax;
      wacc += weightedCost;
      return { ...it, weight, weightedCost };
    });

    const debtItems = items.filter(it => it.category === 'debt');
    const debtTotal = debtItems.reduce((s, it) => s + getVal(it), 0);
    let debtWacc = null, debtWaccBT = null;
    if (debtTotal > 0) {
      debtWacc = debtItems.reduce((s, it) => s + (getVal(it) / debtTotal) * it.afterTax, 0);
      debtWaccBT = debtItems.reduce((s, it) => s + (getVal(it) / debtTotal) * it.beforeTax, 0);
    }

    return { rows, wacc, total, debtWacc, debtWaccBT };
  }
};
