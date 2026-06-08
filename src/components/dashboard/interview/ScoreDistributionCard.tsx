"use client";

import type { Response } from "@/types/response";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  Cell,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface ScoreDistributionCardProps {
  responses: Response[];
}

const BUCKETS = [
  { label: "0-20", min: 0, max: 20, color: "#ef4444" },
  { label: "21-40", min: 21, max: 40, color: "#f97316" },
  { label: "41-60", min: 41, max: 60, color: "#eab308" },
  { label: "61-80", min: 61, max: 80, color: "#84cc16" },
  { label: "81-100", min: 81, max: 100, color: "#22c55e" },
];

export function ScoreDistributionCard({ responses }: ScoreDistributionCardProps) {
  const { data, avg, total } = useMemo(() => {
    const scores = responses
      .map((r) => r.analytics?.overallScore)
      .filter((s): s is number => typeof s === "number");

    const data = BUCKETS.map((bucket) => ({
      label: bucket.label,
      color: bucket.color,
      count: scores.filter((s) => s >= bucket.min && s <= bucket.max).length,
    }));

    const avg = scores.length
      ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
      : 0;

    return { data, avg, total: scores.length };
  }, [responses]);

  if (total === 0) {
    return null;
  }

  const passRate = Math.round(
    (data.filter((d) => d.label === "61-80" || d.label === "81-100").reduce(
      (sum, d) => sum + d.count,
      0,
    ) /
      total) *
      100,
  );

  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-gray-800">📈 Score Distribution</h3>
        <span className="text-xs text-gray-500">
          Avg <span className="font-semibold text-indigo-600">{avg}/100</span>
        </span>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} />
          <YAxis allowDecimals={false} />
          <Tooltip
            contentStyle={{ backgroundColor: "#f3f4f6", border: "1px solid #e5e7eb" }}
            formatter={(value: any) => [`${value as number} candidates`, "Count"]}
            labelFormatter={(label) => `Score ${label}`}
          />
          <Bar dataKey="count" radius={[8, 8, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.label} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>

      <div className="mt-3 p-2 bg-green-50 rounded text-xs text-green-700">
        <p>
          🎯 <strong>{passRate}%</strong> of candidates scored above 60 (strong performers)
        </p>
      </div>
    </div>
  );
}
