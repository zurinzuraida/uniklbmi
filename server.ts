import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

interface MicrogridContext {
  siteName: string;
  siteCode: string;
  capacityKwp: number;
  pvPowerKw: number;
  villageLoadKw: number;
  batterySoc: number;
  batteryVoltage: number;
  batteryTempC: number;
  generatorOn: boolean;
  monsoonMode: boolean;
  reserveThreshold: number;
  activeLoads: Array<{ name: string; kw: number; tier: string; active: boolean }>;
  activeAlerts: Array<{ title: string; severity: string; acknowledged: boolean }>;
  workOrders: Array<{ id: string; title: string; completedCount: number; totalCount: number }>;
}

function buildContextSummary(ctx: MicrogridContext): string {
  const activeList = ctx.activeLoads
    .map((l) => `${l.name} (${l.tier}, ${l.kw} kW): ${l.active ? "ON" : "OFF"}`)
    .join("; ");
  const alertList = ctx.activeAlerts
    .map((a) => `[${a.severity.toUpperCase()}] ${a.title} (${a.acknowledged ? "Acknowledged" : "Open"})`)
    .join("; ");
  const woList = ctx.workOrders
    .map((w) => `${w.id}: ${w.title} (${w.completedCount}/${w.totalCount} steps done)`)
    .join("; ");

  return `
Site: ${ctx.siteName} (${ctx.siteCode}, ${ctx.capacityKwp} kWp PV + LiFePO4 Battery + Backup Diesel Gen)
Live Telemetry:
- Solar PV Generation: ${ctx.pvPowerKw.toFixed(1)} kW
- Total Village Load: ${ctx.villageLoadKw.toFixed(1)} kW
- Net Battery Flow: ${(ctx.pvPowerKw - ctx.villageLoadKw).toFixed(1)} kW
- Battery SoC: ${ctx.batterySoc}% (${ctx.batteryVoltage.toFixed(1)}V, ${ctx.batteryTempC}°C)
- Diesel Generator: ${ctx.generatorOn ? "RUNNING" : "Standby (OFF)"}
- Monsoon-Season Mode: ${ctx.monsoonMode ? "ACTIVE" : "OFF"} (Reserve floor: ${ctx.reserveThreshold}% SoC)
Loads: ${activeList}
Alerts: ${alertList}
Work Orders: ${woList}
`.trim();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  app.post("/api/assistant/chat", async (req, res) => {
    try {
      const { message, history = [], context, lang = "en" } = req.body as {
        message: string;
        history?: Array<{ role: "user" | "assistant"; text: string }>;
        context: MicrogridContext;
        lang?: "en" | "bm";
      };

      if (!message || typeof message !== "string") {
        res.status(400).json({ error: "Message is required." });
        return;
      }

      const ai = getGeminiClient();
      const languageInstruction =
        lang === "bm"
          ? "Respond clearly in Bahasa Melayu (Malaysia) using simple, practical rural microgrid operator terminology."
          : "Respond clearly in English using practical, plain-language microgrid operator guidance.";

      const systemInstruction = `You are the SolarDesa Village Microgrid Operator Assistant for rural Sabah, Malaysia.
${languageInstruction}
Keep answers concise (3-5 short sentences or clean bullet points), grounded strictly in the live site telemetry below, and never fabricate sensor readings not provided.
Prioritize protecting Critical loads (Clinic Fridge, Village Lights) and minimizing diesel generator runtime.

CURRENT MICROGRID TELEMETRY:
${buildContextSummary(context)}`;

      const recentHistory = history
        .slice(-6)
        .map((h) => `${h.role === "user" ? "Operator" : "Assistant"}: ${h.text}`)
        .join("\n");

      const prompt = recentHistory
        ? `${recentHistory}\nOperator: ${message}`
        : message;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction,
        },
      });

      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({ error: "Assistant returned an empty response." });
        return;
      }

      res.json({ reply });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to query Gemini API.";
      const status = message.includes("GEMINI_API_KEY") ? 500 : 502;
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/assistant/report", async (req, res) => {
    try {
      const { reportType = "daily", context, lang = "en" } = req.body as {
        reportType?: "daily" | "weekly" | "monsoon" | "maintenance";
        context: MicrogridContext;
        lang?: "en" | "bm";
      };

      const ai = getGeminiClient();
      const languageInstruction =
        lang === "bm"
          ? "Write all report text fields in natural Bahasa Melayu."
          : "Write all report text fields in clear English.";

      const prompt = `Generate a structured "${reportType}" village microgrid operations report based strictly on this telemetry:\n${buildContextSummary(context)}`;

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction: `You are an energy operations analyst for SolarDesa rural microgrids in Sabah, Malaysia. ${languageInstruction}`,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: "Concise report title." },
              period: { type: Type.STRING, description: "Reporting timeframe label." },
              summary: { type: Type.STRING, description: "2-3 sentence executive summary." },
              highlights: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "3-4 key operational highlights grounded in the telemetry.",
              },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "2-3 actionable recommendations for the village operator.",
              },
              dieselSavedLiters: {
                type: Type.NUMBER,
                description: "Estimated liters of diesel saved for the reporting period.",
              },
              renewableFractionPct: {
                type: Type.NUMBER,
                description: "Percentage of village demand met by solar PV and battery.",
              },
            },
            required: [
              "title",
              "period",
              "summary",
              "highlights",
              "recommendations",
              "dieselSavedLiters",
              "renewableFractionPct",
            ],
          },
        },
      });

      const raw = response.text?.trim();
      if (!raw) {
        res.status(502).json({ error: "Report generator returned an empty response." });
        return;
      }

      const parsed = JSON.parse(raw);
      res.json({ report: parsed });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to generate report.";
      res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*path}", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build artifacts not found. Run npm run build first.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SolarDesa server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
