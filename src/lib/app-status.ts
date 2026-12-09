export type AppStatusKey = "DRAFT" | "PUBLISHED" | "COMING_SOON" | "ARCHIVED";
export type PlatformKey = "ANDROID" | "WINDOWS" | "CROSS_PLATFORM";

export const APP_STATUS_META: Record<
  AppStatusKey,
  { label: string; badgeClass: string }
> = {
  PUBLISHED: {
    label: "Released",
    badgeClass: "bg-olive text-cream",
  },
  COMING_SOON: {
    label: "Coming Soon",
    badgeClass: "bg-sand/45 text-forest border border-burnt/25",
  },
  DRAFT: {
    label: "Draft",
    badgeClass: "bg-forest/10 text-forest/80 border border-forest/15",
  },
  ARCHIVED: {
    label: "Archived",
    badgeClass: "bg-forest/15 text-forest/70 border border-forest/20",
  },
};

export const PLATFORM_LABELS: Record<PlatformKey, string> = {
  ANDROID: "Android",
  WINDOWS: "Windows",
  CROSS_PLATFORM: "Cross-Platform",
};

export function getAppStatusLabel(status: string): string {
  return APP_STATUS_META[status as AppStatusKey]?.label ?? status.replace(/_/g, " ");
}

export function getAppStatusBadgeClass(status: string): string {
  return (
    APP_STATUS_META[status as AppStatusKey]?.badgeClass ??
    "bg-forest/10 text-forest"
  );
}

export function getPlatformLabel(platform: string): string {
  return PLATFORM_LABELS[platform as PlatformKey] ?? platform.replace(/_/g, " ");
}

export const QUARTER_OPTIONS: string[] = [
  "Q1 2026",
  "Q2 2026",
  "Q3 2026",
  "Q4 2026",
  "Q1 2027",
  "Q2 2027",
  "Q3 2027",
  "Q4 2027",
  "Q1 2028",
  "Q2 2028",
  "Q3 2028",
  "Q4 2028",
  "TBD",
];
