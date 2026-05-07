/* app.jsx — LetQuickly.AI Growth Dashboard (simplified + customizable target) */

const { useState, useEffect, useMemo } = React;
const { fmt$, fmt$Full, fmtN } = window.lqFmt;

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "showSensitivity": true,
  "showMonthlyTable": true,
  "showActionPlan": true
}/*EDITMODE-END*/;

const TARGET_PRESETS = [
  { v: 100000, label: "$100K" },
  { v: 500000, label: "$500K" },
  { v: 1000000, label: "$1M" },
  { v: 3000000, label: "$3M" },
  { v: 10000000, label: "$10M" }
];

function BrandMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
      <path d="M5 4v14h6" stroke="#06190f" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M14 4l3 3-3 3" stroke="#06190f" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="17" cy="14.5" r="1.6" fill="#06190f"/>
    </svg>
  );
}

// Logarithmic slider mapping: 0..1000 → $50K..$10M
function sliderToTarget(s) {
  const min = Math.log(50000), max = Math.log(10000000);
  return Math.round(Math.exp(min + (s / 1000) * (max - min)) / 1000) * 1000;
}
function targetToSlider(t) {
  const min = Math.log(50000), max = Math.log(10000000);
  return Math.round(((Math.log(t) - min) / (max - min)) * 1000);
}
function fmtTarget(v) {
  if (v >= 1000000) return "$" + (v / 1000000).toFixed(v % 1000000 === 0 ? 0 : 2).replace(/\.?0+$/, "") + "M";
  if (v >= 1000) return "$" + (v / 1000).toFixed(0) + "K";
  return "$" + v;
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  // Target
  const [target, setTarget] = useState(100000);

  // Core inputs
  const [startCustomers] = useState(5);
  const [newPerMonth, setNewPerMonth] = useState(10);
  const [unitsPerCustomer, setUnitsPerCustomer] = useState(12);
  const [priceStarter, setPriceStarter] = useState(2);
  const [pricePro, setPricePro] = useState(4);
  const [mixPro, setMixPro] = useState(0.4);
  const [churn, setChurn] = useState(3);
  const [cac, setCac] = useState(80);
  const [margin, setMargin] = useState(78);
  const [monthOverrides, setMonthOverrides] = useState({});
  const [toast, setToast] = useState("");

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(""), 1800); };

  const cfg = {
    startCustomers, newCustomersPerMonth: newPerMonth, unitsPerCustomer,
    priceStarter, pricePro, mixPro, churnPct: churn, cac, grossMarginPct: margin,
    monthOverrides
  };

  const result = useMemo(() => LQGrowth.project(cfg), [
    startCustomers, newPerMonth, unitsPerCustomer, priceStarter, pricePro,
    mixPro, churn, cac, margin, monthOverrides
  ]);

  const summary = result.summary;
  const months = result.months;

  // Find when target is hit (custom target, not just $100K)
  const hitIdx = months.findIndex(m => m.cumRevenue >= target);
  const hitLabel = hitIdx >= 0 ? months[hitIdx].label : null;
  const attainmentPct = Math.round((summary.finalRev / target) * 100);
  const gapToTarget = target - summary.finalRev;

  // Required new-customers/mo to hit target with current pricing
  const requiredNew = useMemo(() => LQPlaybook.requiredNewCustomers({
    target, startCustomers, unitsPerCustomer, priceStarter, pricePro, mixPro, churnPct: churn
  }), [target, startCustomers, unitsPerCustomer, priceStarter, pricePro, mixPro, churn]);

  // Action plan
  const tier = useMemo(() => LQPlaybook.planFor(target), [target]);

  const blendedPrice = priceStarter * (1 - mixPro) + pricePro * mixPro;

  const handleOverride = (i, key, value) => {
    setMonthOverrides(prev => {
      const next = Object.assign({}, prev);
      next[i] = Object.assign({}, next[i] || {});
      if (value == null) delete next[i][key];
      else next[i][key] = value;
      if (Object.keys(next[i]).length === 0) delete next[i];
      return next;
    });
  };

  const exportSnapshot = () => {
    const data = {
      generated: new Date().toISOString(),
      product: "LetQuickly.AI",
      fiscalYear: "Apr 2026 – Mar 2027",
      target,
      tier: { id: tier.id, label: tier.label, motion: tier.motion },
      inputs: {
        startCustomers, newPerMonth, unitsPerCustomer, priceStarter, pricePro,
        mixPro, churnPct: churn, cac, grossMarginPct: margin
      },
      summary: { ...summary, hitTarget: hitLabel, attainmentPct, gapToTarget },
      months: months.map(m => ({
        month: m.label, customers: m.customers, totalUnits: m.totalUnits,
        mrr: m.mrr, cumRevenue: m.cumRevenue
      }))
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `LetQuickly-${fmtTarget(target)}-plan-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Plan exported");
  };

  const applyRequired = () => {
    setNewPerMonth(Math.min(500, requiredNew));
    showToast(`Applied: +${requiredNew} customers/mo`);
  };

  const onTarget = hitIdx >= 0;

  const [tab, setTab] = React.useState("plan");

  return (
    <div className="app" data-screen-label={tab === "plan" ? "01 Dashboard" : "02 Reality vs Plan"}>
      {/* Header */}
      <div className="hdr">
        <div className="brand">
          <div className="brand-mark"><BrandMark/></div>
          <div>
            <div className="brand-name">LetQuickly<span>.AI</span></div>
            <div className="brand-tag">Growth model · FY26–27</div>
          </div>
        </div>
        <div className="hdr-actions">
          <button className="btn" onClick={() => { setMonthOverrides({}); showToast("Overrides cleared"); }}>
            Reset
          </button>
          <button className="btn primary" onClick={exportSnapshot}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            Export plan
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        <button className={"tab " + (tab === "plan" ? "active" : "")} onClick={() => setTab("plan")}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M3 3v18h18"/><path d="M7 14l4-4 4 4 5-5"/></svg>
          Plan & projection
        </button>
        <button className={"tab " + (tab === "actuals" ? "active" : "")} onClick={() => setTab("actuals")}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/></svg>
          Reality vs plan
        </button>
      </div>

      {tab === "actuals" ? (
        <ActualsTab months={months} target={target} />
      ) : (
        <PlanContent {...{
          target, setTarget, fmtTarget, tier, onTarget, hitLabel, attainmentPct, gapToTarget,
          priceStarter, setPriceStarter, pricePro, setPricePro, mixPro, setMixPro,
          newPerMonth, setNewPerMonth, unitsPerCustomer, setUnitsPerCustomer,
          churn, setChurn, cac, setCac, margin, setMargin,
          summary, requiredNew, applyRequired, blendedPrice, months, monthOverrides,
          handleOverride, setMonthOverrides, cfg, showToast
        }} />
      )}

      <TweaksPanel>
        <TweakSection label="Quick targets"/>
        <TweakRadio label="Target preset" value={String(target)}
          options={["100000", "1000000", "10000000"]}
          onChange={(v) => setTarget(Number(v))} />
        <TweakSection label="Quick what-ifs"/>
        <TweakButton label="Apply required new-cust/mo" onClick={applyRequired}/>
        <TweakButton label="Reset month overrides" onClick={() => { setMonthOverrides({}); showToast("Reset"); }}/>
        <TweakButton label="Bump price 50%" onClick={() => {
          setPriceStarter(p => Math.round(p * 1.5 * 2)/2);
          setPricePro(p => Math.round(p * 1.5 * 2)/2);
          showToast("Prices +50%");
        }}/>
      </TweaksPanel>

      <div className={"toast " + (toast ? "show" : "")}>{toast}</div>
    </div>
  );
}

function PlanContent(p) {
  const {
    target, setTarget, fmtTarget, tier, onTarget, hitLabel, attainmentPct, gapToTarget,
    priceStarter, setPriceStarter, pricePro, setPricePro, mixPro, setMixPro,
    newPerMonth, setNewPerMonth, unitsPerCustomer, setUnitsPerCustomer,
    churn, setChurn, cac, setCac, margin, setMargin,
    summary, requiredNew, applyRequired, blendedPrice, months, monthOverrides,
    handleOverride, cfg
  } = p;
  const { fmt$Full, fmtN } = window.lqFmt;

  return (
    <>
      {/* Hero — target + verdict */}
      <div className="hero">
        <div className="lhs">
          <div className="label">Annual revenue target</div>
          <h1>Path to <span className="accent">{fmtTarget(target)}</span> by Mar 2027.</h1>
          <div className="sub">
            Starting from 5 customers · 6 units today. Two-tier pricing (Starter ${priceStarter}/unit · Pro ${pricePro}/unit). Adjust the target and inputs — the plan, milestones, and action steps update live.
          </div>
          <div className={"verdict " + (onTarget ? "" : "dn")}>
            {onTarget
              ? `▲ On track — target hit by ${hitLabel}`
              : `▼ ${attainmentPct}% of target — gap of ${fmt$Full(Math.abs(gapToTarget))}`}
          </div>
        </div>
        <div className="target-control">
          <div className="lbl">Target ($50K → $10M)</div>
          <div className="val">
            <span className="x">{fmtTarget(target)}</span>
            <span style={{ color: "var(--text-mute)", fontSize: 13, marginLeft: 6 }}>· {tier.label}</span>
          </div>
          <input type="range" min="0" max="1000" step="1"
            value={targetToSlider(target)}
            onChange={(e) => setTarget(sliderToTarget(Number(e.target.value)))} />
          <div className="ticks">
            <span>$50K</span><span>$500K</span><span>$5M</span><span>$10M</span>
          </div>
          <div className="preset-tier">
            {TARGET_PRESETS.map(p => (
              <button key={p.v} className={Math.abs(target - p.v) < 1 ? "active" : ""}
                onClick={() => setTarget(p.v)}>{p.label}</button>
            ))}
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="kpi-row">
        <Kpi label="FY revenue" value={fmt$Full(summary.finalRev)}
          foot={onTarget ? `▲ Hit ${fmtTarget(target)} in ${hitLabel}` : `${attainmentPct}% of ${fmtTarget(target)}`}
          footTone={onTarget ? "up" : "dn"} />
        <Kpi label="Final ARR" value={fmt$Full(summary.finalArr)}
          foot={`MRR ${fmt$Full(summary.finalMrr)} · M12`} />
        <Kpi label="Customers · M12" value={fmtN(summary.finalCustomers)}
          foot={`From 5 today · +${newPerMonth}/mo · -${churn}% churn`} />
        <Kpi label="LTV : CAC" value={summary.finalLtvCac.toFixed(1)} unit="x"
          foot={summary.finalLtvCac >= 3 ? "▲ Healthy (≥3x)" : "▼ Below 3x"}
          footTone={summary.finalLtvCac >= 3 ? "up" : "dn"} />
      </div>

      {/* Required-to-hit callout */}
      {!onTarget && (
        <div className="required-callout">
          <div className="txt">
            To hit <b>{fmtTarget(target)}</b> with current pricing (${priceStarter}/${pricePro}, {Math.round(mixPro*100)}% Pro mix), you need <b>+{requiredNew} new customers/month</b> — currently <b>+{newPerMonth}/mo</b>.
          </div>
          <button className="apply-btn" onClick={applyRequired}>Apply +{requiredNew}/mo</button>
        </div>
      )}

      {/* Inputs (compact, all-in-one) */}
      <div className="card">
        <div className="card-h">
          <div>
            <h2>Plan inputs</h2>
            <div className="desc">Adjust any value — model recomputes instantly</div>
          </div>
          <div className="scn-row">
            <button className="scn-pill" onClick={() => {
              setNewPerMonth(5); setUnitsPerCustomer(8); setPriceStarter(1.5); setPricePro(3);
              setMixPro(0.25); setChurn(4); setCac(60); showToast("Conservative");
            }}>Conservative</button>
            <button className="scn-pill" onClick={() => {
              setNewPerMonth(10); setUnitsPerCustomer(12); setPriceStarter(2); setPricePro(4);
              setMixPro(0.4); setChurn(3); setCac(80); showToast("Base");
            }}>Base</button>
            <button className="scn-pill" onClick={() => {
              setNewPerMonth(18); setUnitsPerCustomer(18); setPriceStarter(3); setPricePro(6);
              setMixPro(0.5); setChurn(2.5); setCac(120); showToast("Aggressive");
            }}>Aggressive</button>
          </div>
        </div>
        <div className="inputs-grid">
          <div className="input-row">
            <label>New customers / month <span className="v">{newPerMonth}</span></label>
            <input type="range" min="1" max="200" step="1" value={newPerMonth}
              onChange={(e) => setNewPerMonth(Number(e.target.value))} />
          </div>
          <div className="input-row">
            <label>Avg units per customer <span className="v">{unitsPerCustomer}</span></label>
            <input type="range" min="1" max="200" step="1" value={unitsPerCustomer}
              onChange={(e) => setUnitsPerCustomer(Number(e.target.value))} />
          </div>
          <div className="input-row">
            <label>Monthly churn <span className="v">{churn}%</span></label>
            <input type="range" min="0" max="10" step="0.5" value={churn}
              onChange={(e) => setChurn(Number(e.target.value))} />
          </div>
          <div className="input-row">
            <label>Pricing — Starter / Pro <span className="v">${priceStarter} · ${pricePro}</span></label>
            <div className="row2">
              <input type="number" min="0.5" step="0.5" value={priceStarter}
                onChange={(e) => setPriceStarter(Number(e.target.value))} />
              <input type="number" min="1" step="0.5" value={pricePro}
                onChange={(e) => setPricePro(Number(e.target.value))} />
            </div>
          </div>
          <div className="input-row">
            <label>Pro tier mix <span className="v">{Math.round(mixPro*100)}%</span></label>
            <input type="range" min="0" max="1" step="0.05" value={mixPro}
              onChange={(e) => setMixPro(Number(e.target.value))} />
            <div className="mix">
              <div className="mix-bar">
                <i className="s" style={{ width: ((1-mixPro)*100) + "%" }}></i>
                <i className="p" style={{ width: (mixPro*100) + "%" }}></i>
              </div>
              <div style={{ fontSize: 10.5, color: "var(--text-dim)", fontFamily: "var(--mono)" }}>
                Blended ${blendedPrice.toFixed(2)}/unit
              </div>
            </div>
          </div>
          <div className="input-row">
            <label>CAC / Margin <span className="v">${cac} · {margin}%</span></label>
            <div className="row2">
              <input type="number" min="0" max="500" step="10" value={cac}
                onChange={(e) => setCac(Number(e.target.value))} />
              <input type="number" min="40" max="95" step="1" value={margin}
                onChange={(e) => setMargin(Number(e.target.value))} />
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="card">
        <div className="card-h">
          <div>
            <h2>Revenue trajectory</h2>
            <div className="desc">Cumulative revenue vs straight-line target — 12 months · linear MoM growth</div>
          </div>
          <div className="legend">
            <span><i style={{ background: "var(--mint)" }}></i>Cumulative</span>
            <span><i style={{ background: "var(--text-dim)", height: 2, marginTop: 4 }}></i>Linear target</span>
          </div>
        </div>
        <RevenueChart months={months} target={target} />
      </div>

      {/* Action plan — ALWAYS THE STAR OF THIS REVISION */}
      <div className="card" style={{ borderColor: "oklch(0.78 0.16 155 / 0.18)" }}>
        <div className="card-h">
          <div>
            <h2>Action plan · how to actually get there</h2>
            <div className="desc">
              The motion changes by target tier. {fmtTarget(target)} requires <b style={{ color: "var(--mint)" }}>{tier.label}</b> — concrete steps below.
            </div>
          </div>
        </div>
        <ActionPlan tier={tier} target={target} />
      </div>

      {/* Monthly table */}
      <div className="card">
        <div className="card-h">
          <div>
            <h2>Monthly micro-targets</h2>
            <div className="desc">Edit <span style={{ color: "var(--mint)" }}>+New cust</span> or <span style={{ color: "var(--mint)" }}>units/cust</span> inline to override any month</div>
          </div>
        </div>
        <MonthsTable months={months} monthOverrides={monthOverrides} onOverride={handleOverride}
          baseNew={newPerMonth} baseUpc={unitsPerCustomer} target={target} />
      </div>

      {/* Sensitivity */}
      <div className="card">
        <div className="card-h">
          <div>
            <h2>Price × volume sensitivity</h2>
            <div className="desc">FY revenue at every (new customers/mo, $/unit) combination. Cells ≥ {fmtTarget(target)} are mint.</div>
          </div>
          <div className="legend">
            <span><i style={{ background: "var(--mint-soft)" }}></i>≥ target</span>
            <span><i style={{ background: "oklch(0.78 0.16 155 / 0.06)" }}></i>70%+</span>
            <span><i style={{ background: "var(--bg-card-hi)" }}></i>&lt; 70%</span>
          </div>
        </div>
        <SensitivityMatrix baseCfg={cfg} currentNew={newPerMonth} currentPrice={priceStarter} target={target} />
      </div>

      <div style={{ marginTop: 24, fontSize: 11, color: "var(--text-dim)", fontFamily: "var(--mono)", textAlign: "center" }}>
        LetQuickly.AI · Growth model v2 · Apr 2026 → Mar 2027 · Linear MoM · churn-adjusted
      </div>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App/>);
