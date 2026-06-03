"use client";

import { PieChart } from "@mui/x-charts/PieChart";
import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface CallCompletionWidgetProps {
  complete: number;
  partial: number;
  incomplete: number;
}

function InfoTooltip({ content }: { content: string }) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>
          <Info className="h-2 w-2 text-[#4F46E5] inline-block ml-0 align-super font-bold" strokeWidth={2.5} />
        </TooltipTrigger>
        <TooltipContent className="bg-gray-500 text-white font-normal">
          <p>{content}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

export function CallCompletionWidget({ complete, partial, incomplete }: CallCompletionWidgetProps) {
  const total = complete + partial + incomplete;

  if (total === 0) {
    return null;
  }

  return (
    <div className="flex flex-col gap-1 my-2 mt-4 mx-2 p-4 rounded-2xl bg-slate-50 shadow-md max-w-[360px]">
      <div className="flex flex-row gap-2 text-[15px] font-bold mx-auto mb-1">
        📞 Call Completion Status
        <InfoTooltip content="Breakdown of how many calls were completed, partial, or incomplete" />
      </div>
      <div className="text-sm text-center mb-1">Total Calls: {total}</div>
      <PieChart
        sx={{
          "& .MuiChartsLegend-series text": {
            fontSize: "0.8rem !important",
          },
        }}
        series={[
          {
            data: [
              {
                id: 0,
                value: complete,
                label: `Complete (${complete})`,
                color: "#22c55e",
              },
              {
                id: 1,
                value: partial,
                label: `Partial (${partial})`,
                color: "#f59e0b",
              },
              {
                id: 2,
                value: incomplete,
                label: `Incomplete (${incomplete})`,
                color: "#ef4444",
              },
            ],
            highlightScope: { faded: "global", highlighted: "item" },
            faded: {
              innerRadius: 10,
              additionalRadius: -10,
              color: "gray",
            },
          },
        ]}
        width={360}
        height={120}
        slotProps={{
          legend: {
            direction: "column",
            position: { vertical: "middle", horizontal: "right" },
            padding: 0,
            itemMarkWidth: 10,
            itemMarkHeight: 10,
            markGap: 5,
            itemGap: 5,
          },
        }}
      />
    </div>
  );
}
