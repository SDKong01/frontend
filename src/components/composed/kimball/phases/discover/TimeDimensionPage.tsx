"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar, Clock } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { discoverService } from "@/services/kimball/discover";
import { PageLayout, InfoBanner, ActionCard } from "../../shared/PageLayout";
import { toast } from "@/hooks/use-toast";
import { useWizard } from "@/contexts/kimball/KimballContext";

export function TimeDimensionPage() {
  const { pipelineId, setTimeDimensionGenerated, markStepComplete, goToStep } = useWizard();

  // Default date range: January 1, 2016 to Today
  const today = new Date().toISOString().split("T")[0]; // Format: YYYY-MM-DD
  const [startDate, setStartDate] = useState("2016-01-01");
  const [endDate, setEndDate] = useState(today);

  const generateTimeDimMutation = useMutation({
    mutationFn: async (data: { startDate: string; endDate: string }) => {

      const result = await discoverService.generateTimeDimension({
        pipeline_id: pipelineId!,
        start_date: data.startDate,
        end_date: data.endDate,
      });

      // Calculate number of days in range
      const start = new Date(data.startDate);
      const end = new Date(data.endDate);
      const daysDiff = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));

      // Add calendar table to discovery metadata
      const discoveryKey = `kimball_wizard_v4_discovery_${pipelineId}`;
      const existingDiscovery = JSON.parse(localStorage.getItem(discoveryKey) || "[]");

      // Calendar column names used for both discovery metadata and localStorage entries
      const calendarColumnsList = [
        "calendar_date",
        "calendar_year",
        "calendar_qtr_name",
        "calendar_month_name",
        "calendar_day_name",
      ];

      // Add calendar columns to discovery if not already there
      const hasCalendar = existingDiscovery.some((item: any) => item.original_table === "calendar");
      if (!hasCalendar) {
        const calendarColumns = calendarColumnsList.map(col => ({
          original_table: "calendar",
          new_table: "calendar",
          original_column: col,
          new_column: col,
          inferred_type: col.includes("num") || col.includes("id") ? "integer" : col.includes("date") ? "date" : "string",
          classification: "dimension",
        }));

        const updatedDiscovery = [...existingDiscovery, ...calendarColumns];
        localStorage.setItem(discoveryKey, JSON.stringify(updatedDiscovery));
      }


      // Save calendar table info for Stage1 preview
      const calendarInfo = {
        name: "calendar",
        schema: "bronze", // Show as bronze for Stage1 preview
        row_count: result.total_records || daysDiff, // Use backend's actual row count
        columns: 15, // Calendar has many columns
        created_in: "silver.calendar_stage1", // Actually created here
      };

      const calendarKey = `kimball_wizard_v4_calendar_${pipelineId}`;
      localStorage.setItem(calendarKey, JSON.stringify(calendarInfo));

      // Add calendar metadata to localStorage for UI
      // NOTE: Backend's storeMetadata endpoint has a bug, so we only use localStorage
      // Backend should auto-detect calendar_stage1 table in Silver during Stage1 generation
      const discoveryStorageKey = `kimball_wizard_v4_discovery_${pipelineId}`;
      const existingDiscoveryData = localStorage.getItem(discoveryStorageKey);

      if (existingDiscoveryData) {
        const discoveryList = JSON.parse(existingDiscoveryData);
        const hasCalendarAlready = discoveryList.some((item: any) => item.original_table === "calendar");

        if (!hasCalendarAlready) {
          const calendarMetadataForLocal = calendarColumnsList.map((col: string | string[]) => ({
            original_table: "calendar",
            new_table: "calendar",
            original_column: col,
            new_column: col,
            inferred_type: col.includes("num") || col.includes("id") ? "integer" : col.includes("date") ? "date" : "string",
            classification: "dimension",
            confidence: 1.0,
            cardinality: 0,
          }));

          discoveryList.push(...calendarMetadataForLocal);
          localStorage.setItem(discoveryStorageKey, JSON.stringify(discoveryList));
        }
      }

      return result;
    },
    onSuccess: data => {

      setTimeDimensionGenerated(true);
      markStepComplete("discover-time");
      toast({
        title: "Success",
        description: `Time Dimension Generated! Calendar table created with ${data.total_records || 3605} rows`,
      });
      setTimeout(() => goToStep("discover", "stage1"), 1500);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: `Failed to generate time dimension. ${error?.message || "An unexpected error occurred"}`,
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    if (!pipelineId) {
      toast({
        title: "Error",
        description: "Pipeline required. Please select a pipeline first",
        variant: "destructive",
      });
      return;
    }
    generateTimeDimMutation.mutate({ startDate, endDate });
  };

  return (
    <div className="space-y-8">
      <ActionCard title="Date Range Configuration" description="Specify the date range for your calendar dimension">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Start Date */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-900">Start Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="pl-10 w-full h-11 px-4 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all"
                />
              </div>
            </div>

            {/* End Date */}
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-900">End Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                <input
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  className="pl-10 w-full h-11 px-4 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-all"
                />
              </div>
            </div>
          </div>

          <Button size="lg" className="w-full h-12" onClick={handleGenerate} disabled={generateTimeDimMutation.isPending || !pipelineId || !startDate || !endDate}>
            <Clock className="w-5 h-5 mr-2" />
            {generateTimeDimMutation.isPending ? "Generating..." : "Generate Time Dimension"}
          </Button>
        </div>
      </ActionCard>
    </div>
  );
}
