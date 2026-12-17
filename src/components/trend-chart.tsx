"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function TrendChart({ data }: { data: { day: string; sales: number }[] }) {
  const rows = data.map((row) => ({ day: row.day.slice(5), sales: row.sales / 100 }));
  return (
    <div className="h-56 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows}>
          <XAxis dataKey="day" stroke="#888" fontSize={12} />
          <YAxis stroke="#888" fontSize={12} />
          <Tooltip />
          <Bar dataKey="sales" fill="#3898ec" radius={4} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
