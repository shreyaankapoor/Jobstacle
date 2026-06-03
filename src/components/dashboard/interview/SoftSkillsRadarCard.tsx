"use client";

import type { Response } from "@/types/response";
import { PieChart as RechartsRadar, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from "recharts";
import { useMemo } from "react";

interface SoftSkillsRadarCardProps {
  responses: Response[];
}

export function SoftSkillsRadarCard({ responses }: SoftSkillsRadarCardProps) {
  const softSkillsData = useMemo(() => {
    if (responses.length === 0) return null;

    // Extract soft skills from summaries and feedback
    const skillsCount = {
      Leadership: 0,
      Teamwork: 0,
      "Problem Solving": 0,
      Adaptability: 0,
      "Creative Thinking": 0,
      "Technical Knowledge": 0,
    };

    responses.forEach((r) => {
      const summary = (r.analytics?.softSkillSummary || "").toLowerCase();
      const feedback = (r.analytics?.generalIntelligence || "").toLowerCase();
      const combined = `${summary} ${feedback}`;

      if (combined.includes("leader") || combined.includes("lead")) skillsCount.Leadership += 1;
      if (combined.includes("team") || combined.includes("collaborative")) skillsCount.Teamwork += 1;
      if (combined.includes("problem") || combined.includes("solving")) skillsCount["Problem Solving"] += 1;
      if (combined.includes("adapt") || combined.includes("flexible")) skillsCount.Adaptability += 1;
      if (combined.includes("creat") || combined.includes("innovat")) skillsCount["Creative Thinking"] += 1;
      if (combined.includes("technical") || combined.includes("knowledge")) skillsCount["Technical Knowledge"] += 1;
    });

    // Calculate percentages
    const total = Object.values(skillsCount).reduce((sum, val) => sum + val, 0);
    if (total === 0) return null;

    const chartData = Object.entries(skillsCount)
      .map(([skill, count]) => ({
        name: skill,
        value: Math.round((count / total) * 100),
        count,
      }))
      .sort((a, b) => b.value - a.value);

    return chartData;
  }, [responses]);

  if (!softSkillsData || softSkillsData.length === 0) {
    return null;
  }

  const COLORS = ["#4F46E5", "#7C3AED", "#DC2626", "#0891B2", "#059669", "#F59E0B"];

  const topSkill = softSkillsData[0];

  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <h3 className="font-semibold text-gray-800 mb-4">🎯 Soft Skills Breakdown</h3>

      <div className="mb-4">
        <div className="grid grid-cols-1 gap-2">
          {softSkillsData.map((skill, idx) => (
            <div key={skill.name} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded"
                style={{ backgroundColor: COLORS[idx % COLORS.length] }}
              />
              <span className="text-sm flex-1">{skill.name}</span>
              <div className="w-32 bg-gray-200 rounded-full h-2">
                <div
                  className="h-2 rounded-full"
                  style={{
                    width: `${skill.value}%`,
                    backgroundColor: COLORS[idx % COLORS.length],
                  }}
                />
              </div>
              <span className="text-sm font-semibold text-gray-700 w-10 text-right">{skill.value}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="p-2 bg-indigo-50 rounded text-xs text-indigo-700">
        <p>
          <strong>Top Skill:</strong> {topSkill.name} ({topSkill.value}% of responses mentioned this skill)
        </p>
      </div>
    </div>
  );
}
