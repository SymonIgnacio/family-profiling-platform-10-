"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const palette = {
  dark: "#1f1f1d",
  teal: "#1d7b72",
  amber: "#d38a24",
  rust: "#b44f25",
  stone: "#8a8479",
  line: "rgba(31,31,29,0.08)",
  grid: "rgba(31,31,29,0.08)",
};

type ActivityPoint = {
  week: string;
  draft: number;
  submitted: number;
  review: number;
};

type StatusPoint = {
  label: string;
  value: number;
  color?: string;
};

type RiskPoint = {
  barangay: string;
  high: number;
  elevated: number;
  stable: number;
};

type ValuePoint = {
  label: string;
  value: number;
  color?: string;
};

const tooltipStyle = {
  borderRadius: "14px",
  border: `1px solid ${palette.line}`,
  boxShadow: "0 12px 24px rgba(31,31,29,0.08)",
  backgroundColor: "rgba(255,255,255,0.98)",
  fontSize: "12px",
};

export function ProfileActivityChart({ data }: { data: ActivityPoint[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 0, left: -18, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={palette.grid} />
          <XAxis
            dataKey="week"
            tick={{ fill: palette.stone, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis tick={{ fill: palette.stone, fontSize: 11 }} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Area
            type="monotone"
            dataKey="draft"
            stackId="profiles"
            stroke={palette.dark}
            fill={palette.dark}
            fillOpacity={0.12}
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey="submitted"
            stackId="profiles"
            stroke={palette.teal}
            fill={palette.teal}
            fillOpacity={0.2}
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey="review"
            stackId="profiles"
            stroke={palette.amber}
            fill={palette.amber}
            fillOpacity={0.22}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusMixChart({ data }: { data: StatusPoint[] }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const colors = [palette.dark, palette.teal, palette.amber];

  return (
    <div className="grid gap-3 lg:grid-cols-[180px_1fr]">
      <div className="relative h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="label"
              innerRadius={48}
              outerRadius={72}
              paddingAngle={2}
              strokeWidth={0}
              isAnimationActive={false}
            >
              {data.map((item, index) => (
                <Cell key={item.label} fill={item.color ?? colors[index % colors.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-3xl font-semibold text-[var(--foreground)]">
            {total}
          </span>
          <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--muted)]">
            profiles
          </span>
        </div>
      </div>

      <div className="space-y-2">
        {data.map((item, index) => (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-white/75 px-3 py-2"
          >
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.color ?? colors[index % colors.length] }}
              />
              <span className="text-sm text-[var(--foreground)]">{item.label}</span>
            </div>
            <span className="text-sm font-medium text-[var(--foreground)]">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ValueDonutChart({
  data,
  totalLabel = "records",
}: {
  data: ValuePoint[];
  totalLabel?: string;
}) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const colors = [
    palette.teal,
    palette.amber,
    palette.rust,
    palette.dark,
    palette.stone,
  ];

  return (
    <div className="grid gap-3 lg:grid-cols-[180px_1fr]">
      <div className="relative h-48">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="label"
              innerRadius={48}
              outerRadius={72}
              paddingAngle={2}
              strokeWidth={0}
              isAnimationActive={false}
            >
              {data.map((item, index) => (
                <Cell
                  key={item.label}
                  fill={item.color ?? colors[index % colors.length]}
                />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-3xl font-semibold text-[var(--foreground)]">
            {total}
          </span>
          <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--muted)]">
            {totalLabel}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        {data.map((item, index) => (
          <div
            key={item.label}
            className="flex items-center justify-between rounded-2xl border border-[var(--line)] bg-white/75 px-3 py-2"
          >
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: item.color ?? colors[index % colors.length] }}
              />
              <span className="text-sm text-[var(--foreground)]">{item.label}</span>
            </div>
            <span className="text-sm font-medium text-[var(--foreground)]">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RiskByBarangayChart({ data }: { data: RiskPoint[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
          <CartesianGrid horizontal={false} stroke={palette.grid} />
          <XAxis type="number" tick={{ fill: palette.stone, fontSize: 11 }} tickLine={false} axisLine={false} />
          <YAxis
            dataKey="barangay"
            type="category"
            tick={{ fill: palette.stone, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={74}
          />
          <Tooltip contentStyle={tooltipStyle} />
          <Bar dataKey="high" fill={palette.rust} radius={[0, 8, 8, 0]} isAnimationActive={false} />
          <Bar dataKey="elevated" fill={palette.amber} radius={[0, 8, 8, 0]} isAnimationActive={false} />
          <Bar dataKey="stable" fill={palette.teal} radius={[0, 8, 8, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function HorizontalValueChart({
  data,
}: {
  data: ValuePoint[];
}) {
  const colors = [
    palette.teal,
    palette.amber,
    palette.rust,
    palette.dark,
    palette.stone,
  ];

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 8, right: 0, left: 0, bottom: 0 }}
        >
          <CartesianGrid horizontal={false} stroke={palette.grid} />
          <XAxis
            type="number"
            tick={{ fill: palette.stone, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            dataKey="label"
            type="category"
            tick={{ fill: palette.stone, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={116}
          />
          <Tooltip contentStyle={tooltipStyle} />
          <Bar dataKey="value" radius={[0, 8, 8, 0]} isAnimationActive={false}>
            {data.map((item, index) => (
              <Cell
                key={item.label}
                fill={item.color ?? colors[index % colors.length]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function AssistanceMixChart({ data }: { data: ValuePoint[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
          <CartesianGrid horizontal={false} stroke={palette.grid} />
          <XAxis type="number" tick={{ fill: palette.stone, fontSize: 11 }} tickLine={false} axisLine={false} />
          <YAxis
            dataKey="label"
            type="category"
            tick={{ fill: palette.stone, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={68}
          />
          <Tooltip contentStyle={tooltipStyle} />
          <Bar dataKey="value" fill={palette.teal} radius={[0, 8, 8, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DataQualityChart({ data }: { data: ValuePoint[] }) {
  return (
    <div className="h-56">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 0, left: -18, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke={palette.grid} />
          <XAxis
            dataKey="label"
            tick={{ fill: palette.stone, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis tick={{ fill: palette.stone, fontSize: 11 }} tickLine={false} axisLine={false} />
          <Tooltip contentStyle={tooltipStyle} />
          <Bar dataKey="value" radius={[8, 8, 0, 0]} isAnimationActive={false}>
            {data.map((item, index) => (
              <Cell
                key={item.label}
                fill={item.color ?? [palette.rust, palette.amber, palette.teal, palette.stone, palette.dark][index % 5]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
