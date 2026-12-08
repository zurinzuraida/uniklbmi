import React, { useRef, useState } from "react";
import {
  AlertTriangle,
  BatteryCharging,
  BellRing,
  Calendar,
  Camera,
  CheckCheck,
  CheckCircle2,
  ClipboardPlus,
  CloudCheck,
  Wrench,
} from "lucide-react";
import { useMicrogrid } from "../context/MicrogridContext";
import { useT } from "../i18n";

type AlertsTab = "alerts" | "workorders";

export const AlertsView: React.FC = () => {
  const {
    lang,
    site,
    alerts,
    acknowledgeAlert,
    createWorkOrderFromAlert,
    workOrders,
    toggleChecklistItem,
    attachWorkOrderPhoto,
  } = useMicrogrid();
  const t = useT(lang);

  const [mobileTab, setMobileTab] = useState<AlertsTab>("alerts");
  const fileInputsRef = useRef<Record<string, HTMLInputElement | null>>({});

  const openAlertsCount = alerts.filter((a) => !a.acknowledged).length;

  const handlePhotoUpload = (woId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        attachWorkOrderPhoto(woId, file.name, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-primary mb-1 tabular-nums">
            {site.name} • {site.capacityKwp} kWp
          </p>
          <h1 className="font-display text-2xl md:text-[32px] md:leading-[40px] font-semibold text-on-surface">
            {t("alertsTitle")}
          </h1>
        </div>

        {/* Segmented Tab Switcher */}
        <div
          className="inline-flex p-1 rounded-xl bg-surface-container/80 backdrop-blur-md border border-outline-variant/40 w-full sm:w-auto"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === "alerts"}
            onClick={() => setMobileTab("alerts")}
            className={`flex-1 sm:flex-none min-h-[48px] px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer ${
              mobileTab === "alerts"
                ? "bg-primary-container text-on-primary-container shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <BellRing className="w-4 h-4" />
            <span>
              {t("activeAlertsTab")} ({openAlertsCount})
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === "workorders"}
            onClick={() => setMobileTab("workorders")}
            className={`flex-1 sm:flex-none min-h-[48px] px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer ${
              mobileTab === "workorders"
                ? "bg-primary-container text-on-primary-container shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <Wrench className="w-4 h-4" />
            <span>{t("workOrdersTab")}</span>
          </button>
        </div>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Active Alerts (7 cols) */}
        <section
          className={`lg:col-span-7 space-y-4 ${
            mobileTab === "alerts" ? "block" : "hidden lg:block"
          }`}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-on-surface">
              {t("activeAlertsTab")} ({alerts.length})
            </h2>
            <span className="text-xs font-semibold text-on-surface-variant">
              {t("updated2m")}
            </span>
          </div>

          {alerts.map((alert) => {
            if (alert.severity === "info") {
              return (
                <article
                  key={alert.id}
                  className="rounded-2xl bg-surface-container/65 backdrop-blur-xl border border-status-healthy/35 shadow-md p-5 flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-status-healthy/15 border border-status-healthy/40 flex items-center justify-center text-status-healthy shrink-0">
                      <BatteryCharging className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-status-healthy/15 border border-status-healthy/40 text-status-healthy text-xs font-semibold">
                          {lang === "bm" ? alert.badgeBm : alert.badgeEn}
                        </span>
                        <span className="text-xs font-semibold text-on-surface-variant tabular-nums font-mono">
                          {alert.timestamp}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-on-surface">
                        {lang === "bm" ? alert.titleBm : alert.titleEn}
                      </h3>
                      <p className="text-sm text-on-surface-variant">
                        {lang === "bm" ? alert.descriptionBm : alert.descriptionEn}
                      </p>
                    </div>
                  </div>
                  {alert.metric && (
                    <span className="text-lg font-bold text-status-healthy tabular-nums font-mono shrink-0">
                      {alert.metric}
                    </span>
                  )}
                </article>
              );
            }

            const isCritical = alert.severity === "critical";
            return (
              <article
                key={alert.id}
                className={`rounded-2xl bg-surface-container/70 backdrop-blur-xl border shadow-lg p-5 space-y-4 transition-all duration-200 ${
                  alert.acknowledged
                    ? "border-outline-variant/50 opacity-85"
                    : isCritical
                    ? "border-status-critical/50"
                    : "border-status-warning/40"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold ${
                        isCritical
                          ? "bg-status-critical/15 border-status-critical/40 text-status-critical"
                          : "bg-status-warning/15 border-status-warning/40 text-status-warning"
                      }`}
                    >
                      <AlertTriangle className="w-4 h-4" />
                      <span>{lang === "bm" ? alert.badgeBm : alert.badgeEn}</span>
                    </div>
                    <span className="text-xs font-semibold text-on-surface-variant tabular-nums font-mono">
                      {alert.timestamp}
                    </span>
                  </div>
                  {alert.metric && (
                    <span
                      className={`text-lg font-bold tabular-nums font-mono ${
                        isCritical ? "text-status-critical" : "text-status-warning"
                      }`}
                    >
                      {alert.metric}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-on-surface">
                    {lang === "bm" ? alert.titleBm : alert.titleEn}
                  </h3>
                  <p className="text-sm text-on-surface-variant">
                    {lang === "bm" ? alert.descriptionBm : alert.descriptionEn}
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => acknowledgeAlert(alert.id)}
                    className={`flex-1 min-h-[56px] px-4 rounded-xl bg-surface-container-high/80 border text-sm font-semibold hover:bg-surface-container-highest active:scale-95 transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer ${
                      alert.acknowledged
                        ? "border-status-healthy/50 text-status-healthy"
                        : "border-outline-variant/60 text-on-surface"
                    }`}
                  >
                    {alert.acknowledged ? (
                      <>
                        <CheckCheck className="w-5 h-5" />
                        <span>{t("acknowledged")}</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-5 h-5" />
                        <span>{t("acknowledge")}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={alert.workOrderCreated}
                    onClick={() => {
                      createWorkOrderFromAlert(alert.id);
                      setMobileTab("workorders");
                    }}
                    className={`flex-1 min-h-[56px] px-4 rounded-xl text-sm font-semibold transition-all duration-150 flex items-center justify-center gap-2 shadow-md ${
                      alert.workOrderCreated
                        ? "bg-surface-container-highest text-status-healthy border border-status-healthy/40 cursor-default"
                        : "bg-primary-container text-on-primary hover:opacity-95 active:scale-95 cursor-pointer"
                    }`}
                  >
                    <ClipboardPlus className="w-5 h-5" />
                    <span>
                      {alert.workOrderCreated
                        ? t("workOrderCreated")
                        : t("createWorkOrder")}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>

        {/* Right Column: Work Orders & Checklists (5 cols) */}
        <section
          className={`lg:col-span-5 space-y-4 ${
            mobileTab === "workorders" ? "block" : "hidden lg:block"
          }`}
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-on-surface">
              {t("workOrdersTab")}
            </h2>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
              <CloudCheck className="w-4 h-4" />
              <span>{t("savedLocally")}</span>
            </span>
          </div>

          <div className="space-y-4">
            {workOrders.map((wo) => {
              const completedCount = wo.items.filter((i) => i.done).length;
              return (
                <article
                  key={wo.id}
                  className="rounded-2xl bg-surface-container/75 backdrop-blur-xl border border-outline-variant/50 shadow-lg p-5 space-y-5"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-container/20 border border-secondary/40 text-secondary text-xs font-semibold">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{lang === "bm" ? wo.categoryBm : wo.categoryEn}</span>
                      </span>
                      <span className="text-xs font-semibold text-on-surface-variant tabular-nums font-mono">
                        {completedCount}/{wo.items.length} {t("doneCount")}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-semibold text-on-surface">
                      {lang === "bm" ? wo.titleBm : wo.titleEn}
                    </h3>
                    <p className="text-sm text-on-surface-variant">
                      <span className="font-mono">{wo.id}</span> •{" "}
                      {lang === "bm" ? wo.assigneeBm : wo.assigneeEn}
                    </p>
                  </div>

                  {/* Checklist Items */}
                  <div className="divide-y divide-outline-variant/30">
                    {wo.items.map((item) => (
                      <label
                        key={item.id}
                        className="flex items-center gap-3 min-h-[56px] py-2 cursor-pointer group"
                      >
                        <input
                          type="checkbox"
                          checked={item.done}
                          onChange={() => toggleChecklistItem(wo.id, item.id)}
                          className="w-6 h-6 rounded border-outline bg-surface-container-lowest text-primary-container focus:ring-2 focus:ring-primary-container focus:ring-offset-0 cursor-pointer accent-emerald-500"
                        />
                        <span
                          className={`text-base transition-colors ${
                            item.done
                              ? "line-through text-on-surface-variant"
                              : "text-on-surface group-hover:text-primary"
                          }`}
                        >
                          {lang === "bm" ? item.labelBm : item.labelEn}
                        </span>
                      </label>
                    ))}
                  </div>

                  {/* Photo Preview if Uploaded */}
                  {wo.photoPreviewUrl && (
                    <div className="rounded-xl overflow-hidden border border-primary/40 bg-surface-container-low">
                      <img
                        src={wo.photoPreviewUrl}
                        alt={wo.photoName || "Site photo"}
                        className="w-full h-36 object-cover"
                      />
                      <div className="px-3 py-2 text-xs text-primary font-semibold truncate">
                        {wo.photoName}
                      </div>
                    </div>
                  )}

                  {/* Upload Site Photo Button */}
                  <div className="pt-1">
                    <input
                      ref={(el) => {
                        fileInputsRef.current[wo.id] = el;
                      }}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handlePhotoUpload(wo.id, e)}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputsRef.current[wo.id]?.click()}
                      className={`w-full min-h-[56px] px-4 rounded-xl bg-surface-container-high/70 border text-sm font-semibold hover:bg-surface-container-high active:scale-95 transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer ${
                        wo.photoPreviewUrl
                          ? "border-primary/50 text-primary"
                          : "border-outline-variant/60 text-on-surface"
                      }`}
                    >
                      <Camera className="w-5 h-5" />
                      <span>
                        {wo.photoPreviewUrl ? t("photoQueued") : t("uploadSitePhoto")}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
