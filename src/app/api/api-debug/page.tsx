"use client";

import { env } from "@/lib/env";

/**
 * API Debug Page - Check if environment variables are loaded
 */
export default function APIDebugPage() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">API Configuration Debug</h1>
        
        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <div>
            <h2 className="font-bold text-lg mb-2">Environment Variables</h2>
            <div className="space-y-2 font-mono text-sm">
              <div className="flex gap-4">
                <span className="font-bold w-32">API_URL:</span>
                <span className={process.env.NEXT_PUBLIC_KIMBALL_API_URL  ? "text-green-600" : "text-red-600"}>
                  {process.env.NEXT_PUBLIC_KIMBALL_API_URL  || "❌ MISSING"}
                </span>
              </div>
              <div className="flex gap-4">
                <span className="font-bold w-32">API_BASE_PATH:</span>
                <span className={env.API_BASE_PATH ? "text-green-600" : "text-red-600"}>
                  {env.API_BASE_PATH || "❌ MISSING"}
                </span>
              </div>
              <div className="flex gap-4">
                <span className="font-bold w-32">API_KEY:</span>
                <span className={env.API_KEY ? "text-green-600" : "text-red-600"}>
                  {env.API_KEY ? `✅ PRESENT (${env.API_KEY.length} chars)` : "❌ MISSING"}
                </span>
              </div>
              <div className="flex gap-4">
                <span className="font-bold w-32">Full Base URL:</span>
                <span className="text-blue-600">
                  {process.env.NEXT_PUBLIC_KIMBALL_API_URL }{env.API_BASE_PATH}
                </span>
              </div>
            </div>
          </div>

          <hr className="my-6" />

          <div>
            <h2 className="font-bold text-lg mb-2">Raw process.env Values</h2>
            <div className="space-y-2 font-mono text-sm bg-gray-50 p-4 rounded">
              <div>
                <span className="font-bold">NEXT_PUBLIC_KIMBALL_API_URL:</span>{" "}
                <span>{process.env.NEXT_PUBLIC_KIMBALL_API_URL || "undefined"}</span>
              </div>
              <div>
                <span className="font-bold">NEXT_PUBLIC_API_KEY:</span>{" "}
                <span>{process.env.NEXT_PUBLIC_API_KEY ? `PRESENT (${process.env.NEXT_PUBLIC_API_KEY.length} chars)` : "undefined"}</span>
              </div>
            </div>
          </div>

          <hr className="my-6" />

          <div>
            <h2 className="font-bold text-lg mb-2">Test API Call</h2>
            <button
              onClick={async () => {
                console.log("API_KEY from env:", env.API_KEY ? "PRESENT" : "MISSING");
                
                const headers: Record<string, string> = {
                  "Content-Type": "application/json",
                };
                
                if (env.API_KEY) {
                  headers["X-API-Key"] = env.API_KEY;
                } else {
                  console.warn("NO API KEY TO ADD!");
                }
                
                try {
                  const response = await fetch(`${process.env.NEXT_PUBLIC_KIMBALL_API_URL}${env.API_BASE_PATH}/admin/datasources`, {
                    headers
                  });
                  const data = await response.json();
                  console.log("Response data:", data);
                  alert(`Response: ${response.status} - Check console for details`);
                } catch (err) {
                  console.error("Error:", err);
                  alert(`Error: ${err}`);
                }
              }}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Test API Call (Check Console)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
