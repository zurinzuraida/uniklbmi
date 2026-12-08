import React, { useState } from "react";
import {
  BellRing,
  Bot,
  ChevronDown,
  CloudRainWind,
  FlaskConical,
  Home,
  Languages,
  Lightbulb,
  MapPin,
  Sun,
  Zap,
  CloudCheck,
} from "lucide-react";
import { useMicrogrid } from "../context/MicrogridContext";
import { useT } from "../i18n";
import { NavTab } from "../types";

export const Navbar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    lang,
    toggleLang,
    site,
    allSites,
    setSiteId,
    alerts,
  } = useMicrogrid();
  const t = useT(lang);
  const [siteMenuOpen, setSiteMenuOpen] = useState(false);

  const openAlertCount = alerts.filter((a) => !a.acknowledged).length;

  const navItems: Array<{
    id: NavTab;
    label: string;
    shortLabel: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }> = [
    { id: "home", label: t("navHome"), shortLabel: t("navHome"), icon: Home },
    { id: "forecast", label: t("navForecast"), shortLabel: t("navForecast"), icon: CloudRainWind },
    { id: "loads", label: t("navLoads"), shortLabel: t("navLoads"), icon: Zap },
    {
      id: "alerts",
      label: t("navAlerts"),
      shortLabel: t("navAlerts"),
      icon: BellRing,
      badge: openAlertCount > 0 ? openAlertCount : undefined,
    },
    {
      id: "assistant",
      label: t("navAssistant"),
      shortLabel: lang === "bm" ? "Pembantu" : "Assistant",
      icon: Bot,
    },
  ];

  const renderTrailingStatus = () => {
    if (activeTab === "loads") {
      return (
        <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary-container/15 border border-secondary/30 text-secondary text-xs font-semibold whitespace-nowrap shrink-0">
          <Lightbulb className="w-3.5 h-3.5" />
          <span>{t("suggestOnly")}</span>
        </div>
      );
    }
    if (activeTab === "alerts") {
      return (
        <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-status-healthy/15 border border-status-healthy/40 text-status-healthy text-xs font-semibold whitespace-nowrap shrink-0">
          <CloudCheck className="w-3.5 h-3.5" />
          <span>{t("offlineReady")}</span>
        </div>
      );
    }
    return (
      <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-status-healthy/15 border border-status-healthy/40 text-status-healthy text-xs font-semibold whitespace-nowrap shrink-0">
        <span className="w-2 h-2 rounded-full bg-status-healthy animate-pulse" />
        <span>{t("onlineSynced")}</span>
      </div>
    );
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-surface-container/85 backdrop-blur-md shadow-sm border-b border-outline-variant/30">
        <div className="flex justify-between items-center w-full px-4 py-3 max-w-7xl mx-auto gap-3">
          {/* Brand & Site Identity */}
          <div className="flex items-center gap-3 min-w-0 relative">
            <button
              type="button"
              onClick={() => setActiveTab("home")}
              className="w-10 h-10 rounded-xl bg-primary-container/20 border border-primary/30 flex items-center justify-center text-primary shrink-0 hover:bg-primary-container/30 transition-colors cursor-pointer"
              aria-label="SolarDesa Home"
            >
              <Sun className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-on-surface whitespace-nowrap">
                  {t("brand")}
                </span>
                {activeTab === "home" && (
                  <span className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-status-warning/15 border border-status-warning/40 text-status-warning text-xs font-semibold whitespace-nowrap">
                    <FlaskConical className="w-3 h-3" />
                    {t("simMode")}
                  </span>
                )}
              </div>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setSiteMenuOpen((o) => !o)}
                  className="flex items-center gap-1 text-xs sm:text-sm text-on-surface-variant hover:text-on-surface transition-colors truncate cursor-pointer"
                  aria-expanded={siteMenuOpen}
                  aria-label="Select microgrid site"
                >
                  <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                  <span className="truncate">{site.name}</span>
                  <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                </button>
                {siteMenuOpen && (
                  <div className="absolute left-0 top-7 w-64 rounded-xl bg-surface-container-high border border-outline-variant/60 shadow-xl p-1.5 z-50">
                    {allSites.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setSiteId(s.id);
                          setSiteMenuOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors flex items-center justify-between cursor-pointer ${
                          s.id === site.id
                            ? "bg-primary-container/20 text-primary font-semibold"
                            : "text-on-surface hover:bg-surface-bright"
                        }`}
                      >
                        <span className="truncate">{s.name}</span>
                        <span className="text-xs text-on-surface-variant font-mono ml-2">
                          {s.capacityKwp} kWp
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Desktop Navigation Cluster */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? "bg-primary-container/20 text-primary"
                      : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-status-warning/20 text-status-warning text-[11px] font-bold tabular-nums">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Status & EN/BM Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            {renderTrailingStatus()}
            <button
              type="button"
              onClick={toggleLang}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-surface-container-high/80 border border-outline-variant/60 text-on-surface hover:bg-surface-bright active:scale-95 transition-all duration-150 text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Toggle language between English and Bahasa Melayu"
            >
              <Languages className="w-4 h-4 text-primary" />
              <span>{lang === "en" ? "EN / BM" : "BM / EN"}</span>
            </button>
          </div>
        </div>

        {/* Mobile Online Sub-strip */}
        <div className="sm:hidden px-4 pb-2.5 flex items-center justify-between max-w-7xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-status-healthy/15 border border-status-healthy/40 text-status-healthy text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-status-healthy animate-pulse" />
            <span>{t("onlineSynced")}</span>
          </div>
          <span className="text-xs font-semibold text-on-surface-variant">
            {site.microgridLabel}
          </span>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Bottom Navigation"
        className="md:hidden fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-1.5 py-1.5 bg-surface-container/90 backdrop-blur-xl shadow-lg border-t border-outline-variant/30"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center rounded-xl px-2 py-1.5 active:scale-95 transition-all duration-150 min-w-[54px] min-h-[48px] cursor-pointer ${
                isActive
                  ? "bg-primary-container/20 text-primary"
                  : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-semibold mt-0.5 truncate max-w-[68px]">
                {item.shortLabel}
              </span>
              {item.badge !== undefined && (
                <span className="absolute top-1 right-2 w-4 h-4 rounded-full bg-status-warning text-on-primary text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </>
  );
};
