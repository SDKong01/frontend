import { Activity, AlertTriangle, CheckCircle2, TrendingUp, XCircle } from "lucide-react";
import React from "react";
import { Card } from "./card";

interface StatItem {
  id: string;
  label: string;
  value: string | number;
  subValue?: string;
  trend?: "up" | "down" | "stable";
  trendValue?: string;
  status?: "success" | "warning" | "error" | "info";
  icon: React.ComponentType<{ className?: string }>;
}

interface CompactStatsProps {
  stats: StatItem[];
  title?: string;
  className?: string;
}

const statusColors = {
  success: "text-emerald-600 bg-emerald-50",
  warning: "text-amber-600 bg-amber-50",
  error: "text-red-600 bg-red-50",
  info: "text-blue-600 bg-blue-50",
};

const trendColors = {
  up: "text-emerald-600",
  down: "text-red-600",
  stable: "text-slate-600",
};

export function CompactStats({ stats, title, className = "" }: CompactStatsProps) {
  return (
    <Card className={`border-0 bg-gradient-to-r from-slate-50 to-slate-100/50 shadow-sm ${className}`}>
      <div className="p-4">
        {title && (
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-700">{title}</h3>
            <div className="h-px bg-gradient-to-r from-slate-200 to-transparent flex-1 ml-4" />
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stats.map(stat => {
            const Icon = stat.icon;
            const statusClass = stat.status ? statusColors[stat.status] : "text-slate-600 bg-slate-50";

            return (
              <div
                key={stat.id}
                className="group relative overflow-hidden rounded-lg border bg-white/60 backdrop-blur-sm hover:bg-white/80 transition-all duration-200 hover:shadow-md hover:scale-[1.02]"
              >
                {/* Background gradient indicator */}
                <div
                  className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${
                    stat.status === "success"
                      ? "from-emerald-400 to-emerald-600"
                      : stat.status === "warning"
                      ? "from-amber-400 to-amber-600"
                      : stat.status === "error"
                      ? "from-red-400 to-red-600"
                      : "from-blue-400 to-blue-600"
                  }`}
                />

                <div className="p-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <div className={`p-1.5 rounded-md ${statusClass}`}>
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className="text-2xl font-bold text-slate-900 group-hover:text-slate-700 transition-colors">{stat.value}</span>
                      </div>

                      <div className="space-y-0.5">
                        <p className="text-xs font-medium text-slate-600 leading-tight">{stat.label}</p>

                        {stat.subValue && <p className="text-xs text-slate-500">{stat.subValue}</p>}
                      </div>
                    </div>

                    {stat.trend && stat.trendValue && (
                      <div className={`flex items-center space-x-1 ${trendColors[stat.trend]}`}>
                        <TrendingUp className={`w-3 h-3 ${stat.trend === "down" ? "rotate-180" : ""}`} />
                        <span className="text-xs font-medium">{stat.trendValue}</span>
                      </div>
                    )}
                  </div>

                  {/* Status indicator */}
                  {stat.status && (
                    <div className="mt-2 pt-2 border-t border-slate-100">
                      <div className="flex items-center space-x-1">
                        {stat.status === "success" && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                        {stat.status === "warning" && <AlertTriangle className="w-3 h-3 text-amber-600" />}
                        {stat.status === "error" && <XCircle className="w-3 h-3 text-red-600" />}
                        {stat.status === "info" && <Activity className="w-3 h-3 text-blue-600" />}
                        <span
                          className={`text-xs font-medium ${
                            stat.status === "success" ? "text-emerald-600" : stat.status === "warning" ? "text-amber-600" : stat.status === "error" ? "text-red-600" : "text-blue-600"
                          }`}
                        >
                          {stat.status === "success" && "Healthy"}
                          {stat.status === "warning" && "Warning"}
                          {stat.status === "error" && "Error"}
                          {stat.status === "info" && "Active"}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
