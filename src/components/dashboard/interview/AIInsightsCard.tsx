"use client";

import { Button } from "@/components/ui/button";
import axios from "axios";
import { Lightbulb, RefreshCw, Sparkles } from "lucide-react";
import { useState } from "react";

interface AIInsightsCardProps {
  interviewId: string;
  initialInsights?: string[];
}

export function AIInsightsCard({ interviewId, initialInsights }: AIInsightsCardProps) {
  const [insights, setInsights] = useState<string[]>(initialInsights || []);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = async () => {
    if (!interviewId) {
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await axios.post("/api/generate-insights", { interviewId });
      const parsed =
        typeof res.data?.response === "string"
          ? JSON.parse(res.data.response)
          : res.data?.response;
      const newInsights: string[] = parsed?.insights || [];
      setInsights(newInsights);
      if (newInsights.length === 0) {
        setError("No insights could be generated from the current responses.");
      }
    } catch (e) {
      setError("Failed to generate insights. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const hasInsights = insights.length > 0;

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-4 rounded-lg shadow-md border border-indigo-100">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 font-bold text-indigo-900">
          <Sparkles className="h-5 w-5" />
          <span>AI-Generated Insights</span>
        </div>
        <Button
          onClick={generate}
          disabled={loading}
          size="sm"
          variant="ghost"
          className="gap-1 text-indigo-700 hover:text-indigo-900"
          title={hasInsights ? "Regenerate insights" : "Generate insights"}
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          {loading ? "Analyzing..." : hasInsights ? "Refresh" : "Generate"}
        </Button>
      </div>

      {error && <p className="text-sm text-red-600 mb-2">{error}</p>}

      {hasInsights ? (
        <ul className="space-y-2">
          {insights.map((insight, idx) => (
            <li
              key={`${idx}-${insight.slice(0, 12)}`}
              className="flex items-start gap-2 bg-white/70 rounded-lg p-2 text-sm text-gray-700"
            >
              <Lightbulb className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
              <span>{insight}</span>
            </li>
          ))}
        </ul>
      ) : (
        !loading &&
        !error && (
          <p className="text-sm text-indigo-700/80">
            Generate AI-powered insights summarizing key takeaways across all candidate
            responses.
          </p>
        )
      )}

      {loading && (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-9 bg-white/60 rounded-lg animate-pulse" />
          ))}
        </div>
      )}
    </div>
  );
}
