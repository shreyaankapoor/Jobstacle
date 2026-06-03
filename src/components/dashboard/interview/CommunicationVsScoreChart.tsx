"use client";

import type { Response } from "@/types/response";
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useMemo } from "react";

interface CommunicationVsScoreChartProps {
  responses: Response[];
}

export function CommunicationVsScoreChart({ responses }: CommunicationVsScoreChartProps) {
  const data = useMemo(() => {
    return responses
      .filter((r) => r.analytics?.overallScore && r.analytics?.communication?.score)
      .map((r) => ({
        communicationScore: r.analytics.communication.score,
        overallScore: r.analytics.overallScore,
        name: r.name || "Anonymous",
        fill:
          r.candidate_status === "SELECTED"
            ? "#22c55e"
            : r.candidate_status === "POTENTIAL"
              ? "#eab308"
              : r.candidate_status === "NOT_SELECTED"
                ? "#ef4444"
                : "#9ca3af",
      }));
  }, [responses]);

  const correlation = useMemo(() => {
    if (data.length < 2) return null;

    const n = data.length;
    const sumX = data.reduce((s, d) => s + d.communicationScore, 0);
    const sumY = data.reduce((s, d) => s + d.overallScore, 0);
    const sumXY = data.reduce((s, d) => s + d.communicationScore * d.overallScore, 0);
    const sumX2 = data.reduce((s, d) => s + d.communicationScore ** 2, 0);
    const sumY2 = data.reduce((s, d) => s + d.overallScore ** 2, 0);

    const numerator = n * sumXY - sumX * sumY;
    const denominator = Math.sqrt((n * sumX2 - sumX ** 2) * (n * sumY2 - sumY ** 2));

    return denominator !== 0 ? Math.round((numerator / denominator) * 100) / 100 : 0;
  }, [data]);

  if (data.length < 2) {
    return null;
  }

  const correlationStrength =
    correlation === null
      ? "N/A"
      : Math.abs(correlation) > 0.7
        ? "Strong Positive"
        : Math.abs(correlation) > 0.4
          ? "Moderate Positive"
          : Math.abs(correlation) > 0.1
            ? "Weak Positive"
            : "Very Weak";

  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-semibold text-gray-800">💬 Communication Impact Analysis</h3>
        <div className="bg-purple-100 text-purple-700 px-2 py-1 rounded text-xs font-medium">
          Correlation: {correlation !== null ? correlation.toFixed(2) : "N/A"} ({correlationStrength})
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            type="number"
            dataKey="communicationScore"
            label={{ value: "Communication Score (0-10)", position: "insideBottomRight", offset: -10 }}
            domain={[0, 10]}
          />
          <YAxis
            type="number"
            dataKey="overallScore"
            label={{ value: "Overall Score (0-100)", angle: -90, position: "insideLeft", offset: 10 }}
            domain={[0, 100]}
          />
          <Tooltip
            cursor={{ strokeDasharray: "3 3" }}
            contentStyle={{ backgroundColor: "#f3f4f6", border: "1px solid #e5e7eb" }}
            formatter={(value: any) => Math.round(value as number)}
          />
          <Scatter
            data={data}
            fill="#4F46E5"
            name="Candidates"
            shape="circle"
            fillOpacity={0.7}
          />
        </ScatterChart>
      </ResponsiveContainer>

      <div className="mt-3 p-2 bg-purple-50 rounded text-xs text-purple-700">
        <p>💡 Tip: </p>
        {correlation !== null && correlation > 0.5 ? (
          <p>Strong positive correlation! Good communication skills drive higher overall scores.</p>
        ) : correlation !== null && correlation < 0.2 ? (
          <p>Weak correlation - other factors may be more important than communication for scores.</p>
        ) : (
          <p>Moderate correlation between communication and overall performance.</p>
        )}
      </div>
    </div>
  );
}
