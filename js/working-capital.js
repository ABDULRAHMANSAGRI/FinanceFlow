window.FFWorkingCapital = {
  calculate(d) {
    const DAYS = 365;
    const prodCost = d.dm + d.dl + d.oh;
    const rmDays = d.rmCons > 0 ? (d.rmInv / d.rmCons) * DAYS : 0;
    const wipDays = prodCost > 0 ? (d.wipInv / prodCost) * DAYS : 0;
    const fgDays = d.cogs > 0 ? (d.fgInv / d.cogs) * DAYS : 0;
    const debDays = d.creditSales > 0 ? (d.debtors / d.creditSales) * DAYS : 0;
    const credDays = d.creditPurch > 0 ? (d.creditors / d.creditPurch) * DAYS : 0;

    const opCycle = rmDays + wipDays + fgDays + debDays;
    const netOpCycle = opCycle - credDays;

    const totalCA = d.rmInv + d.wipInv + d.fgInv + d.debtors + d.cash + d.otherCA;
    const totalCL = d.creditors + d.otherCL + d.stb;
    const nwc = totalCA - totalCL;

    const suggestions = [];
    if (rmDays > 45) suggestions.push(`Raw Material Holding Period is ${rmDays.toFixed(1)} days (>45 days). Adopt EOQ or Just-in-Time ordering to cut storage costs.`);
    if (wipDays > 25) suggestions.push(`WIP Holding Period is ${wipDays.toFixed(1)} days (>25 days). Streamline production scheduling and remove shop-floor bottlenecks.`);
    if (fgDays > 40) suggestions.push(`Finished Goods Holding Period is ${fgDays.toFixed(1)} days (>40 days). Improve demand forecasting and slow-moving stock clearance.`);
    if (debDays > 45) suggestions.push(`Debtors Collection Period is ${debDays.toFixed(1)} days (>45 days). Tighten credit terms, send automated reminders, or offer early-payment discounts.`);
    if (credDays < 30 && d.creditPurch > 0) suggestions.push(`Creditors Payment Period is only ${credDays.toFixed(1)} days (<30 days). Negotiate longer supplier credit terms without losing cash discounts.`);
    if (totalCA > 0 && d.cash / totalCA < 0.05) suggestions.push(`Cash is only ${((d.cash / totalCA) * 100).toFixed(1)}% of Current Assets. Maintain a liquidity buffer for unexpected operating outflows.`);
    if (nwc < 0) suggestions.push(`Net Working Capital is negative (${window.FFVal ? window.FFVal.formatINR(nwc) : '₹' + nwc}). Verify short-term solvency and liquidity coverage immediately.`);
    if (!suggestions.length) suggestions.push('Operating cycle and working capital ratios are well-balanced across inventory, receivables, payables, and cash.');

    return { prodCost, rmDays, wipDays, fgDays, debDays, credDays, opCycle, netOpCycle, totalCA, totalCL, nwc, suggestions };
  }
};
