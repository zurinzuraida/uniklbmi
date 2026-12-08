import React, { useState } from "react";
import {
  BatteryCharging,
  CheckCircle2,
  CloudMoon,
  CloudRain,
  CloudSun,
  Moon,
  Shield,
  Sun,
} from "lucide-react";
import { useMicrogrid } from "../context/MicrogridContext";
import { useT } from "../i18n";

type ForecastHorizon = "24h" | "7d";

const FORECAST_24H = [
  { time: "14:00", weather: "sunny" as const, pvPct: 90, loadPct: 42, pvKw: "8.4", loadKw: "3.9" },
  { time: "17:00", weather: "partly" as const, pvPct: 48, loadPct: 55, pvKw: "4.5", loadKw: "5.1" },
  { time: "20:00", weather: "rain" as const, pvPct: 4, loadPct: 74, pvKw: "0.0", loadKw: "6.8" },
  { time: "23:00", weather: "night" as const, pvPct: 4, loadPct: 32, pvKw: "0.0", loadKw: "2.9" },
  { time: "03:00", weather: "night" as const, pvPct: 4, loadPct: 24, pvKw: "0.0", loadKw: "2.1" },
  { time: "08:00", weather: "sunny" as const, pvPct: 65, loadPct: 45, pvKw: "6.1", loadKw: "4.2" },
];

const FORECAST_7D = [
  { dayEn: "Today", dayBm: "Hari Ini", weather: "sunny" as const, pvPct: 88, loadPct: 65, kwh: 48 },
  { dayEn: "Tue", dayBm: "Sel", weather: "partly" as const, pvPct: 72, loadPct: 68, kwh: 40 },
  { dayEn: "Wed", dayBm: "Rab", weather: "rain" as const, pvPct: 45, loadPct: 62, kwh: 26 },
  { dayEn: "Thu", dayBm: "Kha", weather: "rain" as const, pvPct: 52, loadPct: 60, kwh: 30 },
  { dayEn: "Fri", dayBm: "Jum", weather: "partly" as const, pvPct: 76, loadPct: 64, kwh: 42 },
  { dayEn: "Sat", dayBm: "Sab", weather: "sunny" as const, pvPct: 92, loadPct: 70, kwh: 51 },
  { dayEn: "Sun", dayBm: "Ahd", weather: "sunny" as const, pvPct: 90, loadPct: 66, kwh: 49 },
];

const HOURLY_BREAKDOWN = [
  {
    time: "14:00",
    labelEn: "Clear Sky",
    labelBm: "Langit Cerah",
    weather: "sunny" as const,
    pv: "8.4 kW",
    load: "3.9 kW",
    soc: "86%",
    socTone: "healthy" as const,
  },
  {
    time: "17:00",
    labelEn: "Partly Cloudy",
    labelBm: "Mendung Separa",
    weather: "partly" as const,
    pv: "4.5 kW",
    load: "5.1 kW",
    soc: "82%",
    socTone: "healthy" as const,
  },
  {
    time: "20:00",
    labelEn: "Monsoon Rain",
    labelBm: "Hujan Monsun",
    weather: "rain" as const,
    pv: "0.0 kW",
    load: "6.8 kW",
    soc: "64%",
    socTone: "neutral" as const,
  },
  {
    time: "03:00",
    labelEn: "Overnight Base",
    labelBm: "Beban Asas Malam",
    weather: "night" as const,
    pv: "0.0 kW",
    load: "2.1 kW",
    soc: "38%",
    socTone: "warning" as const,
  },
];

function WeatherIcon({
  type,
  className = "w-5 h-5",
}: {
  type: "sunny" | "partly" | "rain" | "night";
  className?: string;
}) {
  if (type === "sunny") return <Sun className={`${className} text-status-warning`} />;
  if (type === "partly") return <CloudSun className={`${className} text-on-surface-variant`} />;
  if (type === "rain") return <CloudRain className={`${className} text-secondary`} />;
  return <CloudMoon className={`${className} text-on-surface-variant`} />;
}

