"use client";

import type { Response } from "@/types/response";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { useMemo } from "react";

interface QuestionPerformanceCardProps {
  responses: Response[];
}

export function QuestionPerformanceCard({ responses }: QuestionPerformanceCardProps) {
  const questionStats = useMemo(() => {
    const stats: Record<string, any> = {};

    responses.forEach((r) => {
      r.analytics?.questionSummaries?.forEach((qs: any) => {
        if (!stats[qs.question]) {
          stats[qs.question] = {
            question: qs.question,
            count: 0,
            successCount: 0,
            scores: [],
          };
        }
        stats[qs.question].count += 1;

        // Detect success (not "Not Answered" or "Not Asked")
        const summary = (qs.summary || "").toLowerCase();
        if (!summary.includes("not answered") && !summary.includes("not asked")) {
          stats[qs.question].successCount += 1;
        }

        if (r.analytics?.overallScore) {
          stats[qs.question].scores.push(r.analytics.overallScore);
        }
      });
    });

    return Object.values(stats)
      .map((s: any) => ({
        question: s.question.length > 50 ? s.question.substring(0, 47) + "..." : s.question,
        fullQuestion: s.question,
        successRate: s.count > 0 ? Math.round((s.successCount / s.count) * 100) : 0,
        avgScore: s.scores.length > 0 ? Math.round(s.scores.reduce((a: number, b: number) => a + b, 0) / s.scores.length) : 0,
        count: s.count,
      }))
      .sort((a: any, b: any) => b.successRate - a.successRate)
      .slice(0, 5);
  }, [responses]);

  if (questionStats.length === 0) {
    return null;
  }

  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <h3 className="font-semibold mb-4 text-gray-800">📊 Question Performance Analysis</h3>
      <div className="text-xs text-gray-600 mb-3">
        Success rate indicates how many candidates answered each question successfully
      </div>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart
          data={questionStats}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 250, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" domain={[0, 100]} />
          <YAxis dataKey="question" type="category" width={240} tick={{ fontSize: 11 }} />
          <Tooltip 
            formatter={(value: any) => `${value}%`}
            contentStyle={{ backgroundColor: "#f3f4f6", border: "1px solid #e5e7eb" }}
          />
          <Bar dataKey="successRate" fill="#4F46E5" radius={[0, 8, 8, 0]} />
        </BarChart>
      </ResponsiveContainer>
      <div className="mt-3 p-2 bg-blue-50 rounded text-xs text-blue-700">
        <p>💡 Tip: Questions with lower success rates may be too difficult or unclear</p>
      </div>
    </div>
  );
}
