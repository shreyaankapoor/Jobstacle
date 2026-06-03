"use client";

import type { Response } from "@/types/response";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ExportButtonProps {
  responses: Response[];
  interviewName: string;
}

export function ExportButton({ responses, interviewName }: ExportButtonProps) {
  const exportToCSV = () => {
    const csv = [
      ["Name", "Overall Score", "Communication Score", "Duration (seconds)", "Status", "Tab Switches", "Sentiment"],
      ...responses.map((r) => [
        r.name || "Anonymous",
        r.analytics?.overallScore || "",
        r.analytics?.communication?.score || "",
        r.duration,
        r.candidate_status,
        r.tab_switch_count,
        r.details?.call_analysis?.user_sentiment || "Not Available",
      ]),
    ];

    const csvContent = csv.map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `interview-${interviewName}-${Date.now()}.csv`);
    link.click();
  };

  return (
    <Button
      onClick={exportToCSV}
      className="bg-green-600 hover:bg-green-700 text-white flex gap-2 items-center"
      title="Export all responses to CSV"
    >
      <Download className="h-4 w-4" />
      Export CSV
    </Button>
  );
}