export const ForecastView: React.FC = () => {
  const { lang, site, monsoonMode, toggleMonsoonMode, reserveThreshold } = useMicrogrid();
  const t = useT(lang);
  const [horizon, setHorizon] = useState<ForecastHorizon>("24h");

  const confidencePct = monsoonMode ? site.monsoonConfidence : site.standardConfidence;
  const overnightMinSoc = monsoonMode
    ? site.overnightMinSocMonsoon
    : site.overnightMinSocStandard;

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-primary uppercase tracking-wider">
            {t("energyOutlook")}
          </p>
          <h1 className="font-display text-2xl md:text-[32px] md:leading-[40px] font-semibold text-on-surface">
            {t("forecastTitle")}
          </h1>
        </div>
        <p className="text-sm text-on-surface-variant">{t("forecastUpdated")}</p>
      </div>

      {/* Top Bento Grid: Hero Outlook + Monsoon-Season Mode */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
        {/* Hero 'Will we have power tonight?' Card (7 cols) */}
        <div className="lg:col-span-7 glass-card-healthy rounded-xl p-5 md:p-6 flex flex-col justify-between gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-on-surface-variant">
                {t("tonightsOutlook")}
              </span>
              <h2 className="font-display text-xl md:text-[32px] md:leading-[40px] font-semibold text-on-surface">
                {t("willWeHavePower")}
              </h2>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-status-healthy/15 border border-status-healthy/40 text-status-healthy">
              <CheckCircle2 className="w-4 h-4" />
              <span className="text-sm font-semibold tabular-nums">
                {t("confidenceYes", { pct: confidencePct })}
              </span>
            </div>
          </div>

          <p className="text-base text-on-surface/90">
            {monsoonMode
              ? t("forecastSummaryMonsoon", { site: site.name })
              : t("forecastSummaryStandard")}
          </p>

          {/* Key Overnight Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
            <div className="bg-surface-container-low/80 rounded-xl p-3.5 border border-outline-variant/40">
              <div className="flex items-center gap-1.5 text-on-surface-variant text-xs font-semibold mb-1">
                <BatteryCharging className="w-4 h-4 text-primary" />
                <span>{t("overnightMinSoc")}</span>
              </div>
              <div className="text-2xl sm:text-[32px] sm:leading-[38px] font-bold text-primary tabular-nums font-mono">
                {overnightMinSoc}%
              </div>
              <div className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
                {t("expectedAt6am")}
              </div>
            </div>

            <div className="bg-surface-container-low/80 rounded-xl p-3.5 border border-outline-variant/40">
              <div className="flex items-center gap-1.5 text-on-surface-variant text-xs font-semibold mb-1">
                <Sun className="w-4 h-4 text-secondary" />
                <span>{t("remainingSolar")}</span>
              </div>
              <div className="text-2xl sm:text-[32px] sm:leading-[38px] font-bold text-on-surface tabular-nums font-mono">
                {site.remainingSolarKwh} kWh
              </div>
              <div className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
                {t("untilSunset")}
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 bg-surface-container-low/80 rounded-xl p-3.5 border border-outline-variant/40">
              <div className="flex items-center gap-1.5 text-on-surface-variant text-xs font-semibold mb-1">
                <Moon className="w-4 h-4 text-status-warning" />
                <span>{t("overnightLoad")}</span>
              </div>
              <div className="text-2xl sm:text-[32px] sm:leading-[38px] font-bold text-on-surface tabular-nums font-mono">
                {site.overnightLoadKwh} kWh
              </div>
              <div className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
                {t("overnightEst")}
              </div>
            </div>
          </div>
        </div>

        {/* Monsoon-Season Mode Toggle Card (5 cols) */}
        <div className="lg:col-span-5 glass-card rounded-xl p-5 md:p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-secondary-container/20 text-secondary flex items-center justify-center shrink-0">
                <CloudRain className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold text-on-surface">
                  {t("monsoonMode")}
                </h2>
                <p className="text-sm font-semibold text-primary mt-0.5 tabular-nums">
                  {monsoonMode ? t("conservativeReserve") : t("standardReserve")}
                </p>
              </div>
            </div>

            {/* Accessible Switch */}
            <button
              type="button"
              role="switch"
              aria-checked={monsoonMode}
              aria-label="Toggle Monsoon-Season Mode"
              onClick={toggleMonsoonMode}
              className="relative inline-flex items-center justify-center w-14 h-12 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-primary rounded-xl"
            >
              <span
                className={`w-12 h-7 rounded-full transition-colors duration-200 flex items-center px-1 ${
                  monsoonMode ? "bg-primary-container" : "bg-surface-container-highest"
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full bg-on-primary shadow-md transition-transform duration-200 ${
                    monsoonMode ? "translate-x-5" : "translate-x-0 bg-on-surface"
                  }`}
                />
              </span>
            </button>
          </div>

          <p className="text-sm text-on-surface-variant leading-relaxed">
            {t("monsoonDesc")}
          </p>

          <div className="bg-surface-container-low/80 rounded-xl p-3.5 border border-outline-variant/40 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Shield
                className={`w-5 h-5 shrink-0 ${
                  monsoonMode ? "text-status-healthy" : "text-secondary"
                }`}
              />
              <div>
                <p className="text-sm font-semibold text-on-surface">
                  {monsoonMode ? t("cloudProtectionActive") : t("standardReserveMode")}
                </p>
                <p className="text-xs sm:text-sm text-on-surface-variant tabular-nums">
                  {monsoonMode
                    ? t("bufferAbove35")
                    : t("bufferAbove20")}
                </p>
              </div>
            </div>
            <span
              className={`px-2.5 py-1 rounded-full border text-xs font-semibold shrink-0 ${
                monsoonMode
                  ? "bg-status-healthy/15 border-status-healthy/40 text-status-healthy"
                  : "bg-secondary/15 border-secondary/40 text-secondary"
              }`}
            >
              {monsoonMode ? t("activeBadge") : `${reserveThreshold}%`}
            </span>
          </div>
        </div>
      </section>

      {/* PV Generation vs Demand Forecast Chart */}
      <section className="glass-card rounded-xl p-5 md:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-on-surface">
              {t("pvVsDemandTitle")}
            </h2>
            <p className="text-sm text-on-surface-variant">{t("pvVsDemandDesc")}</p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-surface-container-low border border-outline-variant/40 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setHorizon("24h")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all min-h-[40px] cursor-pointer ${
                horizon === "24h"
                  ? "bg-primary-container text-on-primary"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {t("tab24h")}
            </button>
            <button
              type="button"
              onClick={() => setHorizon("7d")}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all min-h-[40px] cursor-pointer ${
                horizon === "7d"
                  ? "bg-primary-container text-on-primary"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              {t("tab7d")}
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-5 text-xs font-semibold">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-primary" />
            <span className="text-on-surface">{t("pvGenKw")}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-secondary" />
            <span className="text-on-surface">{t("villageDemandKw")}</span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-on-surface-variant">
            <span className="inline-flex items-center gap-1">
              <Sun className="w-4 h-4 text-status-warning" /> {t("sunny")}
            </span>
            <span className="inline-flex items-center gap-1">
              <CloudSun className="w-4 h-4 text-on-surface-variant" /> {t("partlyCloudy")}
            </span>
            <span className="inline-flex items-center gap-1">
              <CloudRain className="w-4 h-4 text-secondary" /> {t("monsoonRain")}
            </span>
          </div>
        </div>

        {/* 24-Hour Chart View */}
        {horizon === "24h" ? (
          <div className="space-y-3">
            <div className="grid grid-cols-6 gap-2 text-center pb-1">
              {FORECAST_24H.map((slot) => (
                <div key={slot.time} className="flex flex-col items-center gap-1">
                  <WeatherIcon type={slot.weather} />
                  <span className="text-xs font-semibold text-on-surface-variant tabular-nums">
                    {slot.time}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-6 gap-2 sm:gap-3 items-end h-44 pt-4 px-2 bg-surface-container-low/60 rounded-xl border border-outline-variant/30 pb-3">
              {FORECAST_24H.map((slot) => (
                <div
                  key={slot.time}
                  className="flex flex-col items-center gap-1.5 h-full justify-end"
                >
                  <div className="flex items-end gap-1.5 w-full justify-center h-32">
                    <div
                      className={`w-3.5 sm:w-5 rounded-t-md transition-all duration-300 ${
                        slot.pvPct <= 5 ? "bg-primary/30" : "bg-primary"
                      }`}
                      style={{ height: `${slot.pvPct}%` }}
                      title={`PV: ${slot.pvKw} kW`}
                    />
                    <div
                      className="w-3.5 sm:w-5 bg-secondary rounded-t-md transition-all duration-300"
                      style={{ height: `${slot.loadPct}%` }}
                      title={`Load: ${slot.loadKw} kW`}
                    />
                  </div>
                  <span className="text-[11px] sm:text-xs font-semibold text-on-surface-variant tabular-nums font-mono">
                    {slot.pvKw} / {slot.loadKw}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* 7-Day Chart View */
          <div className="space-y-3">
            <div className="grid grid-cols-7 gap-2 text-center pb-1">
              {FORECAST_7D.map((slot) => (
                <div key={slot.dayEn} className="flex flex-col items-center gap-1">
                  <WeatherIcon type={slot.weather} />
                  <span className="text-xs font-semibold text-on-surface-variant">
                    {lang === "bm" ? slot.dayBm : slot.dayEn}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4 px-2 bg-surface-container-low/60 rounded-xl border border-outline-variant/30 pb-3">
              {FORECAST_7D.map((slot) => (
                <div
                  key={slot.dayEn}
                  className="flex flex-col items-center gap-1.5 h-full justify-end"
                >
                  <div className="flex items-end gap-1 w-full justify-center h-32">
                    <div
                      className="w-3 sm:w-4 bg-primary rounded-t-md transition-all duration-300"
                      style={{ height: `${slot.pvPct}%` }}
                    />
                    <div
                      className="w-3 sm:w-4 bg-secondary rounded-t-md transition-all duration-300"
                      style={{ height: `${slot.loadPct}%` }}
                    />
                  </div>
                  <span className="text-[11px] sm:text-xs font-semibold text-on-surface-variant tabular-nums font-mono">
                    {slot.kwh} kWh
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Hourly Breakdown List */}
      <section className="glass-card rounded-xl p-5 md:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg md:text-xl font-semibold text-on-surface">
            {t("hourlyBreakdown")}
          </h2>
          <span className="text-xs font-semibold text-on-surface-variant">
            {t("hourlySub")}
          </span>
        </div>

        <div className="divide-y divide-outline-variant/30">
          {HOURLY_BREAKDOWN.map((row) => (
            <div
              key={row.time}
              className="min-h-[56px] py-3 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <WeatherIcon type={row.weather} />
                <div>
                  <p className="text-base font-semibold text-on-surface tabular-nums font-mono">
                    {row.time}
                  </p>
                  <p className="text-sm text-on-surface-variant">
                    {lang === "bm" ? row.labelBm : row.labelEn}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 sm:gap-8 text-right tabular-nums">
                <div>
                  <p className="text-xs font-semibold text-on-surface-variant">PV</p>
                  <p
                    className={`text-sm sm:text-base font-semibold font-mono ${
                      row.pv === "0.0 kW" ? "text-on-surface-variant" : "text-primary"
                    }`}
                  >
                    {row.pv}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-on-surface-variant">
                    {t("loadLabel")}
                  </p>
                  <p className="text-sm sm:text-base font-semibold text-secondary font-mono">
                    {row.load}
                  </p>
                </div>
                <div className="min-w-[52px]">
                  <p className="text-xs font-semibold text-on-surface-variant">SoC</p>
                  <p
                    className={`text-sm sm:text-base font-semibold font-mono ${
                      row.socTone === "healthy"
                        ? "text-status-healthy"
                        : row.socTone === "warning"
                        ? "text-status-warning"
                        : "text-on-surface"
                    }`}
                  >
                    {row.soc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
