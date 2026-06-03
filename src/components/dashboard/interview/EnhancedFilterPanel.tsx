"use client";

import type { Response } from "@/types/response";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

interface EnhancedFilterPanelProps {
  responses: Response[];
  onFilter: (filtered: Response[]) => void;
}

export function EnhancedFilterPanel({ responses, onFilter }: EnhancedFilterPanelProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [scoreRange, setScoreRange] = useState([0, 100]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [tabSwitchFilter, setTabSwitchFilter] = useState("ALL");

  useEffect(() => {
    let filtered = [...responses];

    // Search filter
    if (searchTerm.trim()) {
      filtered = filtered.filter((r) => r.name?.toLowerCase().includes(searchTerm.toLowerCase()) || r.email?.toLowerCase().includes(searchTerm.toLowerCase()));
    }

    // Status filter
    if (statusFilter !== "ALL") {
      filtered = filtered.filter((r) => r.candidate_status === statusFilter);
    }

    // Score range filter
    filtered = filtered.filter((r) => {
      const score = r.analytics?.overallScore || 0;
      return score >= scoreRange[0] && score <= scoreRange[1];
    });

    // Tab switch filter
    if (tabSwitchFilter === "HIGH") {
      filtered = filtered.filter((r) => r.tab_switch_count > 10);
    } else if (tabSwitchFilter === "MEDIUM") {
      filtered = filtered.filter((r) => r.tab_switch_count > 5 && r.tab_switch_count <= 10);
    } else if (tabSwitchFilter === "LOW") {
      filtered = filtered.filter((r) => r.tab_switch_count <= 5);
    }

    onFilter(filtered);
  }, [searchTerm, scoreRange, statusFilter, tabSwitchFilter, responses, onFilter]);

  const handleReset = () => {
    setSearchTerm("");
    setScoreRange([0, 100]);
    setStatusFilter("ALL");
    setTabSwitchFilter("ALL");
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-gray-800">🔍 Advanced Filters</h3>
        <Button
          onClick={handleReset}
          variant="ghost"
          size="sm"
          className="gap-1"
          title="Reset all filters"
        >
          <RotateCcw className="h-4 w-4" />
          Reset
        </Button>
      </div>

      <div className="space-y-4">
        {/* Search */}
        <div>
          <label className="text-xs font-semibold text-gray-700 mb-2 block">Search by Name or Email</label>
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search candidates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Score Range */}
        <div>
          <label className="text-xs font-semibold text-gray-700 mb-2 block">Score Range: {scoreRange[0]} - {scoreRange[1]}</label>
          <Slider
            value={scoreRange}
            onValueChange={(value) => setScoreRange(value as [number, number])}
            min={0}
            max={100}
            step={5}
            className="w-full"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>0</span>
            <span>100</span>
          </div>
        </div>

        {/* Status Filter */}
        <div>
          <label className="text-xs font-semibold text-gray-700 mb-2 block">Candidate Status</label>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full text-sm">
              <SelectValue placeholder="All Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Status</SelectItem>
              <SelectItem value="SELECTED">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  Selected
                </div>
              </SelectItem>
              <SelectItem value="POTENTIAL">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                  Potential
                </div>
              </SelectItem>
              <SelectItem value="NOT_SELECTED">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-red-500 rounded-full" />
                  Not Selected
                </div>
              </SelectItem>
              <SelectItem value="NO_STATUS">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-gray-500 rounded-full" />
                  No Status
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Tab Switch Filter */}
        <div>
          <label className="text-xs font-semibold text-gray-700 mb-2 block">Tab Switch Activity</label>
          <Select value={tabSwitchFilter} onValueChange={setTabSwitchFilter}>
            <SelectTrigger className="w-full text-sm">
              <SelectValue placeholder="All Activity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Activity</SelectItem>
              <SelectItem value="LOW">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-green-500 rounded-full" />
                  Low (0-5 switches)
                </div>
              </SelectItem>
              <SelectItem value="MEDIUM">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-yellow-500 rounded-full" />
                  Medium (6-10 switches)
                </div>
              </SelectItem>
              <SelectItem value="HIGH">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-red-500 rounded-full" />
                  High (10+ switches)
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Results Count */}
        <div className="pt-2 border-t">
          <p className="text-xs text-gray-600">
            Showing <span className="font-semibold text-indigo-600">{responses.length}</span> total responses
          </p>
        </div>
      </div>
    </div>
  );
}
