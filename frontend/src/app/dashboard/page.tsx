"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie, Legend,
} from "recharts";
import {
  TrendingUp, IndianRupee, Award, MapPin, ArrowLeft, RefreshCw,
  Zap, Sparkles,
} from "lucide-react";
import { ParticleField } from "@/components/ui/particles";
import { AmbientBackground } from "@/components/ui/ambient-bg";
import { MotionCard } from "@/components/ui/motion-card";
import { HeroStats } from "@/components/ui/hero-stats";
import { DashboardSkeleton } from "@/components/ui/shimmer";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { InsightCallout } from "@/components/ui/insight-callout";
import { SectionIndicator } from "@/components/ui/section-indicator";
import { AnimatedDivider } from "@/components/ui/animated-divider";

interface DvstData {
  monthlyHistorical: { Date: string; Revenue: number }[];
  monthlyPredicted: { Date: string; Revenue: number }[];
  byProduct: Record<string, number>;
  byCategory: Record<string, number>;
  byRegion: Record<string, number>;
  heatmap: { months: number[]; years: number[]; values: number[][] };
  totalHistorical: number;
  totalPredicted: number;
  bestProduct: string;
  bestRegion: string;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const CATEGORY_COLORS: Record<string, string> = {
  Juice: "#3b82f6", Snacks: "#f59e0b", Dairy: "#10b981", Beverage: "#8b5cf6", Bakery: "#ef4444",
};
const REGION_COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b"];
const BAR_COLORS = ["#3b82f6", "#6366f1", "#8b5cf6", "#a78bfa", "#818cf8", "#60a5fa", "#38bdf8", "#2dd4bf", "#34d399", "#22d3ee"];

const fromLeft = {
  hidden: { opacity: 0, x: -50, filter: "blur(6px)" },
  visible: {
    opacity: 1, x: 0, filter: "blur(0px)",
    transition: { type: "spring" as const, damping: 22, stiffness: 80 },
  },
};

const fromRight = {
  hidden: { opacity: 0, x: 50, filter: "blur(6px)" },
  visible: {
    opacity: 1, x: 0, filter: "blur(0px)",
    transition: { type: "spring" as const, damping: 22, stiffness: 80 },
  },
};

const ChartTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/10 bg-zinc-900/95 px-4 py-3 shadow-2xl backdrop-blur-md">
      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">{label}</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full" style={{ background: entry.color }} />
          <span className="text-sm font-semibold text-zinc-100">₹{Number(entry.value ?? 0).toFixed(1)} Cr</span>
          <span className="text-[10px] text-zinc-500">{entry.name}</span>
        </div>
      ))}
    </div>
  );
};

const PulseDot = (props: { cx?: number; cy?: number; payload?: { predicted?: number | null } }) => {
  const { cx, cy, payload } = props;
  if (!cx || !cy || !payload?.predicted) return null;
  return (
    <g>
      <circle cx={cx} cy={cy} r={4} fill="#10b981" stroke="#10b981" strokeWidth={2} fillOpacity={0.8}>
        <animate attributeName="r" from="4" to="10" dur="2s" repeatCount="indefinite" />
        <animate attributeName="opacity" from="0.8" to="0" dur="2s" repeatCount="indefinite" />
      </circle>
      <circle cx={cx} cy={cy} r={3.5} fill="#10b981" />
    </g>
  );
};

