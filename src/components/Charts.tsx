import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export function Sparkline({ seed, color, positive = true }: { seed: number; color: string; positive?: boolean }) {
  const points = Array.from({ length: 12 }, (_, index) => {
    const wave = Math.sin((index + seed) * 0.9) * 5 + Math.cos((index + seed) * 0.43) * 3;
    const trend = (index - 6) * (positive ? 0.42 : -0.3);
    return { value: 22 + wave + trend };
  });
  return (
    <div className="sparkline" aria-hidden="true">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points}>
          <defs>
            <linearGradient id={`spark-${seed}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.2} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area type="monotone" dataKey="value" stroke={color} strokeWidth={1.7} fill={`url(#spark-${seed})`} dot={false} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function TrendChart({ color, title }: { color: string; title: string }) {
  const data = Array.from({ length: 12 }, (_, index) => {
    const value = 45 + Math.sin(index * 0.82) * 8 + Math.cos(index * 0.38) * 5 + index * 1.15;
    const baseline = 42 + Math.cos(index * 0.65) * 5 + index * 0.82;
    return { month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][index], value: Math.round(value), baseline: Math.round(baseline) };
  });
  return (
    <div className="trend-chart">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.17} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#e8ece7" />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#929b92', fontSize: 10 }} dy={8} />
          <YAxis axisLine={false} tickLine={false} tick={{ fill: '#929b92', fontSize: 10 }} />
          <Tooltip contentStyle={{ border: '1px solid #e6eae5', borderRadius: 10, fontSize: 12, boxShadow: '0 8px 28px #25342112' }} labelStyle={{ color: '#536052', fontWeight: 700 }} />
          <Area type="monotone" dataKey="baseline" name="Reference" stroke="#b8c1b7" strokeDasharray="4 4" strokeWidth={1.5} fill="transparent" dot={false} />
          <Area type="monotone" dataKey="value" name={title} stroke={color} strokeWidth={2.2} fill="url(#trend-fill)" activeDot={{ r: 4, fill: color, stroke: '#fff', strokeWidth: 2 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
