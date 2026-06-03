"use client";

import type { Response } from "@/types/response";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useMemo } from "react";
import { convertSecondstoMMSS } from "@/lib/utils";

interface DurationAnalysisCardProps {
  responses: Response[];
}

export function DurationAnalysisCard({ responses }: DurationAnalysisCardProps) {
  const stats = useMemo(() => {
    if (responses.length === 0) return null;

    const durations = responses.map((r) => r.duration);
    const sorted = [...durations].sort((a, b) => a - b);

    const min = Math.min(...durations);
    const max = Math.max(...durations);
    const avg = Math.round(durations.reduce((sum, d) => sum + d, 0) / durations.length);
    const median = sorted.length % 2 === 0 ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2 : sorted[Math.floor(sorted.length / 2)];

    // Create distribution buckets
    const bucketSize = (max - min) / 5 || 60;
    const buckets: Record<string, number> = {};

    for (let i = 0; i < 5; i++) {
      const bucketStart = Math.floor(min + i * bucketSize);
      const bucketEnd = Math.floor(min + (i + 1) * bucketSize);
      const key = `${convertSecondstoMMSS(bucketStart)}-${convertSecondstoMMSS(bucketEnd)}`;
      const count = durations.filter((d) => d >= bucketStart && d < bucketEnd).length;
      buckets[key] = count;
    }

    const distribution = Object.entries(buckets).map(([range, count]) => ({
      range,
      count,
    }));

    return {
      min,
      max,
      avg,
      median: Math.round(median),
      distribution,
      count: durations.length,
    };
  }, [responses]);

  if (!stats) {
    return null;
  }

  const durationQuality =
    stats.avg > 600
      ? "Long interviews - consider if optimal for engagement"
      : stats.avg < 180
        ? "Short interviews - may be incomplete"
        : "Optimal interview length";

  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-blue-50 p-3 rounded">
          <p className="text-xs text-gray-600 mb-1">Average Duration</p>
          <p className="font-bold text-lg text-blue-600">{convertSecondstoMMSS(stats.avg)}</p>
        </div>
        <div className="bg-green-50 p-3 rounded">
          <p className="text-xs text-gray-600 mb-1">Median Duration</p>
          <p className="font-bold text-lg text-green-600">{convertSecondstoMMSS(stats.median)}</p>
        </div>
        <div className="bg-orange-50 p-3 rounded">
          <p className="text-xs text-gray-600 mb-1">Min - Max</p>
          <p className="font-bold text-lg text-orange-600">
            {convertSecondstoMMSS(stats.min)} - {convertSecondstoMMSS(stats.max)}
          </p>
        </div>
        <div className="bg-purple-50 p-3 rounded">
          <p className="text-xs text-gray-600 mb-1">Total Responses</p>
          <p className="font-bold text-lg text-purple-600">{stats.count}</p>
        </div>
      </div>

      <h4 className="font-semibold text-sm mb-3 text-gray-700">Duration Distribution</h4>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={stats.distribution} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="range" tick={{ fontSize: 11 }} />
          <YAxis />
          <Tooltip
            contentStyle={{ backgroundColor: "#f3f4f6", border: "1px solid #e5e7eb" }}
            formatter={(value: any) => `${value as number} candidates`}
          />
          <Bar dataKey="count" fill="#4F46E5" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>

      <div className="mt-3 p-2 bg-yellow-50 rounded text-xs text-yellow-700">
        <p>💡 Insight: {durationQuality}</p>
      </div>
    </div>
  );
}
