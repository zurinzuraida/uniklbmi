import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  AuditLogEntry,
  Language,
  MicrogridAlert,
  MicrogridLoad,
  NavTab,
  SiteId,
  SiteProfile,
  WorkOrder,
} from "../types";

const SITES: Record<SiteId, SiteProfile> = {
  sapulut: {
    id: "sapulut",
    name: "Kg. Sapulut, Sabah",
    microgridLabel: "Microgrid #SBH-04",
    code: "SBH-04",
    capacityKwp: 12.4,
    homesCount: 34,
    pvPowerKw: 12.4,
    batterySoc: 78,
    batteryVoltage: 51.4,
    batteryTempC: 31,
    generatorOn: false,
    monsoonConfidence: 92,
    standardConfidence: 96,
    overnightMinSocMonsoon: 38,
    overnightMinSocStandard: 34,
    remainingSolarKwh: 14.2,
    overnightLoadKwh: 28.5,
  },
  "kampung-baru": {
    id: "kampung-baru",
    name: "Kampung Baru Microgrid",
    microgridLabel: "Microgrid #SBH-07",
    code: "SBH-07",
    capacityKwp: 15.0,
    homesCount: 42,
    pvPowerKw: 14.1,
    batterySoc: 82,
    batteryVoltage: 52.1,
    batteryTempC: 30,
    generatorOn: false,
    monsoonConfidence: 94,
    standardConfidence: 97,
    overnightMinSocMonsoon: 41,
    overnightMinSocStandard: 36,
    remainingSolarKwh: 16.8,
    overnightLoadKwh: 31.2,
  },
};

const INITIAL_LOADS: MicrogridLoad[] = [
  {
    id: "clinic-fridge",
    nameEn: "Clinic Fridge",
    nameBm: "Peti Sejuk Klinik",
    tier: "critical",
    kw: 0.8,
    active: true,
    locked: true,
    icon: "medical",
  },
  {
    id: "village-lights",
    nameEn: "Village Lights",
    nameBm: "Lampu Kampung",
    tier: "critical",
    kw: 1.2,
    active: true,
    locked: true,
    icon: "light",
  },
  {
    id: "school-comms",
    nameEn: "School & Comms",
    nameBm: "Sekolah & Komunikasi",
    tier: "essential",
    kw: 1.0,
    active: true,
    locked: false,
    icon: "school",
  },
  {
    id: "water-pump",
    nameEn: "Water Pump",
    nameBm: "Pam Air",
    tier: "flexible",
    kw: 2.2,
    active: true,
    locked: false,
    scheduleLabelEn: "Scheduled 11:00–14:00",
    scheduleLabelBm: "Dijadualkan 11:00–14:00",
    icon: "water",
  },
  {
    id: "ice-maker",
    nameEn: "Ice Maker",
    nameBm: "Pembuat Ais",
    tier: "flexible",
    kw: 1.5,
    active: false,
    locked: false,
    icon: "ice",
  },
  {
    id: "rice-mill",
    nameEn: "Rice Mill",
    nameBm: "Kilang Padi",
    tier: "deferrable",
    kw: 3.0,
    active: false,
    locked: false,
    icon: "mill",
  },
];

const INITIAL_AUDIT_LOG: AuditLogEntry[] = [
  {
    id: "log-1",
    loadName: "Water Pump",
    stateText: "Scheduled ON",
    operator: "Encik Razak",
    timestamp: "10:45 AM",
  },
  {
    id: "log-2",
    loadName: "Rice Mill",
    stateText: "Paused",
    operator: "Encik Razak",
    timestamp: "09:15 AM",
  },
  {
    id: "log-3",
    loadName: "Ice Maker",
    stateText: "Switched OFF",
    operator: "Cik Aminah",
    timestamp: "Yesterday",
  },
];

const INITIAL_ALERTS: MicrogridAlert[] = [
  {
    id: "alert-array-b",
    severity: "warning",
    badgeEn: "Amber Alert",
    badgeBm: "Amaran Kuning",
    titleEn: "Panel String B Underperformance (-32% vs clear-sky expected — possible soiling)",
    titleBm: "Prestasi Rentetan Panel B Rendah (-32% berbanding jangkaan langit cerah — kemungkinan habuk)",
    descriptionEn:
      "String B output is 1.42 kW compared to 2.09 kW clear-sky baseline. Dust accumulation or shading detected on Array B.",
    descriptionBm:
      "Keluaran Rentetan B ialah 1.42 kW berbanding garis asas 2.09 kW. Pengumpulan habuk atau teduhan dikesan pada Tatasusunan B.",
    metric: "-32%",
    timestamp: "14:18 MYT",
    acknowledged: false,
    workOrderCreated: false,
  },
  {
    id: "alert-battery-temp",
    severity: "info",
    badgeEn: "Info",
    badgeBm: "Info",
    titleEn: "Battery Temp Normal (31°C)",
    titleBm: "Suhu Bateri Normal (31°C)",
    descriptionEn: "LiFePO4 bank operating within optimal 25°C–35°C thermal range.",
    descriptionBm: "Bank LiFePO4 beroperasi dalam julat terma optimum 25°C–35°C.",
    metric: "31°C",
    timestamp: "13:45 MYT",
    acknowledged: false,
  },
];

