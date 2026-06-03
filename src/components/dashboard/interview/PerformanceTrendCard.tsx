"use client";

import type { Response } from "@/types/response";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { useMemo } from "react";

interface PerformanceTrendCardProps {
  responses: Response[];
}

export function PerformanceTrendCard({ responses }: PerformanceTrendCardProps) {
  const trendData = useMemo(() => {
    const sorted = [...responses].sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
    );

    return sorted.map((r, idx) => ({
      index: idx + 1,
      score: r.analytics?.overallScore || 0,
      date: new Date(r.created_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      }),
    }));
  }, [responses]);

  const avgScore = useMemo(() => {
    if (trendData.length === 0) return 0;
    return Math.round(trendData.reduce((sum, d) => sum + d.score, 0) / trendData.length);
  }, [trendData]);

  const trend = useMemo(() => {
    if (trendData.length < 2) return 0;
    const first = trendData.slice(0, Math.ceil(trendData.length / 2));
    const last = trendData.slice(Math.ceil(trendData.length / 2));
    const firstAvg = first.reduce((sum, d) => sum + d.score, 0) / first.length;
    const lastAvg = last.reduce((sum, d) => sum + d.score, 0) / last.length;
    return Math.round((lastAvg - firstAvg) * 100) / 100;
  }, [trendData]);

  if (trendData.length < 2) {
    return null;
  }

  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-gray-800">📈 Performance Trend</h3>
        <div className="flex gap-3 text-sm">
          <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded">Avg: {avgScore}/100</span>
          <span className={`${trend >= 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"} px-2 py-1 rounded`}>
            {trend > 0 ? "↑" : trend < 0 ? "↓" : "→"} {Math.abs(trend)}
          </span>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={trendData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="index" label={{ value: "Response #", position: "insideBottomRight", offset: -5 }} />
          <YAxis domain={[0, 100]} label={{ value: "Score", angle: -90, position: "insideLeft" }} />
          <Tooltip
            formatter={(value: any) => Math.round(value as number)}
            labelFormatter={(label) => `Response ${label}`}
            contentStyle={{ backgroundColor: "#f3f4f6", border: "1px solid #e5e7eb" }}
          />
          <ReferenceLine
            y={avgScore}
            stroke="#e5e7eb"
            strokeDasharray="5 5"
            label={{ value: `Avg: ${avgScore}`, position: "right", fill: "#9ca3af", fontSize: 12 }}
          />
          <Line
            type="monotone"
            dataKey="score"
            stroke="#4F46E5"
            dot={{ fill: "#4F46E5", r: 4 }}
            activeDot={{ r: 6 }}
            strokeWidth={2}
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="mt-3 p-2 bg-blue-50 rounded text-xs text-blue-700">
        <p>💡 Tip: {trend > 5 ? "Great! Scores are improving." : trend < -5 ? "Scores declining - check interview difficulty." : "Consistent performance."}</p>
      </div>
    </div>
  );
}
