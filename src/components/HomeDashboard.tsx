import React, { useState } from "react";
import {
  AlertTriangle,
  BatteryCharging,
  BatteryFull,
  CheckCircle2,
  Cpu,
  Fuel,
  Home,
  Lightbulb,
  Phone,
  Power,
  ShieldCheck,
  Sun,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";
import { useMicrogrid } from "../context/MicrogridContext";
import { useT } from "../i18n";

type ChartRange = "24h" | "7d" | "30d";

const CHART_DATA: Record<
  ChartRange,
  { labels: string[]; gen: number[]; load: number[]; genKwh: number[]; loadKwh: number[] }
> = {
  "24h": {
    labels: ["6am", "9am", "12pm", "3pm", "6pm", "9pm"],
    gen: [18, 62, 95, 84, 32, 4],
    load: [24, 38, 42, 46, 68, 52],
    genKwh: [2.2, 7.6, 11.8, 10.4, 3.9, 0.5],
    loadKwh: [2.9, 4.7, 5.2, 5.7, 8.4, 6.4],
  },
  "7d": {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    gen: [78, 86, 64, 92, 88, 74],
    load: [52, 55, 58, 50, 54, 62],
    genKwh: [44, 49, 36, 52, 50, 42],
    loadKwh: [29, 31, 33, 28, 31, 35],
  },
  "30d": {
    labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5", "Avg"],
    gen: [82, 76, 89, 84, 91, 84],
    load: [54, 58, 52, 56, 55, 55],
    genKwh: [312, 289, 338, 319, 345, 321],
    loadKwh: [205, 220, 198, 213, 209, 209],
  },
};

export const HomeDashboard: React.FC = () => {
  const {
    lang,
    site,
    totalLoadKw,
    netBatteryKw,
    setActiveTab,
    reportProblem,
  } = useMicrogrid();
  const t = useT(lang);

  const [chartRange, setChartRange] = useState<ChartRange>("24h");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [activeModal, setActiveModal] = useState<"tips" | "report" | "call" | null>(null);

  // Report Problem form state
  const [issueTitle, setIssueTitle] = useState("");
  const [issueSeverity, setIssueSeverity] = useState<"warning" | "critical">("warning");
  const [issueNotes, setIssueNotes] = useState("");
  const [reportSubmitted, setReportSubmitted] = useState(false);

  // Call Technician confirmation
  const [callLogged, setCallLogged] = useState(false);

  const isHealthy = netBatteryKw >= 0 && site.batterySoc >= 40;
  const activeChart = CHART_DATA[chartRange];

  const handleSubmitProblem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!issueTitle.trim()) return;
    reportProblem(
      issueTitle.trim(),
      issueNotes.trim() || "Reported by village operator from Home dashboard.",
      issueSeverity
    );
    setReportSubmitted(true);
    setTimeout(() => {
      setReportSubmitted(false);
      setIssueTitle("");
      setIssueNotes("");
      setActiveModal(null);
      setActiveTab("alerts");
    }, 1000);
  };

  return (
    <div className="space-y-5">
      {/* Hero Traffic-Light Status Card */}
      <section
        aria-label="System Status"
        className={`rounded-xl bg-surface-container/70 backdrop-blur-xl p-5 sm:p-6 border ${
          isHealthy
            ? "border-status-healthy/40 shadow-[0_8px_32px_rgba(16,185,129,0.12)]"
            : "border-status-warning/40 shadow-[0_8px_32px_rgba(245,158,11,0.12)]"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4">
            <div
              className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 animate-pulse-soft border ${
                isHealthy
                  ? "bg-status-healthy/20 border-status-healthy/40 text-status-healthy"
                  : "bg-status-warning/20 border-status-warning/40 text-status-warning"
              }`}
            >
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-semibold mb-1.5 ${
                  isHealthy
                    ? "bg-status-healthy/15 border-status-healthy/40 text-status-healthy"
                    : "bg-status-warning/15 border-status-warning/40 text-status-warning"
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isHealthy ? t("systemHealthy") : t("systemCaution")}</span>
              </div>
              <h1 className="font-display text-2xl md:text-[32px] md:leading-[40px] font-semibold tracking-tight text-on-surface">
                {isHealthy ? t("heroTitleHealthy") : t("heroTitleCaution")}
              </h1>
              <p className="text-sm text-on-surface-variant mt-1">
                {isHealthy ? t("heroDescHealthy") : t("heroDescCaution")}
              </p>
            </div>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center bg-surface-container-low/80 border border-outline-variant/40 rounded-xl px-4 py-3 shrink-0">
            <span className="text-xs font-semibold text-on-surface-variant">
              {t("estimatedReserve")}
            </span>
            <span
              className={`text-2xl sm:text-[32px] sm:leading-[38px] font-bold tabular-nums font-mono ${
                isHealthy ? "text-status-healthy" : "text-status-warning"
              }`}
            >
              {isHealthy ? "~6h 45m" : "~4h 50m"}
            </span>
          </div>
        </div>
      </section>

      {/* Bento Grid: Energy-Flow Diagram + Live Telemetry Tiles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Energy-Flow Diagram Card (7 cols) */}
        <section
          aria-label="Live Energy Flow"
          className="lg:col-span-7 rounded-xl bg-surface-container/65 backdrop-blur-xl border border-outline-variant/50 p-5 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-on-surface">
                {t("liveEnergyFlow")}
              </h2>
              <p className="text-sm text-on-surface-variant">{t("liveEnergyFlowDesc")}</p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary-container/15 border border-primary/30 text-primary text-xs font-semibold whitespace-nowrap">
              <Zap className="w-3.5 h-3.5" />
              {t("autoBalance")}
            </span>
          </div>

          <div className="relative w-full py-2">
            {/* Top 3-column flow */}
            <div className="grid grid-cols-3 gap-2 sm:gap-4 items-center">
              {/* Solar PV */}
              <div className="flex flex-col items-center text-center p-3 rounded-xl bg-surface-container-high/70 border border-status-healthy/40">
                <div className="w-11 h-11 rounded-full bg-status-healthy/20 flex items-center justify-center text-status-healthy mb-2">
                  <Sun className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold text-on-surface-variant">
                  {t("solarPv")}
                </span>
                <span className="text-lg sm:text-xl font-bold text-on-surface tabular-nums font-mono mt-0.5">
                  {site.pvPowerKw.toFixed(1)} kW
                </span>
                <span className="text-xs font-semibold text-status-healthy mt-0.5">
                  {t("generating")}
                </span>
              </div>

              {/* Smart Inverter Hub */}
              <div className="flex flex-col items-center justify-center relative">
                <svg
                  aria-hidden="true"
                  className="w-full h-6 overflow-visible mb-1"
                  fill="none"
                  viewBox="0 0 120 20"
                >
                  <path
                    className="animate-flow"
                    d="M 0 10 L 120 10"
                    stroke="#10B981"
                    strokeLinecap="round"
                    strokeWidth="3"
                  />
                </svg>
                <div className="w-14 h-14 rounded-2xl bg-primary-container/20 border border-primary/50 flex items-center justify-center text-primary shadow-[0_0_24px_rgba(78,222,163,0.2)]">
                  <Cpu className="w-7 h-7" />
                </div>
                <span className="text-xs font-semibold text-on-surface-variant mt-1.5 text-center">
                  {t("smartInverter")}
                </span>
                <svg
                  aria-hidden="true"
                  className="w-full h-6 overflow-visible mt-1"
                  fill="none"
                  viewBox="0 0 120 20"
                >
                  <path
                    className="animate-flow"
                    d="M 0 10 L 120 10"
                    stroke="#7bd0ff"
                    strokeLinecap="round"
                    strokeWidth="3"
                  />
                </svg>
              </div>

              {/* Village Load */}
              <div className="flex flex-col items-center text-center p-3 rounded-xl bg-surface-container-high/70 border border-secondary/40">
                <div className="w-11 h-11 rounded-full bg-secondary/20 flex items-center justify-center text-secondary mb-2">
                  <Home className="w-5 h-5" />
                </div>
                <span className="text-xs font-semibold text-on-surface-variant">
                  {t("villageLoad")}
                </span>
                <span className="text-lg sm:text-xl font-bold text-on-surface tabular-nums font-mono mt-0.5">
                  {totalLoadKw.toFixed(1)} kW
                </span>
                <span className="text-xs font-semibold text-secondary mt-0.5 tabular-nums">
                  {site.homesCount} {t("homesUnit")}
                </span>
              </div>
            </div>

            {/* Bottom Row: Battery & Diesel Generator */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 pt-4 border-t border-outline-variant/40">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low/80 border border-status-healthy/30">
                <div className="w-10 h-10 rounded-xl bg-status-healthy/20 flex items-center justify-center text-status-healthy shrink-0">
                  <BatteryCharging className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-on-surface-variant block">
                    {t("batteryBank")}
                  </span>
                  <span className="text-base font-bold text-on-surface tabular-nums font-mono">
                    {site.batterySoc}% SoC
                  </span>
                  <span
                    className={`text-xs font-semibold block tabular-nums ${
                      netBatteryKw >= 0 ? "text-status-healthy" : "text-status-warning"
                    }`}
                  >
                    {netBatteryKw >= 0 ? `+${netBatteryKw.toFixed(1)}` : netBatteryKw.toFixed(1)} kW{" "}
                    {netBatteryKw >= 0 ? t("charging") : t("discharging")}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-container-low/80 border border-outline-variant/40">
                <div className="w-10 h-10 rounded-xl bg-surface-container-highest flex items-center justify-center text-on-surface-variant shrink-0">
                  <Fuel className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-on-surface-variant block">
                    {t("dieselGen")}
                  </span>
                  <span className="text-base font-bold text-on-surface">
                    {site.generatorOn ? t("running") : t("standby")}
                  </span>
                  <span className="text-xs font-semibold text-on-surface-variant block tabular-nums font-mono">
                    0.0 kW • OFF
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Live Telemetry Tiles Grid (5 cols) */}
        <section aria-label="Live Telemetry" className="lg:col-span-5 grid grid-cols-2 gap-3.5">
          {/* PV Power */}
          <div className="rounded-xl bg-surface-container/65 backdrop-blur-xl border border-outline-variant/50 p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-on-surface-variant">
                {t("pvPower")}
              </span>
              <Sun className="w-5 h-5 text-status-healthy" />
            </div>
            <div className="my-3">
              <span className="text-3xl font-bold text-on-surface tabular-nums font-mono">
                {site.pvPowerKw.toFixed(1)}
              </span>
              <span className="text-sm font-semibold text-on-surface-variant ml-1">kW</span>
            </div>
            <div className="inline-flex items-center gap-1 text-status-healthy text-xs font-semibold">
              <TrendingUp className="w-4 h-4" />
              <span>{t("peakSunWindow")}</span>
            </div>
          </div>

          {/* Load */}
          <button
            type="button"
            onClick={() => setActiveTab("loads")}
            className="text-left rounded-xl bg-surface-container/65 backdrop-blur-xl border border-outline-variant/50 hover:border-secondary/50 p-4 flex flex-col justify-between transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-xs font-semibold text-on-surface-variant">
                {t("loadLabel")}
              </span>
              <Zap className="w-5 h-5 text-secondary" />
            </div>
            <div className="my-3">
              <span className="text-3xl font-bold text-on-surface tabular-nums font-mono">
                {totalLoadKw.toFixed(1)}
              </span>
              <span className="text-sm font-semibold text-on-surface-variant ml-1">kW</span>
            </div>
            <div className="inline-flex items-center gap-1 text-secondary text-xs font-semibold">
              <Home className="w-4 h-4" />
              <span>{totalLoadKw > 6.5 ? t("highDemand") : t("normalDemand")}</span>
            </div>
          </button>

          {/* Battery SoC */}
          <button
            type="button"
            onClick={() => setActiveTab("forecast")}
            className="text-left rounded-xl bg-surface-container/65 backdrop-blur-xl border border-status-healthy/40 hover:border-status-healthy p-4 flex flex-col justify-between transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between w-full">
              <span className="text-xs font-semibold text-on-surface-variant">
                {t("batterySoc")}
              </span>
              <BatteryFull className="w-5 h-5 text-status-healthy" />
            </div>
            <div className="my-2">
              <span className="text-3xl font-bold text-status-healthy tabular-nums font-mono">
                {site.batterySoc}%
              </span>
            </div>
            <p className="text-xs font-semibold text-on-surface-variant tabular-nums font-mono">
              {site.batteryVoltage.toFixed(1)}V • {site.batteryTempC}°C
            </p>
          </button>

          {/* Generator */}
          <div className="rounded-xl bg-surface-container/65 backdrop-blur-xl border border-outline-variant/50 p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-on-surface-variant">
                {t("generatorLabel")}
              </span>
              <Power className="w-5 h-5 text-on-surface-variant" />
            </div>
            <div className="my-2">
              <span className="text-xl font-bold text-on-surface font-mono">
                {site.generatorOn ? "ON" : "OFF"}
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-container-highest text-on-surface-variant text-xs font-semibold w-fit">
              {site.generatorOn ? t("running") : t("standby")}
            </div>
          </div>
        </section>
      </div>

      {/* Historical Chart: Generation vs Consumption */}
      <section
        aria-label="Generation vs Consumption History"
        className="rounded-xl bg-surface-container/65 backdrop-blur-xl border border-outline-variant/50 p-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-xl font-semibold text-on-surface">
              {t("genVsConsTitle")}
            </h2>
            <p className="text-sm text-on-surface-variant">{t("genVsConsDesc")}</p>
          </div>
          {/* 24h / 7d / 30d Tabs */}
          <div
            className="inline-flex p-1 rounded-xl bg-surface-container-lowest/80 border border-outline-variant/40 self-start sm:self-auto"
            role="tablist"
          >
            {(["24h", "7d", "30d"] as ChartRange[]).map((range) => (
              <button
                key={range}
                type="button"
                role="tab"
                aria-selected={chartRange === range}
                onClick={() => setChartRange(range)}
                className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  chartRange === range
                    ? "bg-primary-container text-on-primary"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-5 mb-4">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-status-healthy" />
            <span className="text-xs font-semibold text-on-surface-variant">
              {t("solarGenLegend")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-secondary" />
            <span className="text-xs font-semibold text-on-surface-variant">
              {t("villageConsLegend")}
            </span>
          </div>
        </div>

        {/* Responsive Dual-Bar Chart */}
        <div className="grid grid-cols-6 gap-2 sm:gap-4 items-end h-44 pt-6 pb-2 border-b border-outline-variant/40 relative">
          {activeChart.labels.map((label, idx) => (
            <div
              key={label}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="relative flex items-end justify-center gap-1.5 h-full group cursor-pointer"
            >
              {hoveredIdx === idx && (
                <div className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-1 rounded-md bg-surface-container-highest border border-outline-variant text-[11px] font-mono text-on-surface whitespace-nowrap shadow-md z-10 tabular-nums">
                  {activeChart.genKwh[idx]} / {activeChart.loadKwh[idx]} kWh
                </div>
              )}
              <div
                className="w-3 sm:w-5 rounded-t-md bg-status-healthy/85 group-hover:bg-status-healthy transition-all duration-300"
                style={{ height: `${activeChart.gen[idx]}%` }}
              />
              <div
                className="w-3 sm:w-5 rounded-t-md bg-secondary/85 group-hover:bg-secondary transition-all duration-300"
                style={{ height: `${activeChart.load[idx]}%` }}
              />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-6 gap-2 sm:gap-4 pt-2 text-center text-xs font-semibold text-on-surface-variant">
          {activeChart.labels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
      </section>

      {/* Three Large Touch-Friendly Quick Action Buttons */}
      <section aria-label="Quick Actions" className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <button
          type="button"
          onClick={() => setActiveModal("tips")}
          className="min-h-[56px] px-5 py-3.5 rounded-xl bg-primary-container text-on-primary hover:brightness-110 active:scale-95 transition-all duration-150 flex items-center justify-center gap-2.5 text-base font-semibold shadow-lg cursor-pointer"
        >
          <Lightbulb className="w-5 h-5" />
          <span>{t("viewTips")}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal("report")}
          className="min-h-[56px] px-5 py-3.5 rounded-xl bg-surface-container-high/80 border border-outline-variant/60 text-on-surface hover:bg-surface-bright active:scale-95 transition-all duration-150 flex items-center justify-center gap-2.5 text-base font-semibold cursor-pointer"
        >
          <AlertTriangle className="w-5 h-5 text-status-warning" />
          <span>{t("reportProblem")}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal("call")}
          className="min-h-[56px] px-5 py-3.5 rounded-xl bg-surface-container-high/80 border border-outline-variant/60 text-on-surface hover:bg-surface-bright active:scale-95 transition-all duration-150 flex items-center justify-center gap-2.5 text-base font-semibold cursor-pointer"
        >
          <Phone className="w-5 h-5 text-secondary" />
          <span>{t("callTechnician")}</span>
        </button>
      </section>

      {/* Quick Action Modals */}
      {activeModal === "tips" && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-lg rounded-2xl bg-surface-container border border-outline-variant/60 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Lightbulb className="w-5 h-5 text-primary" />
                <h3 className="font-display text-lg font-bold text-on-surface">
                  {lang === "bm"
                    ? "Tip Penjimatan Tenaga Kampung"
                    : "Village Energy-Saving Tips"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-2 rounded-lg hover:bg-surface-container-high text-on-surface-variant cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <ul className="space-y-3 text-sm text-on-surface-variant">
              <li className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/40">
                <span className="font-semibold text-on-surface block mb-0.5">
                  {lang === "bm"
                    ? "1. Guna Beban Berat 11:00 PG – 2:30 PTG"
                    : "1. Shift Heavy Machinery to 11:00 AM – 2:30 PM"}
                </span>
                {lang === "bm"
                  ? "Jalankan Pam Air dan Kilang Padi semasa suria puncak untuk mengelakkan nyahcas bateri malam."
                  : "Run the Water Pump and Rice Mill during peak solar surplus to keep battery SoC above 75% before sunset."}
              </li>
              <li className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/40">
                <span className="font-semibold text-on-surface block mb-0.5">
                  {lang === "bm"
                    ? "2. Bersihkan Habuk Panel Rentetan B"
                    : "2. Clean Dust on Array String B"}
                </span>
                {lang === "bm"
                  ? "Rentetan B kini menjana 32% lebih rendah. Pembersihan pagi meningkatkan cas harian sebanyak ~3.2 kWh."
                  : "String B is currently 32% below baseline. Morning washing can recover ~3.2 kWh of daily harvest."}
              </li>
              <li className="p-3 rounded-xl bg-surface-container-low border border-outline-variant/40">
                <span className="font-semibold text-on-surface block mb-0.5">
                  {lang === "bm"
                    ? "3. Mod Musim Tengkujuh"
                    : "3. Keep Monsoon Reserve Active During Cloudy Weeks"}
                </span>
                {lang === "bm"
                  ? "Simpanan 35% melindungi Peti Sejuk Klinik dan Lampu Kampung sepanjang malam mendung."
                  : "A 35% SoC floor protects Clinic Fridge and Village Lights through multi-day monsoon cloud cover."}
              </li>
            </ul>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setActiveModal(null);
                  setActiveTab("loads");
                }}
                className="px-4 py-2.5 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:brightness-110 cursor-pointer"
              >
                {lang === "bm" ? "Buka Kawalan Beban" : "Open Load Controls"}
              </button>
            </div>
          </div>
        </div>
      )}

      {activeModal === "report" && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSubmitProblem}
            className="w-full max-w-lg rounded-2xl bg-surface-container border border-outline-variant/60 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <AlertTriangle className="w-5 h-5 text-status-warning" />
                <h3 className="font-display text-lg font-bold text-on-surface">
                  {t("reportProblem")}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-2 rounded-lg hover:bg-surface-container-high text-on-surface-variant cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                  {lang === "bm" ? "Ringkasan Masalah" : "Issue Summary"}
                </label>
                <input
                  required
                  value={issueTitle}
                  onChange={(e) => setIssueTitle(e.target.value)}
                  placeholder={
                    lang === "bm"
                      ? "cth., Inverter mengeluarkan bunyi amaran"
                      : "e.g., Inverter fan noise or feeder breaker trip"
                  }
                  className="w-full rounded-xl bg-surface-container-low border border-outline-variant/60 px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                  {lang === "bm" ? "Tahap Keterukan" : "Severity"}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setIssueSeverity("warning")}
                    className={`py-2.5 rounded-xl border text-sm font-semibold cursor-pointer ${
                      issueSeverity === "warning"
                        ? "bg-status-warning/20 border-status-warning text-status-warning"
                        : "bg-surface-container-low border-outline-variant/50 text-on-surface-variant"
                    }`}
                  >
                    {lang === "bm" ? "Amaran (Kuning)" : "Amber Warning"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIssueSeverity("critical")}
                    className={`py-2.5 rounded-xl border text-sm font-semibold cursor-pointer ${
                      issueSeverity === "critical"
                        ? "bg-status-critical/20 border-status-critical text-status-critical"
                        : "bg-surface-container-low border-outline-variant/50 text-on-surface-variant"
                    }`}
                  >
                    {lang === "bm" ? "Kritikal (Segera)" : "Critical / Urgent"}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-on-surface-variant mb-1">
                  {lang === "bm" ? "Butiran Tambahan" : "Additional Notes"}
                </label>
                <textarea
                  rows={3}
                  value={issueNotes}
                  onChange={(e) => setIssueNotes(e.target.value)}
                  placeholder={
                    lang === "bm"
                      ? "Terangkan lokasi litar atau bacaan meter..."
                      : "Describe affected circuit, inverter code, or field observation..."
                  }
                  className="w-full rounded-xl bg-surface-container-low border border-outline-variant/60 px-3.5 py-2.5 text-sm text-on-surface focus:outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="px-4 py-2.5 rounded-xl bg-surface-container-high text-on-surface text-sm font-semibold cursor-pointer"
              >
                {lang === "bm" ? "Batal" : "Cancel"}
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:brightness-110 cursor-pointer"
              >
                {reportSubmitted
                  ? lang === "bm"
                    ? "Laporan Dihantar!"
                    : "Alert Logged!"
                  : lang === "bm"
                  ? "Hantar Laporan"
                  : "Submit Report"}
              </button>
            </div>
          </form>
        </div>
      )}

      {activeModal === "call" && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-surface-container border border-outline-variant/60 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Phone className="w-5 h-5 text-secondary" />
                <h3 className="font-display text-lg font-bold text-on-surface">
                  {t("callTechnician")}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="p-2 rounded-lg hover:bg-surface-container-high text-on-surface-variant cursor-pointer"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/50 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-on-surface">Encik Razak bin Mamat</p>
                  <p className="text-xs text-on-surface-variant">
                    {lang === "bm" ? "Pengendali Tapak Utama" : "Lead Village Operator"} •{" "}
                    {site.code}
                  </p>
                  <p className="text-sm font-mono text-primary mt-1">+60 13-842 1904</p>
                </div>
                <a
                  href="tel:+60138421904"
                  onClick={() => setCallLogged(true)}
                  className="px-4 py-2.5 rounded-xl bg-primary-container text-on-primary text-xs font-semibold hover:brightness-110"
                >
                  {lang === "bm" ? "Panggil" : "Dial"}
                </a>
              </div>

              <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/50 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-on-surface">Sabah Grid Dispatch Desk</p>
                  <p className="text-xs text-on-surface-variant">
                    {lang === "bm" ? "Sokongan Teknikal Wilayah" : "Regional Engineering Support"}
                  </p>
                  <p className="text-sm font-mono text-secondary mt-1">+60 88-241 880</p>
                </div>
                <a
                  href="tel:+6088241880"
                  onClick={() => setCallLogged(true)}
                  className="px-4 py-2.5 rounded-xl bg-surface-container-high border border-outline-variant text-on-surface text-xs font-semibold hover:bg-surface-bright"
                >
                  {lang === "bm" ? "Panggil" : "Dial"}
                </a>
              </div>

              {callLogged && (
                <p className="text-xs text-status-healthy font-semibold">
                  {lang === "bm"
                    ? "Log panggilan direkodkan untuk penyelenggaraan."
                    : "Dispatch call logged for site maintenance tracking."}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