const INITIAL_WORK_ORDERS: WorkOrder[] = [
  {
    id: "WO-2025-041",
    categoryEn: "Preventive Maintenance",
    categoryBm: "Penyelenggaraan Pencegahan",
    titleEn: "Monthly Panel Cleaning & Terminal Check — Due Tomorrow",
    titleBm: "Pembersihan Panel Bulanan & Pemeriksaan Terminal — Esok",
    assigneeEn: "Assigned to Village Operator",
    assigneeBm: "Ditugaskan kepada Pengendali Kampung",
    items: [
      {
        id: "wo41-1",
        labelEn: "Inspect PV array",
        labelBm: "Periksa tatasusunan PV",
        done: false,
      },
      {
        id: "wo41-2",
        labelEn: "Clean dust/soiling",
        labelBm: "Bersihkan habuk/kotoran",
        done: false,
      },
      {
        id: "wo41-3",
        labelEn: "Check battery terminals",
        labelBm: "Periksa terminal bateri",
        done: false,
      },
    ],
  },
];

const STORAGE_KEY = "solardesa_state_v1";

interface StoredState {
  lang: Language;
  siteId: SiteId;
  monsoonMode: boolean;
  loads: MicrogridLoad[];
  auditLog: AuditLogEntry[];
  alerts: MicrogridAlert[];
  workOrders: WorkOrder[];
}

function loadStoredState(): Partial<StoredState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<StoredState>;
  } catch {
    return {};
  }
}

interface MicrogridContextValue {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  lang: Language;
  toggleLang: () => void;
  siteId: SiteId;
  setSiteId: (id: SiteId) => void;
  site: SiteProfile;
  allSites: SiteProfile[];
  monsoonMode: boolean;
  toggleMonsoonMode: () => void;
  reserveThreshold: number;
  loads: MicrogridLoad[];
  totalLoadKw: number;
  netBatteryKw: number;
  toggleLoad: (id: string) => void;
  applySolarSurplusSchedule: () => void;
  auditLog: AuditLogEntry[];
  alerts: MicrogridAlert[];
  acknowledgeAlert: (id: string) => void;
  createWorkOrderFromAlert: (alertId: string) => void;
  reportProblem: (title: string, description: string, severity: "warning" | "critical") => void;
  workOrders: WorkOrder[];
  toggleChecklistItem: (woId: string, itemId: string) => void;
  attachWorkOrderPhoto: (woId: string, fileName: string, dataUrl: string) => void;
  simulationMode: boolean;
  setSimulationMode: (v: boolean) => void;
}

const MicrogridContext = createContext<MicrogridContextValue | null>(null);

