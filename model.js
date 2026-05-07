/* model.js — Growth model engine for LetQuickly.AI
 * Linear MoM growth with two-tier pricing, churn, CAC/LTV, gross margin.
 *
 * Inputs (all numbers):
 *   startCustomers          — customers at month 0 (start of FY)
 *   startUnits              — units at month 0 (per customer avg derived from this)
 *   newCustomersPerMonth    — net new customers added each month (linear)
 *   unitsPerCustomer        — avg units per customer (steady-state)
 *   priceStarter, pricePro  — $ per unit / month
 *   mixPro                  — fraction of customers on Pro tier (0..1)
 *   churnPct                — % monthly customer churn
 *   cac                     — customer acquisition cost ($ per new customer)
 *   grossMarginPct          — gross margin %
 *   months[12]              — array of 12 month overrides; each {newCustomers?, unitsPerCustomer?}
 *
 * Output: array of 12 month rows + cumulative totals.
 */

(function (global) {
  function project(cfg) {
    const months = [];
    let customers = cfg.startCustomers;
    let cumRevenue = 0;
    const fyLabels = [
      "Apr '26","May '26","Jun '26","Jul '26","Aug '26","Sep '26",
      "Oct '26","Nov '26","Dec '26","Jan '27","Feb '27","Mar '27"
    ];

    for (let i = 0; i < 12; i++) {
      const override = (cfg.monthOverrides && cfg.monthOverrides[i]) || {};
      const churned = customers * (cfg.churnPct / 100);
      const newCust = override.newCustomers != null ? override.newCustomers : cfg.newCustomersPerMonth;
      // End-of-month customers: keep retained + new
      customers = customers - churned + newCust;
      // Avg units per customer (linear ramp possible via overrides)
      const upc = override.unitsPerCustomer != null ? override.unitsPerCustomer : cfg.unitsPerCustomer;
      const totalUnits = customers * upc;

      // Tier mix
      const proCust = customers * cfg.mixPro;
      const startCust = customers - proCust;
      const proUnits = totalUnits * cfg.mixPro;
      const startUnits = totalUnits - proUnits;

      const mrr = startUnits * cfg.priceStarter + proUnits * cfg.pricePro;
      const arpu = customers > 0 ? mrr / customers : 0;
      cumRevenue += mrr;

      const cacSpend = newCust * cfg.cac;
      const ltv = (cfg.churnPct > 0)
        ? (arpu * (cfg.grossMarginPct / 100)) / (cfg.churnPct / 100)
        : 0;
      const ltvCac = cfg.cac > 0 ? ltv / cfg.cac : 0;

      months.push({
        i,
        label: fyLabels[i],
        customers: round2(customers),
        newCustomers: round2(newCust),
        churned: round2(churned),
        unitsPerCustomer: round2(upc),
        totalUnits: round2(totalUnits),
        mrr: round2(mrr),
        arr: round2(mrr * 12),
        arpu: round2(arpu),
        cumRevenue: round2(cumRevenue),
        cacSpend: round2(cacSpend),
        ltv: round2(ltv),
        ltvCac: round2(ltvCac),
        target100k: round2((100000 / 12) * (i + 1)) // straight-line target
      });
    }

    // Find when $100K is hit (if ever within FY)
    let hitMonth = -1;
    for (let i = 0; i < months.length; i++) {
      if (months[i].cumRevenue >= 100000) { hitMonth = i; break; }
    }
    const finalRev = months[months.length - 1].cumRevenue;
    const finalArr = months[months.length - 1].arr;
    const finalCustomers = months[months.length - 1].customers;
    const finalMrr = months[months.length - 1].mrr;
    const finalArpu = months[months.length - 1].arpu;
    const finalLtv = months[months.length - 1].ltv;
    const finalLtvCac = months[months.length - 1].ltvCac;
    const totalCacSpend = months.reduce((s, m) => s + m.cacSpend, 0);

    return {
      months,
      summary: {
        hitMonth,
        hitLabel: hitMonth >= 0 ? fyLabels[hitMonth] : null,
        finalRev,
        finalArr,
        finalMrr,
        finalCustomers,
        finalArpu,
        finalLtv,
        finalLtvCac,
        totalCacSpend,
        gapTo100k: round2(100000 - finalRev),
        attainmentPct: round2((finalRev / 100000) * 100)
      }
    };
  }

  function round2(n) { return Math.round(n * 100) / 100; }

  // Sensitivity: for grid of (newCustomersPerMonth, blendedPrice), compute final cum revenue
  function sensitivity(baseCfg, customerOptions, priceOptions) {
    const grid = [];
    for (const np of customerOptions) {
      const row = [];
      for (const price of priceOptions) {
        // re-blend prices: keep mixPro, scale starter to price, pro to price*2
        const cfg = Object.assign({}, baseCfg, {
          newCustomersPerMonth: np,
          priceStarter: price,
          pricePro: round2(price * 2)
        });
        const res = project(cfg);
        row.push(res.summary.finalRev);
      }
      grid.push(row);
    }
    return grid;
  }

  global.LQGrowth = { project, sensitivity, round2 };
})(window);
