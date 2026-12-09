export interface AppPermission {
  name: string;
  reason: string;
  required: boolean;
}

export interface AndroidPermissionPreset {
  name: string;
  label: string;
  suggestedReason: string;
}

export const COMMON_ANDROID_PERMISSIONS: AndroidPermissionPreset[] = [
  {
    name: "android.permission.INTERNET",
    label: "Internet Access",
    suggestedReason: "Connect to online services, fetch updates, or stream content.",
  },
  {
    name: "android.permission.ACCESS_NETWORK_STATE",
    label: "Network State",
    suggestedReason: "Detect Wi-Fi or mobile connectivity before making network requests.",
  },
  {
    name: "android.permission.ACCESS_WIFI_STATE",
    label: "Wi-Fi State",
    suggestedReason: "Discover local Wi-Fi devices and show connection status.",
  },
  {
    name: "android.permission.READ_MEDIA_AUDIO",
    label: "Read Audio Files (Android 13+)",
    suggestedReason: "Scan and play local music files stored on your device.",
  },
  {
    name: "android.permission.READ_EXTERNAL_STORAGE",
    label: "Read Storage (Android 12 & below)",
    suggestedReason: "Access local media or files selected by the user.",
  },
  {
    name: "android.permission.WRITE_EXTERNAL_STORAGE",
    label: "Write Storage (Legacy Android)",
    suggestedReason: "Save exported files or downloads to device storage.",
  },
  {
    name: "android.permission.FOREGROUND_SERVICE",
    label: "Foreground Service",
    suggestedReason: "Keep active background tasks running reliably while in use.",
  },
  {
    name: "android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK",
    label: "Media Playback Service",
    suggestedReason: "Continue audio playback when the app is minimized or screen is off.",
  },
  {
    name: "android.permission.POST_NOTIFICATIONS",
    label: "Notifications (Android 13+)",
    suggestedReason: "Show playback controls, transfer progress, or status notifications.",
  },
  {
    name: "android.permission.BLUETOOTH_CONNECT",
    label: "Bluetooth Connect",
    suggestedReason: "Connect to paired Bluetooth devices or accessories.",
  },
  {
    name: "android.permission.BLUETOOTH_SCAN",
    label: "Bluetooth Scan",
    suggestedReason: "Discover nearby Bluetooth devices for pairing.",
  },
  {
    name: "android.permission.CAMERA",
    label: "Camera",
    suggestedReason: "Scan QR codes for quick pairing or capture images.",
  },
  {
    name: "android.permission.RECORD_AUDIO",
    label: "Microphone / Audio",
    suggestedReason: "Capture audio input for voice commands or visualizer features.",
  },
  {
    name: "android.permission.WAKE_LOCK",
    label: "Wake Lock",
    suggestedReason: "Prevent the device from sleeping during active playback or transfer.",
  },
  {
    name: "android.permission.VIBRATE",
    label: "Vibrate",
    suggestedReason: "Provide subtle haptic feedback for controls and actions.",
  },
  {
    name: "android.permission.RECEIVE_BOOT_COMPLETED",
    label: "Run at Startup",
    suggestedReason: "Restore scheduled reminders or background services after reboot.",
  },
];

export function parseAppPermissions(raw: unknown): AppPermission[] {
  if (!Array.isArray(raw)) return [];
  const result: AppPermission[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const obj = entry as Record<string, unknown>;
    if (typeof obj.name === "string" && obj.name.trim()) {
      result.push({
        name: obj.name.trim(),
        reason: typeof obj.reason === "string" ? obj.reason.trim() : "",
        required: typeof obj.required === "boolean" ? obj.required : true,
      });
    }
  }
  return result;
}

export function formatFileSize(bytes: number | bigint): string {
  const value = typeof bytes === "bigint" ? Number(bytes) : bytes;
  if (!Number.isFinite(value) || value <= 0) return "";
  if (value < 1024) return `${value} B`;
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
  if (value < 1024 * 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} MB`;
  return `${(value / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}
