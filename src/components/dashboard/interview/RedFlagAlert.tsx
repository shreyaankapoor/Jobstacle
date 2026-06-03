"use client";

import type { Response } from "@/types/response";
import { AlertTriangle } from "lucide-react";

interface RedFlagAlertProps {
  responses: Response[];
}

export function RedFlagAlert({ responses }: RedFlagAlertProps) {
  // Flag candidates with suspicious activity
  const flaggedCandidates = responses
    .filter((r) => r.tab_switch_count > 10)
    .sort((a, b) => b.tab_switch_count - a.tab_switch_count)
    .slice(0, 5);

  if (flaggedCandidates.length === 0) {
    return null;
  }

  return (
    <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4 rounded-r-lg">
      <div className="flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="font-semibold text-red-800 mb-2">⚠️ Attention Needed</p>
          <p className="text-sm text-red-700 mb-2">
            {flaggedCandidates.length} candidate(s) with suspicious tab switching:
          </p>
          <div className="space-y-1">
            {flaggedCandidates.map((candidate) => (
              <div key={candidate.id} className="text-xs text-red-600">
                • <span className="font-medium">{candidate.name || "Anonymous"}</span>: {candidate.tab_switch_count} tab
                switches
                {candidate.analytics?.overallScore && (
                  <span className="text-red-500"> (Score: {candidate.analytics.overallScore})</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
