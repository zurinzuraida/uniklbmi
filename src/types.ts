export type NavTab = "home" | "forecast" | "loads" | "alerts" | "assistant";
export type Language = "en" | "bm";
export type SiteId = "sapulut" | "kampung-baru";

export type LoadTier = "critical" | "essential" | "flexible" | "deferrable";

export interface MicrogridLoad {
  id: string;
  nameEn: string;
  nameBm: string;
  tier: LoadTier;
  kw: number;
  active: boolean;
  locked: boolean;
  scheduleLabelEn?: string;
  scheduleLabelBm?: string;
  icon: "medical" | "light" | "school" | "water" | "ice" | "mill";
}

export interface AuditLogEntry {
  id: string;
  loadName: string;
  stateText: string;
  operator: string;
  timestamp: string;
}

export interface MicrogridAlert {
  id: string;
  severity: "warning" | "info" | "critical";
  badgeEn: string;
  badgeBm: string;
  titleEn: string;
  titleBm: string;
  descriptionEn: string;
  descriptionBm: string;
  metric?: string;
  timestamp: string;
  acknowledged: boolean;
  workOrderCreated?: boolean;
}

export interface ChecklistItem {
  id: string;
  labelEn: string;
  labelBm: string;
  done: boolean;
}

export interface WorkOrder {
  id: string;
  categoryEn: string;
  categoryBm: string;
  titleEn: string;
  titleBm: string;
  assigneeEn: string;
  assigneeBm: string;
  items: ChecklistItem[];
  photoName?: string;
  photoPreviewUrl?: string;
}

export interface SiteProfile {
  id: SiteId;
  name: string;
  microgridLabel: string;
  code: string;
  capacityKwp: number;
  homesCount: number;
  pvPowerKw: number;
  batterySoc: number;
  batteryVoltage: number;
  batteryTempC: number;
  generatorOn: boolean;
  monsoonConfidence: number;
  standardConfidence: number;
  overnightMinSocMonsoon: number;
  overnightMinSocStandard: number;
  remainingSolarKwh: number;
  overnightLoadKwh: number;
}

export interface GeneratedReport {
  title: string;
  period: string;
  summary: string;
  highlights: string[];
  recommendations: string[];
  dieselSavedLiters: number;
  renewableFractionPct: number;
}
