"use client";

import { useRouter } from "next/navigation";
import { Settings, Rocket, LayoutDashboard, Database, Zap, Target, GitBranch } from "lucide-react";
import { TopNavbar } from "@/components/composed/kimball/TopNavbar";

/**
 * KIMBALL Platform - Main Dashboard Entry Page
 *
 * Three main routes:
 * 1. Administration - Manage data sources, system settings, API configuration
 * 2. Create New Pipeline - Launch the pipeline wizard (Acquire → Discover → Transform → Model)
 * 3. Manage Pipelines - View, edit, run, and orchestrate existing pipelines
 */

export default function DashboardPage() {
  const router = useRouter();

  const mainRoutes = [
    {
      id: "admin",
      title: "Administration",
      description: "Manage data sources, system settings, and API configuration",
      icon: Settings,
      iconBg: "bg-indigo-100",
      iconColor: "text-indigo-600",
      route: "/kimball/dashboard/admin",
      features: ["Data source connections", "System configuration", "User management", "API settings"],
    },
    {
      id: "create",
      title: "Create New Pipeline",
      description: "Launch the intelligent pipeline wizard to build new data pipelines",
      icon: Rocket,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
      route: "/kimball/dashboard/pipeline",
      features: ["Acquire data from sources", "Discover metadata & types", "Transform with ELT stages", "Model dimensional schemas"],
    },
    {
      id: "manage",
      title: "Manage Pipelines",
      description: "View, edit, run, and orchestrate existing data pipelines",
      icon: GitBranch,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
      route: "/kimball/dashboard/managePipelines",
      features: ["View all pipelines", "Edit pipeline configuration", "Run & schedule pipelines", "Monitor execution status"],
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navbar */}
      <TopNavbar currentPage="dashboard" />

      {/* Dashboard Header */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-full text-sm font-medium text-blue-700 mb-6">
            <LayoutDashboard className="w-4 h-4" />
            KIMBALL Platform Dashboard
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Welcome to KIMBALL</h1>

          <p className="text-xl text-gray-600 max-w-3xl mx-auto">Choose your path: Administer the platform, create new data pipelines, or manage existing workflows.</p>
        </div>

        {/* Main Routes Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {mainRoutes.map(route => {
            const Icon = route.icon;
            return (
              <button
                key={route.id}
                onClick={() => router.push(route.route)}
                className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-blue-200 text-left group transform hover:-translate-y-1"
              >
                {/* Icon */}
                <div className={`w-16 h-16 ${route.iconBg} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className={`w-8 h-8 ${route.iconColor}`} />
                </div>

                {/* Title & Description */}
                <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">{route.title}</h3>
                <p className="text-gray-600 mb-6 text-sm leading-relaxed">{route.description}</p>

                {/* Features */}
                <ul className="space-y-2">
                  {route.features.map(feature => (
                    <li key={feature} className="flex items-center gap-2 text-xs text-gray-500">
                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full"></span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* Arrow indicator */}
                <div className="mt-6 flex items-center gap-2 text-sm font-medium text-blue-600 group-hover:gap-3 transition-all">
                  <span>Get Started</span>
                  <span>→</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Platform Stats */}
        <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
          <h3 className="text-xl font-bold text-gray-900 mb-6 text-center">Platform Status</h3>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Database className="w-6 h-6 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-blue-600 mb-1">Bronze</div>
              <div className="text-xs text-gray-600">Raw Data Layer</div>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Zap className="w-6 h-6 text-purple-600" />
              </div>
              <div className="text-2xl font-bold text-purple-600 mb-1">Silver</div>
              <div className="text-xs text-gray-600">Cleaned Data Layer</div>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <Target className="w-6 h-6 text-yellow-600" />
              </div>
              <div className="text-2xl font-bold text-yellow-600 mb-1">Gold</div>
              <div className="text-xs text-gray-600">Business Layer</div>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <GitBranch className="w-6 h-6 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-green-600 mb-1">K-Tables</div>
              <div className="text-xs text-gray-600">Denormalized Layer</div>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-600 mb-4">Quick Links</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <a
              href="http://3.135.214.254:8000/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
            >
              API Documentation
            </a>
            <a
              href="http://3.135.214.254:8000"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
            >
              API Status
            </a>
            <button onClick={() => router.push("/test")} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium">
              Deployment Status
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
