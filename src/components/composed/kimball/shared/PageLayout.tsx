/**
 * Enterprise-Grade Page Layout Component
 *
 * Provides consistent 8px grid layout for all wizard pages
 * IBM Carbon-inspired design with professional spacing
 */

import React from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface PageLayoutProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

interface InfoBannerProps {
  icon: LucideIcon;
  title: string;
  description: string;
  color?: "blue" | "green" | "purple" | "orange" | "teal";
}

interface ActionCardProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Main page layout with consistent header
 */
export function PageLayout({ title, description, children }: PageLayoutProps) {
  return (
    <div className="space-y-8">
      {/* Page Header - 8px grid */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">{title}</h1>
        <p className="text-sm text-gray-600">{description}</p>
      </div>

      {/* Page Content */}
      {children}
    </div>
  );
}

/**
 * Info banner with icon and description
 */
export function InfoBanner({ icon: Icon, title, description, color = "blue" }: InfoBannerProps) {
  const colorClasses = {
    blue: "bg-blue-50 border-blue-200",
    green: "bg-green-50 border-green-200",
    purple: "bg-purple-50 border-purple-200",
    orange: "bg-orange-50 border-orange-200",
    teal: "bg-teal-50 border-teal-200",
  };

  const iconColorClasses = {
    blue: "bg-blue-100 text-blue-700",
    green: "bg-green-100 text-green-700",
    purple: "bg-purple-100 text-purple-700",
    orange: "bg-orange-100 text-orange-700",
    teal: "bg-teal-100 text-teal-700",
  };

  const textColorClasses = {
    blue: "text-blue-900",
    green: "text-green-900",
    purple: "text-purple-900",
    orange: "text-orange-900",
    teal: "text-teal-900",
  };

  const descColorClasses = {
    blue: "text-blue-700",
    green: "text-green-700",
    purple: "text-purple-700",
    orange: "text-orange-700",
    teal: "text-teal-700",
  };

  return (
    <Card className={`border-2 ${colorClasses[color]}`}>
      <CardHeader className="pb-4">
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-lg ${iconColorClasses[color]}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <CardTitle className={`text-base ${textColorClasses[color]}`}>{title}</CardTitle>
            <CardDescription className={`text-xs mt-1 ${descColorClasses[color]}`}>{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}

/**
 * Action card for buttons and forms
 */
export function ActionCard({ title, description, children, className = "" }: ActionCardProps) {
  return (
    <Card className={`border-2 ${className}`}>
      {(title || description) && (
        <CardHeader className="pb-4 border-b">
          <CardTitle className="text-lg">{title}</CardTitle>
          {description && <CardDescription className="text-xs mt-1">{description}</CardDescription>}
        </CardHeader>
      )}
      <CardContent className="pt-6 [&_button]:cursor-pointer [&_input]:cursor-text [&_select]:cursor-pointer">{children}</CardContent>
    </Card>
  );
}

/**
 * Results card for displaying data tables
 */
export function ResultsCard({ title, subtitle, actions, children }: { title: string; subtitle?: string; actions?: React.ReactNode; children: React.ReactNode }) {
  return (
    <Card className="border-2">
      <CardHeader className="pb-4 border-b">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{title}</CardTitle>
            {subtitle && <p className="text-xs text-gray-600 mt-1">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      </CardHeader>
      <CardContent className="pt-6">{children}</CardContent>
    </Card>
  );
}
