import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Bot,
  Check,
  Copy,
  Download,
  FileText,
  Fuel,
  Loader2,
  Send,
  Sun,
} from "lucide-react";
import { useMicrogrid } from "../context/MicrogridContext";
import { useT } from "../i18n";
import { GeneratedReport } from "../types";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

type ReportType = "daily" | "weekly" | "monsoon" | "maintenance";

export const AssistantReportsView: React.FC = () => {
  const {
    lang,
    site,
    totalLoadKw,
    monsoonMode,
    reserveThreshold,
    loads,
    alerts,
    workOrders,
  } = useMicrogrid();
  const t = useT(lang);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text:
        lang === "bm"
          ? `Selamat datang ke Pembantu SolarDesa untuk ${site.name}. Saya boleh semak simpanan bateri malam ini, jelaskan amaran Tatasusunan B, atau bantu jadualkan beban berat.`
          : `Welcome to the SolarDesa Operator Assistant for ${site.name}. Ask me about tonight's battery reserve, Array B diagnostics, or safe scheduling for village machinery.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const [reportType, setReportType] = useState<ReportType>("daily");
  const [report, setReport] = useState<GeneratedReport | null>(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [reportError, setReportError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const contextPayload = useMemo(
    () => ({
      siteName: site.name,
      siteCode: site.code,
      capacityKwp: site.capacityKwp,
      pvPowerKw: site.pvPowerKw,
      villageLoadKw: totalLoadKw,
      batterySoc: site.batterySoc,
      batteryVoltage: site.batteryVoltage,
      batteryTempC: site.batteryTempC,
      generatorOn: site.generatorOn,
      monsoonMode,
      reserveThreshold,
      activeLoads: loads.map((l) => ({
        name: lang === "bm" ? l.nameBm : l.nameEn,
        kw: l.kw,
        tier: l.tier,
        active: l.active,
      })),
      activeAlerts: alerts.map((a) => ({
        title: lang === "bm" ? a.titleBm : a.titleEn,
        severity: a.severity,
        acknowledged: a.acknowledged,
      })),
      workOrders: workOrders.map((w) => ({
        id: w.id,
        title: lang === "bm" ? w.titleBm : w.titleEn,
        completedCount: w.items.filter((i) => i.done).length,
        totalCount: w.items.length,
      })),
    }),
    [site, totalLoadKw, monsoonMode, reserveThreshold, loads, alerts, workOrders, lang]
  );

  const quickPrompts =
    lang === "bm"
      ? [
          "Adakah bateri mencukupi sepanjang hujan malam ini?",
          "Mengapa Tatasusunan B rendah sebanyak 32%?",
          "Bolehkah kita jalankan Kilang Padi sekarang?",
        ]
      : [
          "Will our battery last through tonight's rain?",
          "Why is Array B underperforming by 32%?",
          "Can we run the Rice Mill and Ice Maker now?",
        ];

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || chatLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setChatError(null);
    setChatLoading(true);

    try {
      const res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: nextMessages.map((m) => ({ role: m.role, text: m.text })),
          context: contextPayload,
          lang,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to contact assistant.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: data.reply,
        },
      ]);
    } catch (err: unknown) {
      setChatError(err instanceof Error ? err.message : "Assistant request failed.");
    } finally {
      setChatLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    if (reportLoading) return;
    setReportLoading(true);
    setReportError(null);

    try {
      const res = await fetch("/api/assistant/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportType,
          context: contextPayload,
          lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate report.");
      }
      setReport(data.report as GeneratedReport);
    } catch (err: unknown) {
      setReportError(err instanceof Error ? err.message : "Report generation failed.");
    } finally {
      setReportLoading(false);
    }
  };

  const handleDownloadCsv = () => {
    if (!report) return;
    const rows = [
      ["Site", site.name],
      ["Report Title", report.title],
      ["Period", report.period],
      ["Diesel Saved (L)", String(report.dieselSavedLiters)],
      ["Solar Renewable Share (%)", String(report.renewableFractionPct)],
      ["Summary", report.summary],
      ...report.highlights.map((h, i) => [`Highlight ${i + 1}`, h]),
      ...report.recommendations.map((r, i) => [`Recommendation ${i + 1}`, r]),
    ];
    const csv = rows
      .map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `solardesa-${site.code.toLowerCase()}-${reportType}-report.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopySummary = async () => {
    if (!report) return;
    const text = `${report.title} (${report.period})\n${site.name}\n\n${report.summary}\n\nHighlights:\n- ${report.highlights.join(
      "\n- "
    )}\n\nRecommendations:\n- ${report.recommendations.join("\n- ")}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const reportTypes: Array<{ id: ReportType; labelEn: string; labelBm: string }> = [
    { id: "daily", labelEn: "Daily", labelBm: "Harian" },
    { id: "weekly", labelEn: "Weekly", labelBm: "Mingguan" },
    { id: "monsoon", labelEn: "Monsoon", labelBm: "Monsun" },
    { id: "maintenance", labelEn: "Maintenance", labelBm: "Selenggara" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-semibold text-primary uppercase tracking-wider">
          {t("assistantHeaderEyebrow")}
        </p>
        <h1 className="font-display text-2xl md:text-[32px] md:leading-[40px] font-semibold text-on-surface">
          {t("assistantTitle")}
        </h1>
        <p className="text-sm text-on-surface-variant mt-1">{t("assistantSubtitle")}</p>
      </div>

      {/* Bento Grid: AI Assistant (7 cols) + Report Generator (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Operator Assistant Chat */}
        <section className="lg:col-span-7 glass-card rounded-2xl p-5 flex flex-col gap-4 min-h-[540px]">
          <div className="flex items-center justify-between border-b border-outline-variant/40 pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-primary-container/20 border border-primary/30 flex items-center justify-center text-primary">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-on-surface">
                  {lang === "bm" ? "Pembantu Pengendali Tapak" : "Village Operator Assistant"}
                </h2>
                <p className="text-xs text-on-surface-variant">
                  {site.name} • {site.pvPowerKw} kW PV • {site.batterySoc}% SoC
                </p>
              </div>
            </div>
          </div>

          {/* Quick Prompt Buttons */}
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendMessage(qp)}
                disabled={chatLoading}
                className="px-3 py-1.5 rounded-lg bg-surface-container-high/80 border border-outline-variant/50 text-xs font-medium text-on-surface hover:border-primary/50 hover:text-primary transition-colors text-left cursor-pointer disabled:opacity-50"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Chat Thread */}
          <div className="flex-1 space-y-3 overflow-y-auto max-h-[340px] pr-1">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-primary-container text-on-primary font-medium"
                      : "bg-surface-container-low border border-outline-variant/50 text-on-surface"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {chatLoading && (
              <div className="flex justify-start">
                <div className="rounded-2xl px-4 py-3 bg-surface-container-low border border-outline-variant/50 text-on-surface-variant text-sm flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  <span>
                    {lang === "bm" ? "Menyemak telemetri..." : "Analyzing live telemetry..."}
                  </span>
                </div>
              </div>
            )}
          </div>

          {chatError && (
            <div className="rounded-xl bg-status-critical/15 border border-status-critical/40 px-4 py-3 text-xs text-error flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{chatError}</span>
            </div>
          )}

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 pt-2 border-t border-outline-variant/40"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t("askPlaceholder")}
              className="flex-1 min-h-[48px] rounded-xl bg-surface-container-low border border-outline-variant/60 px-4 text-sm text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={chatLoading || !input.trim()}
              className="min-h-[48px] px-5 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:brightness-110 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">{t("sendBtn")}</span>
            </button>
          </form>
        </section>

        {/* Operations & Maintenance Report Generator */}
        <section className="lg:col-span-5 glass-card rounded-2xl p-5 space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-secondary-container/20 border border-secondary/30 flex items-center justify-center text-secondary shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-on-surface">
                {t("reportsTitle")}
              </h2>
              <p className="text-xs sm:text-sm text-on-surface-variant mt-0.5">
                {t("reportsDesc")}
              </p>
            </div>
          </div>

          {/* Segmented Report Type */}
          <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-surface-container-low border border-outline-variant/40">
            {reportTypes.map((rt) => (
              <button
                key={rt.id}
                type="button"
                onClick={() => setReportType(rt.id)}
                className={`py-2 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer truncate ${
                  reportType === rt.id
                    ? "bg-primary-container text-on-primary"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {lang === "bm" ? rt.labelBm : rt.labelEn}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleGenerateReport}
            disabled={reportLoading}
            className="w-full min-h-[52px] px-4 rounded-xl bg-primary-container text-on-primary text-sm font-semibold hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-60 cursor-pointer"
          >
            {reportLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{t("generatingReport")}</span>
              </>
            ) : (
              <>
                <FileText className="w-4 h-4" />
                <span>{t("generateReport")}</span>
              </>
            )}
          </button>

          {reportError && (
            <div className="rounded-xl bg-status-critical/15 border border-status-critical/40 px-4 py-3 text-xs text-error flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{reportError}</span>
            </div>
          )}

          {report ? (
            <div className="space-y-4 pt-2 border-t border-outline-variant/40">
              <div>
                <p className="text-xs font-semibold text-primary">{report.period}</p>
                <h3 className="font-display text-lg font-bold text-on-surface mt-0.5">
                  {report.title}
                </h3>
                <p className="text-sm text-on-surface-variant mt-1.5 leading-relaxed">
                  {report.summary}
                </p>
              </div>

              {/* KPI Pair */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-surface-container-low p-3 border border-outline-variant/40">
                  <div className="flex items-center gap-1.5 text-xs text-on-surface-variant font-semibold">
                    <Fuel className="w-3.5 h-3.5 text-primary" />
                    <span>{t("dieselSaved")}</span>
                  </div>
                  <p className="text-xl font-bold text-primary font-mono tabular-nums mt-1">
                    {report.dieselSavedLiters} L
                  </p>
                </div>
                <div className="rounded-xl bg-surface-container-low p-3 border border-outline-variant/40">
                  <div className="flex items-center gap-1.5 text-xs text-on-surface-variant font-semibold">
                    <Sun className="w-3.5 h-3.5 text-secondary" />
                    <span>{t("renewableShare")}</span>
                  </div>
                  <p className="text-xl font-bold text-secondary font-mono tabular-nums mt-1">
                    {report.renewableFractionPct}%
                  </p>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-on-surface uppercase tracking-wider mb-1.5">
                  {t("highlights")}
                </h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-on-surface-variant list-disc pl-4">
                  {report.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-on-surface uppercase tracking-wider mb-1.5">
                  {t("recommendations")}
                </h4>
                <ul className="space-y-1.5 text-xs sm:text-sm text-on-surface-variant list-disc pl-4">
                  {report.recommendations.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="min-h-[44px] px-3 rounded-xl bg-surface-container-high border border-outline-variant/60 text-xs font-semibold text-on-surface hover:bg-surface-bright flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{t("downloadCsv")}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="min-h-[44px] px-3 rounded-xl bg-surface-container-high border border-outline-variant/60 text-xs font-semibold text-on-surface hover:bg-surface-bright flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-status-healthy" />
                      <span className="text-status-healthy">{t("copied")}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>{t("copySummary")}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-surface-container-low/70 border border-outline-variant/30 p-4 text-xs sm:text-sm text-on-surface-variant">
              {lang === "bm"
                ? "Pilih tempoh laporan di atas dan tekan 'Jana Laporan' untuk menghasilkan ringkasan operasi mikrogrid kampung yang sedia dimuat turun."
                : "Select a reporting period above and click 'Generate Report' to compile an audit-ready village microgrid summary grounded in live site telemetry."}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
