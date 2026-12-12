import { Box, Typography } from '@mui/material';

export function BarChart({ data, height = 150, max, color = 'var(--blue)', highlight, unit = '' }) {
  const W = 320, H = height, pad = 22;
  const mx = max || Math.max(...data.map((d) => d.value), 1);
  const step = W / data.length;
  const bw = Math.min(30, step * 0.56);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`Bar chart: ${data.map((d) => `${d.label} ${d.value}${unit}`).join(', ')}`}>
      {[0.25, 0.5, 0.75, 1].map((t) => (
        <line key={t} x1="0" x2={W} y1={(H - pad - 8) * (1 - t) + 8} y2={(H - pad - 8) * (1 - t) + 8} stroke="var(--line)" strokeDasharray="3 4" />
      ))}
      {data.map((d, i) => {
        const h = (H - pad - 8) * (d.value / mx);
        const x = step * i + (step - bw) / 2;
        const y = H - pad - h;
        return (
          <g key={i}>
            <rect x={x} y={y} width={bw} height={Math.max(h, 2)} rx="3" fill={d.color || color} opacity={highlight == null || highlight === i ? 1 : 0.5} />
            <text x={x + bw / 2} y={y - 5} textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--text-2)">{d.value}{unit}</text>
            <text x={x + bw / 2} y={H - 6} textAnchor="middle" fontSize="10.5" fill="var(--muted)">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function Donut({ segments, size = 140, thickness = 16, center }) {
  const r = (size - thickness) / 2;
  const c = 2 * Math.PI * r;
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  let off = 0;
  return (
    <div style={{ position: 'relative', width: size, height: size, flex: 'none' }} role="img"
      aria-label={`Donut chart: ${segments.map((s) => `${s.label} ${s.value}`).join(', ')}`}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--grey-bg)" strokeWidth={thickness} />
        {segments.filter((s) => s.value > 0).map((s, i) => {
          const len = Math.max((c * s.value) / total - 3, 0);
          const el = <circle key={i} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={s.color} strokeWidth={thickness}
            strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-off} strokeLinecap="round" />;
          off += (c * s.value) / total;
          return el;
        })}
      </svg>
      <div className="donut-center">{center}</div>
    </div>
  );
}

export function DeptBars({ items }) {
  const rows=items.filter(d=>d.total>0); const W=720,L=155,R=45,T=42,H=Math.max(120,T+rows.length*36+35),pw=W-L-R;
  return <Box><Typography variant="caption">Department attendance</Typography><Box sx={{overflowX:'auto'}}><svg viewBox={`0 0 ${W} ${H}`} style={{width:'100%',minWidth:420}} role="img" aria-label="Department attendance percentages"><rect x={W/2-65} y="8" width="12" height="12" fill="#1F2A44"/><text x={W/2-47} y="18" fontSize="12" fill="currentColor">Attendance %</text>{[0,25,50,75,100].map(v=><g key={v}><line x1={L+pw*v/100} x2={L+pw*v/100} y1={T-5} y2={H-28} stroke="var(--line)"/><text x={L+pw*v/100} y={H-10} fontSize="11" textAnchor="middle" fill="currentColor">{v}%</text></g>)}{rows.map((d,i)=>{const pct=Math.max(0,Math.min(100,Math.round(d.present/d.total*100)));return <g key={d.name} tabIndex={0} aria-label={`${d.name}: ${pct}%`}><title>{d.name}: {d.present}/{d.total} present ({pct}%)</title><text x={L-9} y={T+i*36+18} textAnchor="end" fontSize="12" fill="currentColor">{d.name}</text><rect x={L} y={T+i*36} width={pw*pct/100} height="25" fill="#1F2A44"/><text x={L+pw*pct/100+5} y={T+i*36+17} fontSize="11" fill="currentColor">{pct}%</text></g>})}</svg></Box>{!rows.length&&<Typography variant="caption">No departments available.</Typography>}</Box>;
}

export function Legend({ items }) {
  return (
    <div className="legend">
      {items.map((i) => (
        <div key={i.label} className="legend-item">
          <i style={{ background: i.color }} />
          <span className="grow truncate">{i.label}</span>
          <b>{i.value}</b>
        </div>
      ))}
    </div>
  );
}
