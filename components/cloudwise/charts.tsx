'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PlanCost } from '@/lib/cloudwise/cost';

const PALETTE = ['#06b6d4', '#3b82f6', '#22c55e', '#f59e0b', '#f43f5e'];

const axisStyle = { fill: '#94a3b8', fontSize: 12 };
const gridStroke = 'rgba(148,163,184,0.12)';

const tooltipStyle = {
  backgroundColor: 'rgba(10,20,40,0.95)',
  border: '1px solid rgba(56,189,248,0.3)',
  borderRadius: '8px',
  color: '#e2e8f0',
};

function inr(n: number) {
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

export function PlanCostBarChart({ plans }: { plans: PlanCost[] }) {
  const data = plans.map((p) => ({
    name: p.label.split(' (')[0],
    Compute: Math.round(p.compute),
    Storage: Math.round(p.storage),
    Transfer: Math.round(p.transfer),
  }));

  return (
    <ResponsiveContainer width="100%" height={340}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
        <XAxis dataKey="name" tick={axisStyle} tickLine={false} axisLine={{ stroke: gridStroke }} interval={0} angle={-12} dy={8} height={50} />
        <YAxis tick={axisStyle} tickLine={false} axisLine={false} tickFormatter={(v: number) => '₹' + v.toLocaleString('en-IN')} width={80} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => inr(Number(v))} cursor={{ fill: 'rgba(56,189,248,0.06)' }} />
        <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
        <Bar dataKey="Compute" stackId="a" fill="#06b6d4" radius={[0, 0, 0, 0]} />
        <Bar dataKey="Storage" stackId="a" fill="#3b82f6" />
        <Bar dataKey="Transfer" stackId="a" fill="#22c55e" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function PlanTotalPie({ plans }: { plans: PlanCost[] }) {
  const data = plans.map((p) => ({ name: p.label.split(' (')[0], value: Math.round(p.total) }));
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={3} stroke="none">
          {data.map((_, i) => (
            <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
          ))}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => inr(Number(v))} />
        <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function TrafficInstancesChart({
  hours,
}: {
  hours: { hour: number; trafficRps: number; dynamicInstances: number; fixedInstances: number; slaBreach: boolean }[];
}) {
  const data = hours.map((h) => ({
    hour: `${h.hour}:00`,
    Traffic: h.trafficRps,
    Dynamic: h.dynamicInstances,
    Fixed: h.fixedInstances,
  }));

  return (
    <ResponsiveContainer width="100%" height={340}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
        <XAxis dataKey="hour" tick={{ ...axisStyle, fontSize: 10 }} tickLine={false} axisLine={{ stroke: gridStroke }} interval={1} />
        <YAxis yAxisId="left" tick={axisStyle} tickLine={false} axisLine={false} />
        <YAxis yAxisId="right" orientation="right" tick={axisStyle} tickLine={false} axisLine={false} width={40} />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
        <Bar yAxisId="right" dataKey="Dynamic" name="Dynamic instances" fill="#06b6d4" radius={[3, 3, 0, 0]} fillOpacity={0.85} />
        <Line yAxisId="right" type="stepAfter" dataKey="Fixed" name="Fixed (peak) instances" stroke="#f43f5e" strokeWidth={2} dot={false} />
        <Line yAxisId="left" type="monotone" dataKey="Traffic" name="Traffic (req/s)" stroke="#3b82f6" strokeWidth={2} dot={false} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

export function BreakEvenChart({
  points,
}: {
  points: { month: number; onPremiseCumulative: number; cloudCumulative: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height={340}>
      <LineChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
        <XAxis dataKey="month" tick={axisStyle} tickLine={false} axisLine={{ stroke: gridStroke }} tickFormatter={(m: number) => `${m}mo`} />
        <YAxis tick={axisStyle} tickLine={false} axisLine={false} tickFormatter={(v: number) => '₹' + (v / 1000).toFixed(0) + 'k'} width={70} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => inr(Number(v))} labelFormatter={(m) => `Month ${m}`} />
        <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
        <Line type="monotone" dataKey="cloudCumulative" name="Cloud (cumulative)" stroke="#06b6d4" strokeWidth={2.5} dot={false} />
        <Line type="monotone" dataKey="onPremiseCumulative" name="On-premise (cumulative)" stroke="#f59e0b" strokeWidth={2.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function MixedPlanChart({
  perHour,
}: {
  perHour: { hour: number; reserved: number; onDemand: number }[];
}) {
  const data = perHour.map((h) => ({ hour: `${h.hour}:00`, Reserved: h.reserved, 'On-Demand': h.onDemand }));
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
        <XAxis dataKey="hour" tick={{ ...axisStyle, fontSize: 10 }} tickLine={false} axisLine={{ stroke: gridStroke }} interval={1} />
        <YAxis tick={axisStyle} tickLine={false} axisLine={false} width={40} />
        <Tooltip contentStyle={tooltipStyle} />
        <Legend wrapperStyle={{ color: '#94a3b8', fontSize: 12 }} />
        <Bar dataKey="Reserved" stackId="m" fill="#3b82f6" />
        <Bar dataKey="On-Demand" stackId="m" fill="#06b6d4" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
