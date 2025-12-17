"use client";

import React from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Lightbulb, Database, Zap } from "lucide-react";

interface DemoDataBannerProps {
  className?: string;
}

export function DemoDataBanner({ className = "" }: DemoDataBannerProps) {
  return (
    <Alert className={`bg-gradient-to-r from-blue-50 to-teal-50 border-blue-200 ${className}`}>
      <Lightbulb className="h-4 w-4 text-blue-600" />
      <AlertDescription className="text-blue-800">
        <span className="font-semibold">Demo Mode:</span> This application is running with sample data to showcase its enterprise capabilities. 
        <span className="hidden sm:inline"> Connect your database to experience real-time analytics.</span>
        <div className="flex items-center space-x-4 mt-2 text-xs">
          <div className="flex items-center space-x-1">
            <Database className="w-3 h-3" />
            <span>3 Sample Cubes</span>
          </div>
          <div className="flex items-center space-x-1">
            <Zap className="w-3 h-3" />
            <span>Live Report Generation</span>
          </div>
          <span className="text-blue-600">→ All features fully functional</span>
        </div>
      </AlertDescription>
    </Alert>
  );
}