export default function DashboardPage() {
  const [data, setData] = useState<DvstData | null>(null);
  const [loading, setLoading] = useState(true);
  const mainRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll();
  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const smoothParallax = useSpring(parallaxY, { stiffness: 50, damping: 30 });

  useEffect(() => {
    fetch("/dvst_data.json")
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const processed = useMemo(() => {
    if (!data) return null;
    const lineData = [
      ...data.monthlyHistorical.map((d) => ({ date: d.Date, historical: d.Revenue / 1e7, predicted: null as number | null })),
      ...data.monthlyPredicted.map((d) => ({ date: d.Date, historical: null as number | null, predicted: d.Revenue / 1e7 })),
    ].sort((a, b) => a.date.localeCompare(b.date));
    const productData = Object.entries(data.byProduct).map(([name, value]) => ({ name, value: value / 1e7 })).sort((a, b) => b.value - a.value);
    const categoryData = Object.entries(data.byCategory).map(([name, value]) => ({ name, value: value / 1e7, fill: CATEGORY_COLORS[name] || "#666" }));
    const regionData = Object.entries(data.byRegion).map(([name, value]) => ({ name, value: value / 1e7 })).sort((a, b) => b.value - a.value);
    const heatmapMax = Math.max(...data.heatmap.values.flat());
    const historicalSpark = data.monthlyHistorical.slice(-24).map((d) => d.Revenue / 1e7);
    const predictedSpark = data.monthlyPredicted.map((d) => d.Revenue / 1e7);
    const categoryTotal = categoryData.reduce((s, c) => s + c.value, 0);

    const lastYearRevenue = data.monthlyHistorical.filter(d => d.Date.startsWith("2024")).reduce((s, d) => s + d.Revenue, 0) / 1e7;
    const prevYearRevenue = data.monthlyHistorical.filter(d => d.Date.startsWith("2023")).reduce((s, d) => s + d.Revenue, 0) / 1e7;
    const yoyGrowth = prevYearRevenue > 0 ? ((lastYearRevenue - prevYearRevenue) / prevYearRevenue) * 100 : 0;

    const regionTotal = regionData.reduce((s, r) => s + r.value, 0);
    const topRegionShare = regionData.length > 0 ? ((regionData[0].value / regionTotal) * 100) : 0;

    return {
      lineData, productData, categoryData, regionData, heatmapMax,
      historicalSpark, predictedSpark, categoryTotal,
      yoyGrowth, topRegionShare,
    };
  }, [data]);

  if (loading || !data || !processed) {
    return (
      <main className="noise-overlay relative min-h-svh bg-[#080810] text-zinc-100">
        <ParticleField />
        <AmbientBackground />
        <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#080810]/70 backdrop-blur-xl">
          <div className="mx-auto flex h-14 max-w-[1400px] items-center px-6">
            <div className="shimmer-block h-4 w-32 rounded" />
          </div>
        </header>
        <DashboardSkeleton />
      </main>
    );
  }

  const {
    lineData, productData, categoryData, regionData, heatmapMax,
    historicalSpark, predictedSpark, categoryTotal,
    yoyGrowth, topRegionShare,
  } = processed;

  const heroStats = [
    { label: "Total Revenue", value: data.totalHistorical / 1e7, prefix: "₹", suffix: "Cr", color: "#3b82f6", sparkData: historicalSpark, badge: "10yr", trend: yoyGrowth, icon: <IndianRupee className="h-3.5 w-3.5" style={{ color: "#3b82f6" }} /> },
    { label: "2025 Forecast", value: data.totalPredicted / 1e7, prefix: "₹", suffix: "Cr", color: "#10b981", sparkData: predictedSpark, badge: "AI", icon: <TrendingUp className="h-3.5 w-3.5" style={{ color: "#10b981" }} /> },
    { label: "Top Product", textValue: data.bestProduct, color: "#a78bfa", icon: <Award className="h-3.5 w-3.5" style={{ color: "#a78bfa" }} /> },
    { label: "Top Region", textValue: data.bestRegion, color: "#f59e0b", icon: <MapPin className="h-3.5 w-3.5" style={{ color: "#f59e0b" }} /> },
  ];

  return (
    <main ref={mainRef} className="noise-overlay relative min-h-svh bg-[#080810] text-zinc-100">
      <ScrollProgress />

      <motion.div style={{ y: smoothParallax }} className="fixed inset-0 z-0">
        <ParticleField />
        <AmbientBackground />
      </motion.div>

      {/* ─── Header ─── */}
      <motion.header
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: "spring" as const, damping: 25, stiffness: 120 }}
        className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#080810]/70 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <Link href="/" className="group flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition-all hover:border-blue-500/30 hover:bg-white/[0.06] hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            </Link>
            <div className="flex items-center gap-3">
              <h1 className="gradient-text text-base font-bold tracking-tight">FreshBite Foods</h1>
              <div className="hidden items-center gap-1.5 sm:flex">
                <div className="status-dot h-1.5 w-1.5 rounded-full bg-emerald-400" />
                <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-zinc-500">Live</span>
              </div>
            </div>
          </div>
          <button onClick={() => window.location.reload()} className="group flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-[11px] font-medium text-zinc-400 transition-all hover:border-blue-500/30 hover:bg-white/[0.06] hover:text-white">
            <RefreshCw className="h-3 w-3 transition-transform duration-500 group-hover:rotate-180" />
            Refresh
          </button>
        </div>
      </motion.header>

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 py-8">

        {/* ─── Hero Stats ─── */}
        <HeroStats stats={heroStats} />

        {/* ─── Insight 1 ─── */}
        <InsightCallout
          headline={`Revenue has grown consistently over 10 years, reaching ₹${(data.totalHistorical / 1e7).toFixed(1)} Cr.`}
          detail={`AI model predicts ₹${(data.totalPredicted / 1e7).toFixed(1)} Cr for 2025. Year-over-year growth stands at ${yoyGrowth >= 0 ? "+" : ""}${yoyGrowth.toFixed(1)}%.`}
          color="#3b82f6"
        />

        <AnimatedDivider />

        {/* ─── 01 Revenue Trend ─── */}
        <motion.div
          variants={fromLeft}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          className="mb-10"
        >
          <SectionIndicator number="01" title="Revenue Trend" subtitle="Historical 2015-2024 vs 2025 AI Prediction" color="#3b82f6" />
          <MotionCard glowColor="#3b82f6">
            <div className="p-6">
              <div style={{ width: "100%", height: 380 }}>
                <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                  <AreaChart data={lineData} margin={{ top: 10, right: 16, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gH" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gP" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="date" tick={{ fill: "#52525b", fontSize: 10 }} tickLine={false} axisLine={false} />
                    <YAxis tick={{ fill: "#52525b", fontSize: 10 }} tickFormatter={(v) => `₹${v}`} tickLine={false} axisLine={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Legend verticalAlign="top" align="right" height={28} iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: "#71717a" }} />
                    <Area type="monotone" dataKey="historical" name="Historical" stroke="#3b82f6" strokeWidth={2} fill="url(#gH)" dot={false} connectNulls animationDuration={1500} animationEasing="ease-out" />
                    <Area type="monotone" dataKey="predicted" name="2025 Predicted" stroke="#10b981" strokeWidth={2} strokeDasharray="6 4" fill="url(#gP)" dot={<PulseDot />} connectNulls animationDuration={1500} animationBegin={800} animationEasing="ease-out" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </MotionCard>
        </motion.div>

        {/* ─── Insight 2 ─── */}
        <InsightCallout
          headline={`${data.bestProduct} leads all products at ₹${(productData[0]?.value ?? 0).toFixed(1)} Cr total revenue.`}
          detail={`The top 3 products account for over 50% of revenue. Category breakdown reveals ${categoryData.length} distinct segments.`}
          color="#6366f1"
        />

        <AnimatedDivider />

        {/* ─── 02 Product Performance + 03 Category Share ─── */}
        <div className="mb-10 grid gap-6 lg:grid-cols-5">
          <motion.div
            className="lg:col-span-3"
            variants={fromLeft}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
          >
            <SectionIndicator number="02" title="Product Performance" subtitle="Revenue by product — all time" color="#6366f1" />
            <MotionCard glowColor="#6366f1" className="h-full" delay={0.05}>
              <div className="p-6">
                <div style={{ width: "100%", height: 340 }}>
                  <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                    <BarChart data={productData} layout="vertical" margin={{ left: 70, right: 20, top: 5, bottom: 5 }} barCategoryGap="24%">
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                      <XAxis type="number" tick={{ fill: "#52525b", fontSize: 10 }} tickFormatter={(v) => `₹${v}`} tickLine={false} axisLine={false} />
                      <YAxis type="category" dataKey="name" tick={{ fill: "#a1a1aa", fontSize: 11 }} width={65} tickLine={false} axisLine={false} />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                      <Bar dataKey="value" name="Revenue" radius={[0, 8, 8, 0]} animationDuration={1200}>
                        {productData.map((_, i) => (
                          <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} fillOpacity={0.9} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </MotionCard>
          </motion.div>

          <motion.div
            className="lg:col-span-2"
            variants={fromRight}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
          >
            <SectionIndicator number="03" title="Category Share" subtitle="Revenue breakdown" color="#8b5cf6" />
            <MotionCard glowColor="#8b5cf6" className="h-full" delay={0.1}>
              <div className="p-6">
                <div className="relative" style={{ width: "100%", height: 340 }}>
                  <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                    <PieChart>
                      <defs>
                        {categoryData.map((entry, i) => (
                          <linearGradient key={i} id={`cg${i}`} x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor={entry.fill} stopOpacity={1} />
                            <stop offset="100%" stopColor={entry.fill} stopOpacity={0.5} />
                          </linearGradient>
                        ))}
                      </defs>
                      <Pie data={categoryData} cx="50%" cy="45%" innerRadius={60} outerRadius={105} paddingAngle={4} dataKey="value" nameKey="name" strokeWidth={0} animationDuration={1200} cornerRadius={4}>
                        {categoryData.map((_, i) => (<Cell key={i} fill={`url(#cg${i})`} />))}
                      </Pie>
                      <Tooltip content={<ChartTooltip />} />
                      <Legend verticalAlign="bottom" iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: "#a1a1aa", paddingTop: 8 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center" style={{ paddingBottom: 40 }}>
                    <div className="text-center">
                      <p className="text-2xl font-black text-zinc-100">₹{categoryTotal.toFixed(0)}</p>
                      <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">Cr Total</p>
                    </div>
                  </div>
                </div>
              </div>
            </MotionCard>
          </motion.div>
        </div>

        {/* ─── Insight 3 ─── */}
        <InsightCallout
          headline={`${data.bestRegion} region dominates with ${topRegionShare.toFixed(0)}% of total revenue.`}
          detail="December consistently peaks across all years. The heatmap reveals seasonal sales patterns with Q4 driving highest volumes."
          color="#10b981"
        />

        <AnimatedDivider />

        {/* ─── 04 Region + 05 Heatmap ─── */}
        <div className="mb-10 grid gap-6 lg:grid-cols-2">
          <motion.div
            variants={fromLeft}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
          >
            <SectionIndicator number="04" title="Region Performance" subtitle="Revenue by region" color="#10b981" />
            <MotionCard glowColor="#10b981" className="h-full" delay={0.05}>
              <div className="p-6">
                <div style={{ width: "100%", height: 280 }}>
                  <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
                    <BarChart data={regionData} margin={{ top: 10, right: 16, left: -10, bottom: 5 }}>
                      <defs>
                        {regionData.map((_, i) => (
                          <linearGradient key={i} id={`rg${i}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={REGION_COLORS[i % REGION_COLORS.length]} stopOpacity={0.95} />
                            <stop offset="100%" stopColor={REGION_COLORS[i % REGION_COLORS.length]} stopOpacity={0.2} />
                          </linearGradient>
                        ))}
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="name" tick={{ fill: "#a1a1aa", fontSize: 11 }} tickLine={false} axisLine={false} />
                      <YAxis tick={{ fill: "#52525b", fontSize: 10 }} tickFormatter={(v) => `₹${v}`} tickLine={false} axisLine={false} />
                      <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                      <Bar dataKey="value" name="Revenue" radius={[10, 10, 0, 0]} animationDuration={1200}>
                        {regionData.map((_, i) => (<Cell key={i} fill={`url(#rg${i})`} />))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </MotionCard>
          </motion.div>

          <motion.div
            variants={fromRight}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-40px" }}
          >
            <SectionIndicator number="05" title="Revenue Heatmap" subtitle="Year x Month intensity" color="#f59e0b" />
            <MotionCard glowColor="#f59e0b" className="h-full" delay={0.1}>
              <div className="p-6">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th className="pb-2 pr-2 text-left text-[10px] font-semibold uppercase tracking-[0.15em] text-zinc-500">Mon</th>
                        {data.heatmap.years.map((y) => (
                          <th key={y} className="pb-2 px-[3px] text-center text-[10px] font-medium text-zinc-500">{String(y).slice(2)}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data.heatmap.months.map((m, ri) => (
                        <tr key={m}>
                          <td className="pr-2 py-[2px] text-[10px] font-semibold text-zinc-400">{MONTHS[m - 1]}</td>
                          {data.heatmap.values[ri].map((v, ci) => {
                            const intensity = v > 0 ? v / heatmapMax : 0;
                            return (
                              <td key={ci} className="px-[2px] py-[2px] text-center">
                                <span
                                  className="heatmap-cell inline-flex min-w-[26px] items-center justify-center rounded-md px-1 py-[3px] text-[9px] font-bold tabular-nums"
                                  style={{
                                    backgroundColor: v > 0 ? `rgba(234, 88, 12, ${0.15 + intensity * 0.7})` : "rgba(255,255,255,0.03)",
                                    color: intensity > 0.35 ? "#fff" : "#71717a",
                                  }}
                                  title={`₹${(v / 1e7).toFixed(1)} Cr`}
                                >
                                  {(v / 1e7).toFixed(0)}
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </MotionCard>
          </motion.div>
        </div>

        {/* ─── Footer ─── */}
        <AnimatedDivider className="mb-2" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ type: "spring" as const, damping: 25, stiffness: 90, delay: 0.2 }}
          className="flex flex-col items-center gap-4 pb-16 pt-4"
        >
          <h2 className="gradient-text text-lg font-bold tracking-tight">FreshBite Foods</h2>
          <div className="flex items-center gap-2 text-[11px] text-zinc-500">
            <Sparkles className="h-3 w-3 text-blue-400 animate-float" />
            <span>Powered by <strong className="text-zinc-300">LightGBM</strong> ML Model</span>
            <Zap className="h-3 w-3 text-amber-400 animate-float" style={{ animationDelay: "-3s" }} />
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <span className="tech-badge">React 19</span>
            <span className="tech-badge">Framer Motion</span>
            <span className="tech-badge">Recharts</span>
            <span className="tech-badge">LightGBM</span>
            <span className="tech-badge">Next.js 16</span>
          </div>
          <p className="text-[10px] tracking-[0.2em] text-zinc-600 uppercase">DVST — Data Visualization, Sales & Trends</p>
        </motion.div>
      </div>
    </main>
  );
}
