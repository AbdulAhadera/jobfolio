/**
 * ChartPanel.jsx - The single Recharts bar chart used on the Employer and Officer dashboards.
 * Bar color comes from the accent theme variable (change it in index.css). Skeleton while loading.
 * props: data (array), xKey (label field), yKey (number field), title, subtitle, loading
 */
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import Panel from './Panel.jsx';
import { Skeleton } from './Skeleton.jsx';

export default function ChartPanel({ title, subtitle, data, xKey, yKey, loading }) {
  return (
    <Panel title={title} subtitle={subtitle}>
      <div className="h-64 w-full">
        {loading ? (
          <div className="flex h-full items-end gap-4 px-4 pb-6">
            {[55, 80, 40, 65, 30, 50, 20].map((h, i) => <Skeleton key={i} className="flex-1" style={{ height: `${h}%` }} />)}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid stroke="var(--color-line)" vertical={false} />
              <XAxis dataKey={xKey} tick={{ fill: 'var(--color-muted)', fontSize: 12 }} stroke="var(--color-line-strong)" tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: 'var(--color-muted)', fontSize: 12 }} stroke="transparent" />
              <Tooltip
                cursor={{ fill: 'var(--color-accent-soft)' }}
                contentStyle={{ borderRadius: 4, border: '1px solid var(--color-line)', fontSize: 13 }}
              />
              <Bar dataKey={yKey} fill="var(--color-accent)" radius={[3, 3, 0, 0]} maxBarSize={44} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </Panel>
  );
}
