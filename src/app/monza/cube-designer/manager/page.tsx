"use client";

import { MonzaCubeManager } from "@/components/composed/monza/MonzaCubeManager";

export default function CubeManagerPage() {
  return (
    <div className="container mx-auto py-8 space-y-8">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight">Cube Manager</h1>
        <p className="text-xl text-muted-foreground">Create, save, and deploy OLAP cubes to Monza</p>
      </div>

      <MonzaCubeManager />
    </div>
  );
}
