"use client";

import type { Response } from "@/types/response";
import { Award } from "lucide-react";
import { useMemo } from "react";

interface TopPerformersCardProps {
  responses: Response[];
}

export function TopPerformersCard({ responses }: TopPerformersCardProps) {
  const topThree = useMemo(() => {
    return responses
      .filter((r) => r.analytics?.overallScore !== undefined)
      .sort((a, b) => (b.analytics?.overallScore || 0) - (a.analytics?.overallScore || 0))
      .slice(0, 3);
  }, [responses]);

  if (topThree.length === 0) {
    return null;
  }

  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div className="bg-gradient-to-br from-amber-50 to-yellow-50 p-4 rounded-lg shadow-md border border-amber-200">
      <div className="flex items-center gap-2 font-bold text-amber-900 mb-4">
        <Award className="h-5 w-5" />
        <span>Top Performers</span>
      </div>
      <div className="space-y-3">
        {topThree.map((candidate, idx) => (
          <div key={candidate.id} className="flex items-center justify-between p-2 bg-white rounded border border-amber-100">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{medals[idx]}</span>
              <div>
                <p className="font-medium text-sm text-gray-800">{candidate.name || "Anonymous"}</p>
                <p className="text-xs text-gray-600">
                  Communication:{" "}
                  <span className="font-semibold text-amber-600">
                    {candidate.analytics?.communication?.score || "N/A"}/10
                  </span>
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-amber-600 text-lg">{candidate.analytics?.overallScore}</p>
              <p className="text-xs text-gray-500">{Math.round((candidate.duration / 60) * 10) / 10}m</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