export const MicrogridProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadStoredState(), []);

  const [activeTab, setActiveTab] = useState<NavTab>("home");
  const [lang, setLang] = useState<Language>(initial.lang ?? "en");
  const [siteId, setSiteId] = useState<SiteId>(initial.siteId ?? "sapulut");
  const [monsoonMode, setMonsoonMode] = useState<boolean>(initial.monsoonMode ?? true);
  const [loads, setLoads] = useState<MicrogridLoad[]>(initial.loads ?? INITIAL_LOADS);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(initial.auditLog ?? INITIAL_AUDIT_LOG);
  const [alerts, setAlerts] = useState<MicrogridAlert[]>(initial.alerts ?? INITIAL_ALERTS);
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(
    initial.workOrders ?? INITIAL_WORK_ORDERS
  );
  const [simulationMode, setSimulationMode] = useState<boolean>(true);

  useEffect(() => {
    try {
      const state: StoredState = {
        lang,
        siteId,
        monsoonMode,
        loads,
        auditLog,
        alerts,
        workOrders,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [lang, siteId, monsoonMode, loads, auditLog, alerts, workOrders]);

  const site = SITES[siteId];
  const totalLoadKw = useMemo(
    () =>
      Number(
        loads
          .filter((l) => l.active)
          .reduce((acc, l) => acc + l.kw, 0)
          .toFixed(1)
      ),
    [loads]
  );

  const netBatteryKw = Number((site.pvPowerKw - totalLoadKw).toFixed(1));
  const reserveThreshold = monsoonMode ? 35 : 20;

  const toggleLang = () => setLang((prev) => (prev === "en" ? "bm" : "en"));
  const toggleMonsoonMode = () => setMonsoonMode((prev) => !prev);

  const addAuditEntry = (loadName: string, stateText: string) => {
    const now = new Date();
    const timestamp = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setAuditLog((prev) => [
      {
        id: `log-${Date.now()}`,
        loadName,
        stateText,
        operator: "Encik Razak",
        timestamp,
      },
      ...prev.slice(0, 14),
    ]);
  };

  const toggleLoad = (id: string) => {
    setLoads((prev) =>
      prev.map((load) => {
        if (load.id !== id || load.locked) return load;
        const nextActive = !load.active;
        addAuditEntry(
          lang === "bm" ? load.nameBm : load.nameEn,
          nextActive ? (lang === "bm" ? "HIDUP Manual" : "Manual ON") : (lang === "bm" ? "TUTUP Manual" : "Manual OFF")
        );
        return { ...load, active: nextActive };
      })
    );
  };

  const applySolarSurplusSchedule = () => {
    setLoads((prev) =>
      prev.map((load) => {
        if (load.id === "water-pump" || load.id === "rice-mill") {
          return { ...load, active: true };
        }
        return load;
      })
    );
    addAuditEntry(
      lang === "bm" ? "Jadual Lebihan Solar" : "Solar Surplus Schedule",
      lang === "bm" ? "Digunakan (11:00–14:30)" : "Applied (11:00–14:30)"
    );
  };

  const acknowledgeAlert = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a))
    );
  };

  const createWorkOrderFromAlert = (alertId: string) => {
    const alert = alerts.find((a) => a.id === alertId);
    if (!alert || alert.workOrderCreated) return;

    const woNumber = `WO-2025-0${42 + workOrders.length}`;
    const newWo: WorkOrder = {
      id: woNumber,
      categoryEn: "Corrective Maintenance",
      categoryBm: "Penyelenggaraan Pembetulan",
      titleEn: "Array B Soiling Inspection & String Wash",
      titleBm: "Pemeriksaan Habuk Tatasusunan B & Cucian Rentetan",
      assigneeEn: "Assigned to Village Operator",
      assigneeBm: "Ditugaskan kepada Pengendali Kampung",
      items: [
        {
          id: `${woNumber}-1`,
          labelEn: "Inspect Array B shading & wiring",
          labelBm: "Periksa teduhan & pendawaian Tatasusunan B",
          done: false,
        },
        {
          id: `${woNumber}-2`,
          labelEn: "Wash soiled PV modules safely",
          labelBm: "Cuci modul PV yang kotor dengan selamat",
          done: false,
        },
        {
          id: `${woNumber}-3`,
          labelEn: "Verify String B output recovery",
          labelBm: "Sahkan pemulihan keluaran Rentetan B",
          done: false,
        },
      ],
    };

    setWorkOrders((prev) => [newWo, ...prev]);
    setAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, workOrderCreated: true } : a))
    );
  };

  const reportProblem = (
    title: string,
    description: string,
    severity: "warning" | "critical"
  ) => {
    const now = new Date();
    const timeStr = `${now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })} MYT`;
    const newAlert: MicrogridAlert = {
      id: `alert-${Date.now()}`,
      severity,
      badgeEn: severity === "critical" ? "Operator Urgent" : "Operator Report",
      badgeBm: severity === "critical" ? "Segera Pengendali" : "Laporan Pengendali",
      titleEn: title,
      titleBm: title,
      descriptionEn: description,
      descriptionBm: description,
      timestamp: timeStr,
      acknowledged: false,
      workOrderCreated: false,
    };
    setAlerts((prev) => [newAlert, ...prev]);
  };

  const toggleChecklistItem = (woId: string, itemId: string) => {
    setWorkOrders((prev) =>
      prev.map((wo) =>
        wo.id !== woId
          ? wo
          : {
              ...wo,
              items: wo.items.map((item) =>
                item.id === itemId ? { ...item, done: !item.done } : item
              ),
            }
      )
    );
  };

  const attachWorkOrderPhoto = (woId: string, fileName: string, dataUrl: string) => {
    setWorkOrders((prev) =>
      prev.map((wo) =>
        wo.id === woId
          ? { ...wo, photoName: fileName, photoPreviewUrl: dataUrl }
          : wo
      )
    );
  };

  return (
    <MicrogridContext.Provider
      value={{
        activeTab,
        setActiveTab,
        lang,
        toggleLang,
        siteId,
        setSiteId,
        site,
        allSites: Object.values(SITES),
        monsoonMode,
        toggleMonsoonMode,
        reserveThreshold,
        loads,
        totalLoadKw,
        netBatteryKw,
        toggleLoad,
        applySolarSurplusSchedule,
        auditLog,
        alerts,
        acknowledgeAlert,
        createWorkOrderFromAlert,
        reportProblem,
        workOrders,
        toggleChecklistItem,
        attachWorkOrderPhoto,
        simulationMode,
        setSimulationMode,
      }}
    >
      {children}
    </MicrogridContext.Provider>
  );
};

export function useMicrogrid() {
  const ctx = useContext(MicrogridContext);
  if (!ctx) throw new Error("useMicrogrid must be used within MicrogridProvider");
  return ctx;
}
