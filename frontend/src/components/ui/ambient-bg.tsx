"use client";

export function AmbientBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" style={{ willChange: "transform" }}>
      <div className="ambient-orb absolute -top-32 -left-32 h-[420px] w-[420px] rounded-full bg-blue-500/[0.06] blur-[80px]" />
      <div className="ambient-orb absolute top-1/3 -right-48 h-[500px] w-[500px] rounded-full bg-violet-500/[0.05] blur-[80px]" style={{ animationDelay: "-8s" }} />
      <div className="ambient-orb absolute -bottom-24 left-1/3 h-[380px] w-[380px] rounded-full bg-cyan-500/[0.04] blur-[70px]" style={{ animationDelay: "-16s" }} />
    </div>
  );
}
