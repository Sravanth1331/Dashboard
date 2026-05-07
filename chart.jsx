/* chart.jsx — Revenue trajectory chart with custom target */

const fmt$ = (n) => {
  if (n >= 1000000) return "$" + (n / 1000000).toFixed(n >= 10000000 ? 0 : 1) + "M";
  if (n >= 1000) return "$" + (n / 1000).toFixed(n >= 10000 ? 0 : 1) + "k";
  return "$" + Math.round(n);
};
const fmt$Full = (n) => "$" + Math.round(n).toLocaleString();
const fmtN = (n) => Math.round(n).toLocaleString();

function fmtTargetShort(v) {
  if (v >= 1000000) return "$" + (v / 1000000).toFixed(v % 1000000 === 0 ? 0 : 1) + "M";
  if (v >= 1000) return "$" + (v / 1000).toFixed(0) + "K";
  return "$" + v;
}

function RevenueChart({ months, target = 100000, height = 320 }) {
  const wrapRef = React.useRef(null);
  const [w, setW] = React.useState(800);
  const [hover, setHover] = React.useState(null);

  React.useEffect(() => {
    const ro = new ResizeObserver(() => {
      if (wrapRef.current) setW(wrapRef.current.clientWidth);
    });
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);

  const padL = 58, padR = 22, padT = 18, padB = 32;
  const W = w, H = height;
  const cw = W - padL - padR, ch = H - padT - padB;

  const targetLine = months.map((_, i) => (target / 12) * (i + 1));
  const maxVal = Math.max(target * 1.1, ...months.map(m => m.cumRevenue), ...targetLine);
  const yTicks = 5;

  const xAt = (i) => padL + (i / 11) * cw;
  const yAt = (v) => padT + ch - (v / maxVal) * ch;

  const pts = months.map((m, i) => [xAt(i), yAt(m.cumRevenue)]);
  const pathLine = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(" ");
  const pathArea = pathLine + ` L${xAt(11)},${yAt(0)} L${xAt(0)},${yAt(0)} Z`;

  const targetPts = targetLine.map((v, i) => [xAt(i), yAt(v)]);
  const targetPath = targetPts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(" ");

  const hitIdx = months.findIndex(m => m.cumRevenue >= target);

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const ratio = (x - padL) / cw;
    const i = Math.round(ratio * 11);
    if (i >= 0 && i <= 11) {
      setHover({ i, x: xAt(i), y: yAt(months[i].cumRevenue) });
    }
  };

  return (
    <div className="chart-wrap" ref={wrapRef}>
      <svg className="chart-svg" viewBox={`0 0 ${W} ${H}`} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id="mint-grad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="oklch(0.78 0.16 155)" stopOpacity="0.5" />
            <stop offset="100%" stopColor="oklch(0.78 0.16 155)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <g className="grid">
          {Array.from({ length: yTicks + 1 }).map((_, i) => {
            const y = padT + (i / yTicks) * ch;
            return <line key={i} x1={padL} x2={W - padR} y1={y} y2={y} />;
          })}
        </g>

        <g className="axis">
          {Array.from({ length: yTicks + 1 }).map((_, i) => {
            const v = maxVal - (i / yTicks) * maxVal;
            const y = padT + (i / yTicks) * ch;
            return <text key={i} x={padL - 8} y={y + 3} textAnchor="end">{fmt$(v)}</text>;
          })}
        </g>

        <g className="axis">
          {months.map((m, i) => (
            <text key={i} x={xAt(i)} y={H - padB + 16} textAnchor="middle">{m.label.split(" ")[0]}</text>
          ))}
        </g>

        {/* target line at top */}
        <line className="line-target" x1={padL} x2={W - padR} y1={yAt(target)} y2={yAt(target)} />
        <text x={W - padR} y={yAt(target) - 5} textAnchor="end"
          style={{ fill: "var(--text-mute)", fontSize: 10, fontFamily: "var(--mono)" }}>
          {fmtTargetShort(target)} target
        </text>

        {/* Linear straight-line target */}
        <path className="line-target" d={targetPath} style={{ opacity: 0.6 }} />

        <path className="area" d={pathArea} />
        <path className="line-main" d={pathLine} />

        {pts.map((p, i) => (
          <circle key={i} className="dot" cx={p[0]} cy={p[1]} r="3.5" />
        ))}

        {hitIdx >= 0 && (
          <g>
            <circle className="ms" cx={xAt(hitIdx)} cy={yAt(months[hitIdx].cumRevenue)} r="9" />
            <circle cx={xAt(hitIdx)} cy={yAt(months[hitIdx].cumRevenue)} r="3.5" fill="var(--mint)" />
            <text className="ms-text" x={xAt(hitIdx)} y={yAt(months[hitIdx].cumRevenue) - 16} textAnchor="middle">
              {fmtTargetShort(target)} hit · {months[hitIdx].label}
            </text>
          </g>
        )}

        {hover && (
          <g>
            <line className="hover-line" x1={hover.x} x2={hover.x} y1={padT} y2={H - padB} />
            <circle cx={hover.x} cy={hover.y} r="5" fill="var(--mint)"
              stroke="var(--bg-card)" strokeWidth="2" />
          </g>
        )}
      </svg>
      {hover && (
        <div className="tooltip show" style={{ left: hover.x, top: hover.y }}>
          <div className="tt-label">{months[hover.i].label}</div>
          <div className="tt-row"><span>Cum revenue</span><span>{fmt$Full(months[hover.i].cumRevenue)}</span></div>
          <div className="tt-row"><span>MRR</span><span>{fmt$Full(months[hover.i].mrr)}</span></div>
          <div className="tt-row"><span>Customers</span><span>{fmtN(months[hover.i].customers)}</span></div>
          <div className="tt-row"><span>Units</span><span>{fmtN(months[hover.i].totalUnits)}</span></div>
        </div>
      )}
    </div>
  );
}

window.RevenueChart = RevenueChart;
window.lqFmt = { fmt$, fmt$Full, fmtN };
