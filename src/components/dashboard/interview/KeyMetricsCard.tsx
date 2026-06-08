"use client";

import type { Response } from "@/types/response";
import { convertSecondstoMMSS } from "@/lib/utils";
import { CheckCircle2, Clock, MessageSquare, Star, TrendingUp, Users } from "lucide-react";
import { useMemo } from "react";

interface KeyMetricsCardProps {
  responses: Response[];
}

export function KeyMetricsCard({ responses }: KeyMetricsCardProps) {
  const metrics = useMemo(() => {
    const total = responses.length;

    const scored = responses.filter(
      (r) => typeof r.analytics?.overallScore === "number",
    );
    const commScored = responses.filter(
      (r) => typeof r.analytics?.communication?.score === "number",
    );

    const avgOverall = scored.length
      ? Math.round(
          scored.reduce((s, r) => s + (r.analytics.overallScore || 0), 0) / scored.length,
        )
      : 0;

    const avgComm = commScored.length
      ? Math.round(
          (commScored.reduce((s, r) => s + (r.analytics.communication.score || 0), 0) /
            commScored.length) *
            10,
        ) / 10
      : 0;

    const topScore = scored.length
      ? Math.max(...scored.map((r) => r.analytics.overallScore || 0))
      : 0;

    const completed = responses.filter((r) => {
      const rating = r.details?.call_analysis?.agent_task_completion_rating;

      return rating === "Complete" || rating === "Partial";
    }).length;
    const completionRate = total ? Math.round((completed / total) * 100) : 0;

    const avgDuration = total
      ? Math.round(responses.reduce((s, r) => s + r.duration, 0) / total)
      : 0;

    return { total, avgOverall, avgComm, topScore, completionRate, avgDuration };
  }, [responses]);

  const scoreColor = (score: number) =>
    score >= 75 ? "text-green-600" : score >= 50 ? "text-amber-600" : "text-red-600";

  const tiles = [
    {
      label: "Total Responses",
      value: String(metrics.total),
      icon: Users,
      accent: "text-indigo-600",
      bg: "from-indigo-50 to-indigo-100/60",
    },
    {
      label: "Avg Overall Score",
      value: (
        <>
          {metrics.avgOverall}
          <span className="text-base font-medium text-gray-400">/100</span>
        </>
      ),
      icon: Star,
      accent: scoreColor(metrics.avgOverall),
      bg: "from-amber-50 to-yellow-100/60",
    },
    {
      label: "Avg Communication",
      value: (
        <>
          {metrics.avgComm}
          <span className="text-base font-medium text-gray-400">/10</span>
        </>
      ),
      icon: MessageSquare,
      accent: scoreColor(metrics.avgComm * 10),
      bg: "from-sky-50 to-sky-100/60",
    },
    {
      label: "Top Score",
      value: (
        <>
          {metrics.topScore}
          <span className="text-base font-medium text-gray-400">/100</span>
        </>
      ),
      icon: TrendingUp,
      accent: "text-emerald-600",
      bg: "from-emerald-50 to-emerald-100/60",
    },
    {
      label: "Completion Rate",
      value: `${metrics.completionRate}%`,
      icon: CheckCircle2,
      accent: scoreColor(metrics.completionRate),
      bg: "from-violet-50 to-violet-100/60",
    },
    {
      label: "Avg Duration",
      value: convertSecondstoMMSS(metrics.avgDuration),
      icon: Clock,
      accent: "text-rose-600",
      bg: "from-rose-50 to-rose-100/60",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      {tiles.map((tile) => {
        const Icon = tile.icon;

        return (
          <div
            key={tile.label}
            className={`bg-gradient-to-br ${tile.bg} rounded-xl shadow-sm border border-white/60 p-3 flex flex-col gap-1`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-gray-500 leading-tight">
                {tile.label}
              </span>
              <Icon className={`h-4 w-4 ${tile.accent}`} />
            </div>
            <span className={`text-2xl font-bold ${tile.accent}`}>{tile.value}</span>
          </div>
        );
      })}
    </div>
  );
}
