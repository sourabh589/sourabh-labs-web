"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export function DownloadsChart({ data }: { data: { date: string; downloads: number }[] }) {
  if (data.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-forest/80">
        Download activity will appear here once visitors start downloading releases.
      </p>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="oliveFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#BC6C25" stopOpacity={0.45} />
              <stop offset="95%" stopColor="#606C38" stopOpacity={0.04} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
          <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#283618" }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#283618" }} />
          <Tooltip
            contentStyle={{
              borderRadius: "16px",
              border: "1px solid rgba(40, 54, 24, 0.2)",
              backgroundColor: "#FEFAE0",
              color: "#283618",
            }}
          />
          <Area type="monotone" dataKey="downloads" stroke="#BC6C25" strokeWidth={2.5} fill="url(#oliveFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
