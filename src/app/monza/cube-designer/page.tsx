"use client";

import dynamic from "next/dynamic";

const RealDatabaseCubeBuilder = dynamic(
  () => import("@/features/monza/cube-designer/components/RealDatabaseCubeBuilder"),
  { ssr: false }
);

export default function CubeDesignerPage() {
  return (
    <div className="h-full">
      <RealDatabaseCubeBuilder />
    </div>
  );
}