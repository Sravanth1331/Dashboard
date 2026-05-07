/* actuals.jsx — Reality vs Plan tracking */

const { fmt$: aFmt$, fmt$Full: aFmt$Full, fmtN: aFmtN } = window.lqFmt;

const ACTUALS_KEY = "lq_actuals_v1";

function loadActuals() {
  try {
    const raw = localStorage.getItem(ACTUALS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) || {};
  } catch { return {}; }
}
function saveActuals(a) {
  try { localStorage.setItem(ACTUALS_KEY, JSON.stringify(a)); } catch {}
}

function ActualsTab({ months, target }) {
  const [actuals, setActuals] = React.useState(() => loadActuals());

  const update = (i, key, val) => {
    setActuals(prev => {
      const next = { ...prev };
      next[i] = { ...(next[i] || {}) };
      if (val === "" || val == null) delete next[i][key];
      else next[i][key] = Number(val);
      if (Object.keys(next[i]).length === 0) delete next[i];
      saveActuals(next);
      return next;
    });
  };

  const clearAll = () => {
    if (confirm("Clear all actuals data?")) {
      setActuals({});
      saveActuals({});
    }
  };

  // Build cumulative actual revenue
  let cumActual = 0;
  const enriched = months.map((m, i) => {
    const a = actuals[i] || {};
    const hasRev = a.revenue != null;
    if (hasRev) cumActual += a.revenue;
    return {
      ...m,
      actualCustomers: a.customers,
      actualUnits: a.units,
      actualRevenue: a.revenue,
      cumActual: hasRev ? cumActual : null,
      hasData: hasRev || a.customers != null || a.units != null
    };
  });

  // Summary metrics
  const lastWithData = [...enriched].reverse().find(m => m.hasData);
  const monthsWithRev = enriched.filter(m => m.actualRevenue != null);
  const totalActualRev = monthsWithRev.reduce((s, m) => s + (m.actualRevenue || 0), 0);
  const totalPlanRev = monthsWithRev.reduce((s, m) => s + m.mrr, 0);
  const variancePct = totalPlanRev > 0 ? ((totalActualRev - totalPlanRev) / totalPlanRev) * 100 : 0;

  const expectedCumAtLast = lastWithData ? lastWithData.cumRevenue : 0;
  const actualCumAtLast = lastWithData ? (lastWithData.cumActual ?? 0) : 0;

  const exportCsv = () => {
    const rows = [
      ["Month", "Plan Customers", "Actual Customers", "Plan Units", "Actual Units", "Plan MRR", "Actual Revenue", "Variance $"]
    ];
    enriched.forEach(m => {
      rows.push([
        m.label,
        Math.round(m.customers),
        m.actualCustomers ?? "",
        Math.round(m.totalUnits),
        m.actualUnits ?? "",
        Math.round(m.mrr),
        m.actualRevenue ?? "",
        m.actualRevenue != null ? Math.round(m.actualRevenue - m.mrr) : ""
      ]);
    });
    const csv = rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `LetQuickly-actuals-${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div data-screen-label="02 Actuals">
      {/* Summary row */}
      <div className="kpi-row">
        <div className="kpi hero">
          <div className="kl">Actual revenue YTD</div>
          <div className="kv">{aFmt$Full(totalActualRev)}</div>
          <div className="kf">{monthsWithRev.length} of 12 months entered</div>
        </div>
        <div className="kpi">
          <div className="kl">Plan for same months</div>
          <div className="kv">{aFmt$Full(totalPlanRev)}</div>
          <div className="kf">Expected MRR sum</div>
        </div>
        <div className="kpi">
          <div className="kl">Variance vs plan</div>
          <div className="kv" style={{ color: variancePct >= 0 ? "var(--mint)" : "var(--coral)" }}>
            {variancePct >= 0 ? "+" : ""}{variancePct.toFixed(1)}%
          </div>
          <div className={"kf " + (variancePct >= 0 ? "up" : "dn")}>
            {variancePct >= 0 ? "▲ Ahead of plan" : "▼ Behind plan"}
          </div>
        </div>
        <div className="kpi">
          <div className="kl">FY target attainment</div>
          <div className="kv">{target > 0 ? Math.round((actualCumAtLast / target) * 100) : 0}%</div>
          <div className="kf">{aFmt$Full(actualCumAtLast)} / {aFmt$Full(target)}</div>
        </div>
      </div>

      {/* Variance chart */}
      <div className="card">
        <div className="card-h">
          <div>
            <h2>Plan vs Reality — cumulative</h2>
            <div className="desc">Solid mint = plan · dashed = your actuals · gap shows under/over performance</div>
          </div>
          <div className="legend">
            <span><i style={{ background: "var(--mint)" }}></i>Plan</span>
            <span><i style={{ background: "var(--violet)" }}></i>Actual</span>
          </div>
        </div>
        <VarianceChart months={enriched} target={target} />
      </div>

      {/* Entry table */}
      <div className="card">
        <div className="card-h">
          <div>
            <h2>Month-end actuals · enter your real data</h2>
            <div className="desc">Type in real customers, units onboarded, and revenue for each month. Saves automatically.</div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button className="btn" onClick={clearAll}>Clear all</button>
            <button className="btn primary" onClick={exportCsv}>Export CSV</button>
          </div>
        </div>
        <div className="table-wrap">
          <table className="months actuals-table">
            <thead>
              <tr>
                <th rowSpan="2">Month</th>
                <th colSpan="2" style={{ textAlign: "center", borderBottom: "1px solid var(--line)" }}>Customers</th>
                <th colSpan="2" style={{ textAlign: "center", borderBottom: "1px solid var(--line)" }}>Units</th>
                <th colSpan="2" style={{ textAlign: "center", borderBottom: "1px solid var(--line)" }}>Revenue</th>
                <th rowSpan="2" style={{ textAlign: "right" }}>Δ Revenue</th>
              </tr>
              <tr>
                <th style={{ textAlign: "right", fontSize: 9.5 }}>Plan</th>
                <th style={{ textAlign: "right", fontSize: 9.5, color: "var(--violet)" }}>Actual</th>
                <th style={{ textAlign: "right", fontSize: 9.5 }}>Plan</th>
                <th style={{ textAlign: "right", fontSize: 9.5, color: "var(--violet)" }}>Actual</th>
                <th style={{ textAlign: "right", fontSize: 9.5 }}>Plan</th>
                <th style={{ textAlign: "right", fontSize: 9.5, color: "var(--violet)" }}>Actual</th>
              </tr>
            </thead>
            <tbody>
              {enriched.map((m, i) => {
                const variance = m.actualRevenue != null ? m.actualRevenue - m.mrr : null;
                const ahead = variance != null && variance >= 0;
                return (
                  <tr key={i} className={i % 3 === 2 ? "q" : ""}>
                    <td className="month-name">{m.label}</td>
                    <td style={{ textAlign: "right", color: "var(--text-mute)" }}>{aFmtN(m.customers)}</td>
                    <td style={{ textAlign: "right" }}>
                      <input className="editable actual" type="number" min="0" step="1"
                        value={m.actualCustomers ?? ""}
                        placeholder="—"
                        onChange={(e) => update(i, "customers", e.target.value)} />
                    </td>
                    <td style={{ textAlign: "right", color: "var(--text-mute)" }}>{aFmtN(m.totalUnits)}</td>
                    <td style={{ textAlign: "right" }}>
                      <input className="editable actual" type="number" min="0" step="1"
                        value={m.actualUnits ?? ""}
                        placeholder="—"
                        onChange={(e) => update(i, "units", e.target.value)} />
                    </td>
                    <td style={{ textAlign: "right", color: "var(--text-mute)" }}>{aFmt$Full(m.mrr)}</td>
                    <td style={{ textAlign: "right" }}>
                      <input className="editable actual" type="number" min="0" step="1"
                        value={m.actualRevenue ?? ""}
                        placeholder="—"
                        onChange={(e) => update(i, "revenue", e.target.value)} />
                    </td>
                    <td style={{ textAlign: "right" }}>
                      {variance != null ? (
                        <span className={"badge " + (ahead ? "" : "miss")}>
                          {ahead ? "+" : ""}{aFmt$(variance)}
                        </span>
                      ) : (
                        <span style={{ color: "var(--text-dim)", fontSize: 11 }}>—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Insight panel */}
      {monthsWithRev.length >= 2 && (
        <div className="card" style={{ borderColor: "oklch(0.78 0.16 155 / 0.18)" }}>
          <div className="card-h">
            <div>
              <h2>What this means</h2>
              <div className="desc">Auto-generated insights from your actuals</div>
            </div>
          </div>
          <Insights enriched={enriched} target={target} variancePct={variancePct} />
        </div>
      )}
    </div>
  );
}

function VarianceChart({ months, target, height = 280 }) {
  const wrapRef = React.useRef(null);
  const [w, setW] = React.useState(800);
  React.useEffect(() => {
    const ro = new ResizeObserver(() => { if (wrapRef.current) setW(wrapRef.current.clientWidth); });
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);

  const padL = 58, padR = 22, padT = 18, padB = 32;
  const W = w, H = height;
  const cw = W - padL - padR, ch = H - padT - padB;

  const planVals = months.map(m => m.cumRevenue);
  const actualVals = months.map(m => m.cumActual);
  const maxVal = Math.max(target * 1.05, ...planVals, ...actualVals.filter(v => v != null));

  const xAt = (i) => padL + (i / 11) * cw;
  const yAt = (v) => padT + ch - (v / maxVal) * ch;

  const planPath = planVals.map((v, i) => `${i === 0 ? "M" : "L"}${xAt(i)},${yAt(v)}`).join(" ");

  // Actual path: connect only consecutive entered months
  const actualSegments = [];
  let curr = [];
  actualVals.forEach((v, i) => {
    if (v != null) { curr.push([xAt(i), yAt(v), i]); }
    else if (curr.length) { actualSegments.push(curr); curr = []; }
  });
  if (curr.length) actualSegments.push(curr);

  return (
    <div className="chart-wrap" ref={wrapRef}>
      <svg className="chart-svg" viewBox={`0 0 ${W} ${H}`}>
        <defs>
          <linearGradient id="violet-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="oklch(0.72 0.16 280)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="oklch(0.72 0.16 280)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g className="grid">
          {Array.from({ length: 6 }).map((_, i) => {
            const y = padT + (i / 5) * ch;
            return <line key={i} x1={padL} x2={W - padR} y1={y} y2={y} />;
          })}
        </g>
        <g className="axis">
          {Array.from({ length: 6 }).map((_, i) => {
            const v = maxVal - (i / 5) * maxVal;
            const y = padT + (i / 5) * ch;
            return <text key={i} x={padL - 8} y={y + 3} textAnchor="end">{aFmt$(v)}</text>;
          })}
        </g>
        <g className="axis">
          {months.map((m, i) => (
            <text key={i} x={xAt(i)} y={H - padB + 16} textAnchor="middle">{m.label.split(" ")[0]}</text>
          ))}
        </g>

        <line className="line-target" x1={padL} x2={W - padR} y1={yAt(target)} y2={yAt(target)} />

        {/* Plan line (mint) */}
        <path className="line-main" d={planPath} />
        {planVals.map((v, i) => <circle key={i} className="dot" cx={xAt(i)} cy={yAt(v)} r="3" />)}

        {/* Actual segments (violet) */}
        {actualSegments.map((seg, si) => {
          const path = seg.map((p, i) => `${i === 0 ? "M" : "L"}${p[0]},${p[1]}`).join(" ");
          return (
            <g key={si}>
              <path d={path} fill="none" stroke="oklch(0.72 0.16 280)" strokeWidth="2.5" strokeDasharray="6 4" />
              {seg.map((p, i) => (
                <circle key={i} cx={p[0]} cy={p[1]} r="4"
                  fill="oklch(0.72 0.16 280)" stroke="var(--bg-card)" strokeWidth="2" />
              ))}
            </g>
          );
        })}

        {/* Gap shading between plan and actual at last entered month */}
        {(() => {
          const lastIdx = actualVals.map((v, i) => v != null ? i : -1).filter(i => i >= 0).pop();
          if (lastIdx == null || lastIdx < 0) return null;
          const py = yAt(planVals[lastIdx]);
          const ay = yAt(actualVals[lastIdx]);
          return (
            <g>
              <line x1={xAt(lastIdx)} x2={xAt(lastIdx)} y1={py} y2={ay}
                stroke="var(--text-mute)" strokeWidth="1" strokeDasharray="2 2" />
              <text x={xAt(lastIdx) + 8} y={(py + ay) / 2 + 3}
                style={{ fill: "var(--text-mute)", fontSize: 10, fontFamily: "var(--mono)" }}>
                gap {aFmt$(Math.abs(planVals[lastIdx] - actualVals[lastIdx]))}
              </text>
            </g>
          );
        })()}
      </svg>
    </div>
  );
}

function Insights({ enriched, target, variancePct }) {
  const monthsWithRev = enriched.filter(m => m.actualRevenue != null);
  const monthsWithCust = enriched.filter(m => m.actualCustomers != null);
  const monthsWithUnits = enriched.filter(m => m.actualUnits != null);

  const insights = [];

  // Revenue trend
  if (variancePct < -10) {
    insights.push({
      tone: "warn",
      title: "Revenue is materially behind plan",
      body: `You're ${Math.abs(variancePct).toFixed(0)}% under plan across ${monthsWithRev.length} months. Re-run the model with realistic new-customer numbers — the plan inputs may be too aggressive.`
    });
  } else if (variancePct > 10) {
    insights.push({
      tone: "good",
      title: "Outperforming plan — raise the target",
      body: `You're ${variancePct.toFixed(0)}% ahead. Consider increasing FY target or accelerating hiring on the action plan.`
    });
  } else {
    insights.push({
      tone: "neutral",
      title: "Tracking close to plan",
      body: `Within ±10% of plan. Stay the course; revisit assumptions quarterly.`
    });
  }

  // Customer attainment
  if (monthsWithCust.length >= 2) {
    const lastCust = monthsWithCust[monthsWithCust.length - 1];
    const planC = lastCust.customers;
    const actC = lastCust.actualCustomers;
    const diff = actC - planC;
    const pct = planC > 0 ? (diff / planC) * 100 : 0;
    if (Math.abs(pct) > 15) {
      insights.push({
        tone: pct > 0 ? "good" : "warn",
        title: pct > 0 ? "Customer acquisition outpacing plan" : "Customer acquisition behind plan",
        body: `${lastCust.label}: ${aFmtN(actC)} actual vs ${aFmtN(planC)} planned (${pct > 0 ? "+" : ""}${pct.toFixed(0)}%). ${pct < 0 ? "Double down on outbound — events, founder cold-DMs, referral incentives." : "Make sure CSM capacity scales — onboarding bottleneck is the next risk."}`
      });
    }
  }

  // Units / customer (ARPU proxy)
  if (monthsWithCust.length >= 1 && monthsWithUnits.length >= 1) {
    const last = [...enriched].reverse().find(m => m.actualCustomers != null && m.actualUnits != null);
    if (last) {
      const actUpc = last.actualUnits / last.actualCustomers;
      const planUpc = last.totalUnits / last.customers;
      const diffPct = planUpc > 0 ? ((actUpc - planUpc) / planUpc) * 100 : 0;
      if (Math.abs(diffPct) > 15) {
        insights.push({
          tone: diffPct > 0 ? "good" : "warn",
          title: diffPct > 0 ? "Customers are larger than planned" : "Customers are smaller than planned",
          body: `Real avg ${actUpc.toFixed(1)} units/customer vs ${planUpc.toFixed(1)} in plan. ${diffPct < 0 ? "Either tighten your ICP to bigger PMs, or adjust the plan upward on customer count." : "Lean into the mid-market — your ICP is bigger than expected."}`
        });
      }
    }
  }

  // Pace check
  if (monthsWithRev.length >= 3) {
    const recent3 = monthsWithRev.slice(-3);
    const recentTotal = recent3.reduce((s, m) => s + m.actualRevenue, 0);
    const recentPlan = recent3.reduce((s, m) => s + m.mrr, 0);
    const pace = recentPlan > 0 ? (recentTotal / recentPlan) * 100 : 0;
    insights.push({
      tone: pace >= 95 ? "good" : pace >= 80 ? "neutral" : "warn",
      title: `Last-3-month pace · ${pace.toFixed(0)}% of plan`,
      body: pace >= 95
        ? "Recent momentum strong. Lock in the playbook that's working."
        : pace >= 80
        ? "Slightly behind recent plan. Review SDR meeting volume + close rate."
        : "Recent months are well below plan. Trigger the Q-end action plan immediately — don't wait for the EOFY."
    });
  }

  return (
    <div className="insights">
      {insights.map((ins, i) => (
        <div key={i} className={"insight " + ins.tone}>
          <div className="ins-dot"></div>
          <div>
            <div className="ins-title">{ins.title}</div>
            <div className="ins-body">{ins.body}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

Object.assign(window, { ActualsTab, VarianceChart });
