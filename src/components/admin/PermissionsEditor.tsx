"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Plus, ShieldCheck, Trash2 } from "lucide-react";
import {
  COMMON_ANDROID_PERMISSIONS,
  type AppPermission,
} from "@/lib/app-permissions";
import { GlassButton } from "@/components/glass/GlassButton";

interface PermissionsEditorProps {
  platform: "ANDROID" | "WINDOWS" | "CROSS_PLATFORM";
  value: AppPermission[];
  onChange: (next: AppPermission[]) => void;
}

export function PermissionsEditor({
  platform,
  value,
  onChange,
}: PermissionsEditorProps) {
  const [showChecklist, setShowChecklist] = useState(platform !== "WINDOWS");
  const [customName, setCustomName] = useState("");
  const [customReason, setCustomReason] = useState("");
  const [customRequired, setCustomRequired] = useState(true);

  const selectedNames = new Set(value.map((p) => p.name));

  function togglePreset(name: string, suggestedReason: string) {
    if (selectedNames.has(name)) {
      onChange(value.filter((p) => p.name !== name));
    } else {
      onChange([
        ...value,
        {
          name,
          reason: suggestedReason,
          required: true,
        },
      ]);
    }
  }

  function addCustomPermission() {
    const trimmedName = customName.trim();
    const trimmedReason = customReason.trim();
    if (!trimmedName || !trimmedReason) return;
    if (selectedNames.has(trimmedName)) return;

    onChange([
      ...value,
      {
        name: trimmedName,
        reason: trimmedReason,
        required: customRequired,
      },
    ]);
    setCustomName("");
    setCustomReason("");
    setCustomRequired(true);
  }

  function updateItem(index: number, patch: Partial<AppPermission>) {
    onChange(value.map((item, idx) => (idx === index ? { ...item, ...patch } : item)));
  }

  function removeItem(index: number) {
    onChange(value.filter((_, idx) => idx !== index));
  }

  return (
    <div className="space-y-4 rounded-2xl border border-forest/15 bg-cream/60 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 font-display text-base font-bold text-forest">
            <ShieldCheck className="h-4 w-4 text-olive" />
            App Permissions ({value.length})
          </h3>
          <p className="mt-0.5 text-xs text-forest/75">
            Only add permissions confirmed in your app&apos;s manifest. Nothing is added automatically.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowChecklist((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-forest/20 bg-cream/80 px-3 py-1.5 text-xs font-semibold text-forest hover:bg-olive/10"
        >
          Common Android Permissions
          {showChecklist ? (
            <ChevronUp className="h-3.5 w-3.5" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {showChecklist && (
        <div className="grid max-h-64 gap-2 overflow-y-auto rounded-2xl border border-forest/12 bg-cream/80 p-3 sm:grid-cols-2">
          {COMMON_ANDROID_PERMISSIONS.map((preset) => {
            const checked = selectedNames.has(preset.name);
            return (
              <label
                key={preset.name}
                className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-xs transition-colors ${
                  checked
                    ? "border-olive/50 bg-olive/12 text-forest"
                    : "border-forest/10 bg-white/40 text-forest/85 hover:border-olive/30"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => togglePreset(preset.name, preset.suggestedReason)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-olive"
                />
                <div className="min-w-0">
                  <p className="font-semibold leading-tight">{preset.label}</p>
                  <p className="truncate font-mono text-[10px] text-forest/65">{preset.name}</p>
                </div>
              </label>
            );
          })}
        </div>
      )}

      {value.length > 0 && (
        <div className="space-y-2.5">
          {value.map((perm, idx) => (
            <div
              key={`${perm.name}-${idx}`}
              className="rounded-2xl border border-forest/15 bg-white/55 p-3.5 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-bold text-forest break-all">
                  {perm.name}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateItem(idx, { required: !perm.required })}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                      perm.required
                        ? "bg-burnt/15 text-burnt-700 border border-burnt/30"
                        : "bg-olive/15 text-olive border border-olive/30"
                    }`}
                  >
                    {perm.required ? "Required" : "Optional"}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    aria-label={`Remove ${perm.name}`}
                    className="rounded-lg p-1.5 text-burnt-700 hover:bg-burnt/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <input
                value={perm.reason}
                onChange={(e) => updateItem(idx, { reason: e.target.value })}
                placeholder="Explain clearly why this permission is needed..."
                className="glass-input py-2 text-xs"
              />
            </div>
          ))}
        </div>
      )}

      <div className="rounded-2xl border border-dashed border-forest/20 p-3.5 space-y-2.5">
        <p className="text-xs font-bold text-forest/85">Add Custom Permission</p>
        <div className="grid gap-2.5 sm:grid-cols-2">
          <input
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Permission name (e.g. android.permission.NEARBY_WIFI_DEVICES)"
            className="glass-input py-2 text-xs font-mono"
          />
          <input
            value={customReason}
            onChange={(e) => setCustomReason(e.target.value)}
            placeholder="Reason shown to users"
            className="glass-input py-2 text-xs"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-forest/85">
            <input
              type="checkbox"
              checked={customRequired}
              onChange={(e) => setCustomRequired(e.target.checked)}
              className="h-4 w-4 accent-olive"
            />
            Required permission (uncheck for Optional)
          </label>
          <GlassButton
            type="button"
            variant="glass"
            size="sm"
            onClick={addCustomPermission}
            disabled={!customName.trim() || !customReason.trim()}
          >
            <Plus className="h-3.5 w-3.5" /> Add Permission
          </GlassButton>
        </div>
      </div>
    </div>
  );
}
