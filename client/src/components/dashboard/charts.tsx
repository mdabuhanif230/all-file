"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const VOLT = "#cbff3d";
const IRIS = "#8b5cf6";
const SKY = "#38bdf8";
const MINT = "#3ddc97";
const AMBER = "#ffb454";
const ROSE = "#ff5c7a";
export const PIE_COLORS = [VOLT, IRIS, SKY, MINT, AMBER, ROSE, "#f4f4f6", "#9b9ba8"];

const tooltipStyle = {
  background: "#121218",
  border: "1px solid #24242e",
  borderRadius: 10,
  color: "#f4f4f6",
  fontSize: 12,
} as const;

const axis = { stroke: "#6a6a78", fontSize: 11, tickLine: false, axisLine: false };

function Empty({ text = "No data for this period yet." }: { text?: string }) {
  return (
    <div className="flex h-56 items-center justify-center text-xs text-faint">{text}</div>
  );
}

/** Monthly trend (sales / revenue / registrations) — shared by all dashboards. */
export function TrendChart({
  data,
  dataKey,
  color = VOLT,
  formatter = (v: number) => String(v),
}: {
  data: Array<Record<string, string | number>>;
  dataKey: string;
  color?: string;
  formatter?: (v: number) => string;
}) {
  if (!data?.length) return <Empty />;
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id={`fill-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.35} />
              <stop offset="100%" stopColor={color} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#24242e" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="month" {...axis} />
          <YAxis {...axis} width={54} tickFormatter={formatter} />
          <Tooltip
            contentStyle={tooltipStyle}
            cursor={{ stroke: "#3a3a48" }}
            formatter={(value) => [formatter(Number(value)), dataKey.replace(/([A-Z])/g, " $1").trim()]}
          />
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            strokeWidth={2.2}
            fill={`url(#fill-${dataKey})`}
            dot={{ r: 3, fill: color, strokeWidth: 0 }}
            activeDot={{ r: 5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Category / status distribution bars. */
export function BarsChart({
  data,
  labelKey,
  valueKey,
  color = IRIS,
}: {
  data: Array<Record<string, string | number>>;
  labelKey: string;
  valueKey: string;
  color?: string;
}) {
  if (!data?.length) return <Empty />;
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 6, right: 8, left: -22, bottom: 0 }}>
          <CartesianGrid stroke="#24242e" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey={labelKey} {...axis} interval={0} angle={-18} textAnchor="end" height={54} />
          <YAxis {...axis} width={44} />
          <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
          <Bar dataKey={valueKey} fill={color} radius={[6, 6, 0, 0]} maxBarSize={42} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Role / share donut. */
export function DonutChart({
  data,
  nameKey,
  valueKey,
}: {
  data: Array<Record<string, string | number>>;
  nameKey: string;
  valueKey: string;
}) {
  if (!data?.length) return <Empty />;
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey={valueKey}
            nameKey={nameKey}
            innerRadius="58%"
            outerRadius="86%"
            paddingAngle={3}
            stroke="#0b0b0f"
          >
            {data.map((_, i) => (
              <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} />
          <Legend
            wrapperStyle={{ fontSize: 11, color: "#9b9ba8" }}
            iconType="circle"
            iconSize={8}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
