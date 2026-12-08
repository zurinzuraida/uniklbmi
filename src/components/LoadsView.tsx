import React, { useState } from "react";
import {
  BatteryCharging,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  Droplets,
  GraduationCap,
  History,
  Lightbulb,
  Lock,
  PauseCircle,
  Power,
  ShieldCheck,
  Snowflake,
  Stethoscope,
  Sun,
  Tractor,
  TrendingUp,
  Zap,
} from "lucide-react";
import { useMicrogrid } from "../context/MicrogridContext";
import { useT } from "../i18n";
import { LoadTier, MicrogridLoad } from "../types";

function LoadIcon({ icon }: { icon: MicrogridLoad["icon"] }) {
  switch (icon) {
    case "medical":
      return <Stethoscope className="w-5 h-5" />;
    case "light":
      return <Lightbulb className="w-5 h-5" />;
    case "school":
      return <GraduationCap className="w-5 h-5" />;
    case "water":
      return <Droplets className="w-5 h-5" />;
    case "ice":
      return <Snowflake className="w-5 h-5" />;
    case "mill":
      return <Tractor className="w-5 h-5" />;
  }
}

export const LoadsView: React.FC = () => {
  const {
    lang,
    site,
    loads,
    totalLoadKw,
    toggleLoad,
    applySolarSurplusSchedule,
    auditLog,
  } = useMicrogrid();
  const t = useT(lang);
  const [scheduleAppliedFlash, setScheduleAppliedFlash] = useState(false);

  const handleApplySchedule = () => {
    applySolarSurplusSchedule();
    setScheduleAppliedFlash(true);
    setTimeout(() => setScheduleAppliedFlash(false), 2500);
  };

  const tiers: Array<{
    key: LoadTier;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    accentClass: string;
  }> = [
    {
      key: "critical",
      title: t("tierCritical"),
      subtitle: t("tierCriticalSub"),
      icon: <ShieldCheck className="w-5 h-5 text-status-healthy" />,
      accentClass: "bg-status-healthy/15 border-status-healthy/30 text-status-healthy",
    },
    {
      key: "essential",
      title: t("tierEssential"),
      subtitle: t("tierEssentialSub"),
      icon: <GraduationCap className="w-5 h-5 text-secondary" />,
      accentClass: "bg-secondary-container/15 border-secondary/30 text-secondary",
    },
    {
      key: "flexible",
      title: t("tierFlexible"),
      subtitle: t("tierFlexibleSub"),
      icon: <Clock className="w-5 h-5 text-primary" />,
      accentClass: "bg-primary-container/15 border-primary/30 text-primary",
    },
    {
      key: "deferrable",
      title: t("tierDeferrable"),
      subtitle: t("tierDeferrableSub"),
      icon: <PauseCircle className="w-5 h-5 text-status-warning" />,
      accentClass: "bg-status-warning/15 border-status-warning/30 text-status-warning",
    },
  ];

  const isGridStable = totalLoadKw <= 9.0;

  return (
    <div className="space-y-5">
      {/* Page Header & Active Load Pill */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl md:text-[32px] md:leading-[40px] font-semibold text-on-surface">
            {t("loadsTitle")}
          </h1>
          <p className="text-sm text-on-surface-variant mt-0.5">{t("loadsSubtitle")}</p>
        </div>

        <div className="flex items-center gap-3 bg-surface-container/65 backdrop-blur-md border border-outline-variant/40 rounded-xl px-4 py-2.5 self-start sm:self-auto">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            <span className="text-sm text-on-surface-variant">{t("activeLoad")}</span>
            <span className="text-lg font-bold text-on-surface tabular-nums font-mono">
              {totalLoadKw.toFixed(1)} kW
            </span>
          </div>
          <span className="text-outline-variant">|</span>
          <div className="flex items-center gap-1.5">
            <span
              className={`w-2 h-2 rounded-full ${
                isGridStable ? "bg-status-healthy" : "bg-status-warning"
              }`}
            />
            <span
              className={`text-xs font-semibold ${
                isGridStable ? "text-status-healthy" : "text-status-warning"
              }`}
            >
              {isGridStable ? t("gridStable") : t("gridHigh")}
            </span>
          </div>
        </div>
      </div>

      {/* Top Bento Row: Solar Surplus Banner + Generator Advice */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Solar Surplus Recommendation Banner */}
        <section className="lg:col-span-8 bg-surface-container/65 backdrop-blur-md border border-primary/35 rounded-xl p-5 shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-primary-container/20 border border-primary/30 flex items-center justify-center text-primary shrink-0">
              <Sun className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-status-healthy/15 border border-status-healthy/40 text-status-healthy text-xs font-semibold">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>{t("solarSurplusWindow")}</span>
              </div>
              <p className="text-base font-semibold text-on-surface">
                {t("solarSurplusText")}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleApplySchedule}
            className="w-full sm:w-auto min-h-[56px] px-5 py-3 rounded-xl bg-primary-container text-on-primary text-sm font-semibold flex items-center justify-center gap-2 hover:bg-primary active:scale-95 transition-all duration-150 shrink-0 shadow-md cursor-pointer"
          >
            {scheduleAppliedFlash ? (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>{t("scheduleApplied")}</span>
              </>
            ) : (
              <>
                <CalendarCheck2 className="w-5 h-5" />
                <span>{t("applySchedule")}</span>
              </>
            )}
          </button>
        </section>

        {/* Generator Start/Stop Advice Card */}
        <section className="lg:col-span-4 bg-surface-container/65 backdrop-blur-md border border-outline-variant/50 rounded-xl p-5 shadow-lg flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-surface-container-high border border-outline-variant/50 flex items-center justify-center text-on-surface-variant">
                <Power className="w-5 h-5" />
              </div>
              <span className="text-sm font-semibold text-on-surface-variant">
                {t("generatorAdvice")}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-healthy/15 border border-status-healthy/40 text-status-healthy text-xs font-semibold tabular-nums">
              <BatteryCharging className="w-4 h-4" />
              <span>{site.batterySoc}% SOC</span>
            </span>
          </div>
          <p className="text-base font-semibold text-on-surface">
            {totalLoadKw > 8.5
              ? t("genAdviceWatch", { kw: totalLoadKw.toFixed(1) })
              : t("genAdviceKeepOff", { soc: site.batterySoc })}
          </p>
        </section>
      </div>

      {/* Main Bento Grid: Priority-Tiered Load List (8 cols) + Audit Log (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <section className="lg:col-span-8 space-y-4">
          {tiers.map((tier) => {
            const tierLoads = loads.filter((l) => l.tier === tier.key);
            return (
              <div
                key={tier.key}
                className="bg-surface-container/65 backdrop-blur-md border border-outline-variant/50 rounded-xl overflow-hidden shadow-lg"
              >
                <div className="px-5 py-3.5 bg-surface-container-high/50 border-b border-outline-variant/40 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {tier.icon}
                    <h2 className="font-display text-base font-semibold text-on-surface">
                      {tier.title}
                    </h2>
                  </div>
                  <span className="text-xs font-semibold text-on-surface-variant">
                    {tier.subtitle}
                  </span>
                </div>

                <div className="divide-y divide-outline-variant/30">
                  {tierLoads.map((load) => {
                    const displayName = lang === "bm" ? load.nameBm : load.nameEn;
                    const scheduleLabel =
                      lang === "bm" ? load.scheduleLabelBm : load.scheduleLabelEn;

                    return (
                      <div
                        key={load.id}
                        className="min-h-[64px] px-5 py-3.5 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                              load.active
                                ? tier.accentClass
                                : "bg-surface-container-high border-outline-variant/50 text-on-surface-variant"
                            }`}
                          >
                            <LoadIcon icon={load.icon} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-base font-semibold text-on-surface truncate">
                                {displayName}
                              </p>
                              {scheduleLabel && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary-container/15 border border-primary/30 text-primary text-xs font-semibold">
                                  {scheduleLabel}
                                </span>
                              )}
                              {load.id === "rice-mill" && (
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-xs font-semibold ${
                                    load.active
                                      ? "bg-status-healthy/15 border-status-healthy/40 text-status-healthy"
                                      : "bg-status-warning/15 border-status-warning/40 text-status-warning"
                                  }`}
                                >
                                  {load.active ? t("runningBadge") : t("paused")}
                                </span>
                              )}
                            </div>
                            <p className="text-sm text-on-surface-variant tabular-nums font-mono">
                              {load.kw.toFixed(1)} kW
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          {load.locked ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-status-healthy/15 border border-status-healthy/40 text-status-healthy text-xs font-semibold">
                              <Lock className="w-3.5 h-3.5" />
                              <span>{t("lockedOn")}</span>
                            </span>
                          ) : (
                            <>
                              {load.tier === "essential" && (
                                <span className="text-xs font-semibold text-on-surface-variant hidden sm:inline">
                                  {t("manualOverride")}
                                </span>
                              )}
                              <button
                                type="button"
                                role="switch"
                                aria-checked={load.active}
                                aria-label={`Toggle ${displayName}`}
                                onClick={() => toggleLoad(load.id)}
                                className="relative inline-flex items-center justify-center min-w-[48px] min-h-[48px] cursor-pointer focus-visible:outline-2 focus-visible:outline-primary rounded-xl"
                              >
                                <span
                                  className={`w-12 h-7 border rounded-full transition-colors flex items-center px-1 ${
                                    load.active
                                      ? "bg-primary-container border-primary/40"
                                      : "bg-surface-container-highest border-outline-variant"
                                  }`}
                                >
                                  <span
                                    className={`w-5 h-5 rounded-full transition-transform ${
                                      load.active
                                        ? "translate-x-5 bg-on-primary"
                                        : "translate-x-0 bg-on-surface"
                                    }`}
                                  />
                                </span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </section>

        {/* Recent Manual Overrides (Audit Log) */}
        <aside className="lg:col-span-4 bg-surface-container/65 backdrop-blur-md border border-outline-variant/50 rounded-xl p-5 shadow-lg space-y-4">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-on-surface-variant" />
            <h2 className="font-display text-base font-semibold text-on-surface">
              {t("auditLogTitle")}
            </h2>
          </div>

          <div className="divide-y divide-outline-variant/30 max-h-[440px] overflow-y-auto pr-1">
            {auditLog.map((entry) => (
              <div
                key={entry.id}
                className="py-3 flex items-start justify-between gap-3"
              >
                <div className="space-y-0.5 min-w-0">
                  <p className="text-sm text-on-surface font-medium">
                    {entry.loadName} — {entry.stateText}
                  </p>
                  <p className="text-xs font-semibold text-on-surface-variant">
                    {t("operatorLabel")} {entry.operator}
                  </p>
                </div>
                <span className="text-xs font-semibold text-on-surface-variant tabular-nums font-mono shrink-0">
                  {entry.timestamp}
                </span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
};
