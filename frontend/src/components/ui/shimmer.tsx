"use client";

import { cn } from "@/lib/utils";

export function Shimmer({ className }: { className?: string }) {
  return (
    <div className={cn("shimmer-block rounded-xl", className)} />
  );
}

export function DashboardSkeleton() {
  return (
    <div className="mx-auto max-w-[1400px] px-6 py-8">
      <div className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <Shimmer key={i} className="h-[130px]" />
        ))}
      </div>
      <Shimmer className="mb-10 h-[420px]" />
      <div className="mb-10 grid gap-6 lg:grid-cols-5">
        <Shimmer className="lg:col-span-3 h-[380px]" />
        <Shimmer className="lg:col-span-2 h-[380px]" />
      </div>
      <div className="mb-10 grid gap-6 lg:grid-cols-2">
        <Shimmer className="h-[320px]" />
        <Shimmer className="h-[320px]" />
      </div>
    </div>
  );
}
