/* widgets.jsx — Dashboard widgets for LetQuickly.AI */

const { fmt$, fmt$Full, fmtN } = window.lqFmt;

function Kpi({ label, value, unit, foot, footTone }) {
  return (
    <div className="kpi">
      <div className="kl">{label}</div>
      <div className="kv">{value}{unit && <span className="unit">{unit}</span>}</div>
      {foot && <div className={"kf " + (footTone || "")}>{foot}</div>}
    </div>
  );
}

function MonthsTable({ months, monthOverrides, onOverride, baseNew, baseUpc, target }) {
  return (
    <div className="table-wrap">
      <table className="months">
        <thead>
          <tr>
            <th>Month</th>
            <th style={{ textAlign: "right" }}>+New cust</th>
            <th style={{ textAlign: "right" }}>Units/cust</th>
            <th style={{ textAlign: "right" }}>Total cust</th>
            <th style={{ textAlign: "right" }}>Total units</th>
            <th style={{ textAlign: "right" }}>MRR</th>
            <th style={{ textAlign: "right" }}>Cum revenue</th>
            <th style={{ textAlign: "right" }}>vs target</th>
          </tr>
        </thead>
        <tbody>
          {months.map((m, i) => {
            const isQ = i % 3 === 2;
            const ov = monthOverrides[i] || {};
            const newVal = ov.newCustomers != null ? ov.newCustomers : baseNew;
            const upcVal = ov.unitsPerCustomer != null ? ov.unitsPerCustomer : baseUpc;
            const monthTarget = (target / 12) * (i + 1);
            const variance = m.cumRevenue - monthTarget;
            const hit = variance >= 0;
            return (
              <tr key={i} className={(isQ ? "q " : "") + (m.cumRevenue >= target ? "hit" : "")}>
                <td className="month-name">{m.label}{isQ && <span style={{ color: "var(--text-dim)", marginLeft: 6, fontSize: 10 }}>Q{Math.floor(i/3)+1}</span>}</td>
                <td style={{ textAlign: "right" }}>
                  <input className="editable" type="number" min="0" step="1" value={newVal}
                    onChange={(e) => onOverride(i, "newCustomers", e.target.value === "" ? null : Number(e.target.value))} />
                </td>
                <td style={{ textAlign: "right" }}>
                  <input className="editable" type="number" min="0" step="1" value={upcVal}
                    onChange={(e) => onOverride(i, "unitsPerCustomer", e.target.value === "" ? null : Number(e.target.value))} />
                </td>
                <td style={{ textAlign: "right" }}>{fmtN(m.customers)}</td>
                <td style={{ textAlign: "right" }}>{fmtN(m.totalUnits)}</td>
                <td style={{ textAlign: "right" }}>{fmt$Full(m.mrr)}</td>
                <td style={{ textAlign: "right" }}>{fmt$Full(m.cumRevenue)}</td>
                <td style={{ textAlign: "right" }}>
                  <span className={"badge " + (hit ? "" : "miss")}>
                    {hit ? "+" : ""}{fmt$(variance)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function SensitivityMatrix({ baseCfg, currentNew, currentPrice, target }) {
  const newCustOpts = [3, 8, 15, 30, 60, 120];
  const priceOpts = [1, 2, 3, 5, 7, 9];
  const grid = LQGrowth.sensitivity(baseCfg, newCustOpts, priceOpts);
  const closeThreshold = target * 0.7;

  return (
    <div className="matrix-wrap">
      <table className="matrix">
        <thead>
          <tr>
            <th className="rh">+ Cust / mo →<br/><span style={{ color: "var(--text-dim)" }}>Price ↓</span></th>
            {newCustOpts.map((n) => <th key={n}>{n}</th>)}
          </tr>
        </thead>
        <tbody>
          {priceOpts.map((p, ri) => (
            <tr key={p}>
              <td className="rh">${p}/unit</td>
              {newCustOpts.map((n, ci) => {
                const v = grid[ci][ri];
                const cls = v >= target ? "hit" : v >= closeThreshold ? "close" : "miss";
                const isYou = (n === Math.round(currentNew) && Math.abs(p - currentPrice) < 0.01);
                return (
                  <td key={n} className={"cell " + cls + (isYou ? " you" : "")} title={`${n} new cust/mo @ $${p}/unit → ${fmt$Full(v)}`}>
                    {fmt$(v)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ActionPlan({ tier, target }) {
  return (
    <div>
      <div className="plan-hd">
        <div className="plan-tier">
          <span className="num">{tier.id.toUpperCase()}</span>
          <span>{tier.label}</span>
        </div>
        <div className="plan-motion">
          <span className="lbl">Motion</span>{tier.motion}
        </div>
      </div>
      <div style={{ fontSize: 13, color: "var(--text-mute)", marginTop: 14, marginBottom: 14, lineHeight: 1.5 }}>
        {tier.tagline}
      </div>
      {tier.teamShape && (
        <div className="team-shape">
          <div className="ts-h">Team shape · who does what</div>
          <div className="ts-grid">
            {tier.teamShape.map((m, i) => (
              <div className="ts-row" key={i}>
                <div className="ts-role">{m.role}</div>
                <div className="ts-focus">{m.focus}</div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="plan-stages">
        {tier.stages.map((s, i) => (
          <div className="stage" key={i}>
            <div className="stage-h">
              <span className="ph">{s.phase}</span>
              <span className="meta">{s.actions.length} moves</span>
            </div>
            {s.headline && <div className="stage-headline">{s.headline}</div>}
            <ul className="stage-actions">
              {s.actions.map((a, j) => (
                typeof a === "string"
                  ? <li key={j}>{a}</li>
                  : (
                    <li key={j} className="action-rich">
                      <div className="a-t">{a.t}</div>
                      <div className="a-d">{a.d}</div>
                    </li>
                  )
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

Object.assign(window, { Kpi, MonthsTable, SensitivityMatrix, ActionPlan });
