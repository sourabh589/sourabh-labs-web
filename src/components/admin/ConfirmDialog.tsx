"use client";

import { AlertTriangle } from "lucide-react";
import { GlassModal } from "@/components/glass/GlassModal";
import { GlassButton } from "@/components/glass/GlassButton";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <GlassModal open={open} onClose={loading ? () => {} : onCancel} title={title}>
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-2xl border border-burnt/30 bg-burnt/10 p-3.5 text-sm text-forest/90">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-burnt-700" />
          <p className="leading-relaxed">{description}</p>
        </div>

        <div className="flex flex-wrap justify-end gap-2.5">
          <GlassButton
            type="button"
            variant="glass"
            size="sm"
            disabled={loading}
            onClick={onCancel}
          >
            {cancelLabel}
          </GlassButton>
          <GlassButton
            type="button"
            variant="cta"
            size="sm"
            disabled={loading}
            onClick={onConfirm}
          >
            {loading ? "Deleting..." : confirmLabel}
          </GlassButton>
        </div>
      </div>
    </GlassModal>
  );
}
