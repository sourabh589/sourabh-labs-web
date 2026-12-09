"use client";

import { useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  Trash2,
} from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { validateImageUpload } from "@/lib/upload-rules";

export interface AdminScreenshotItem {
  id: string;
  url: string;
  altText: string;
  caption: string | null;
  sortOrder: number;
}

interface ScreenshotManagerProps {
  appId: string;
  appName: string;
  initialScreenshots: AdminScreenshotItem[];
}

const MAX_SCREENSHOTS = 8;

export function ScreenshotManager({
  appId,
  appName,
  initialScreenshots,
}: ScreenshotManagerProps) {
  const router = useRouter();
  const [shots, setShots] = useState<AdminScreenshotItem[]>(initialScreenshots);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<string | null>(null);
  const [reordering, setReordering] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "error"; text: string } | null>(
    null
  );
  const [pendingDelete, setPendingDelete] = useState<AdminScreenshotItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const remainingSlots = Math.max(0, MAX_SCREENSHOTS - shots.length);

  async function handleFilesSelected(e: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (selectedFiles.length === 0) return;

    setFeedback(null);

    if (selectedFiles.length > remainingSlots) {
      setFeedback({
        type: "error",
        text: `You can upload at most ${remainingSlots} more screenshot(s) (maximum ${MAX_SCREENSHOTS} per app).`,
      });
      return;
    }

    for (const file of selectedFiles) {
      const check = validateImageUpload({
        fileName: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
      });
      if (!check.ok) {
        setFeedback({ type: "error", text: `${file.name}: ${check.error}` });
        return;
      }
    }

    setUploading(true);
    let addedCount = 0;

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      setUploadProgress(`Uploading ${i + 1} of ${selectedFiles.length}: ${file.name}`);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("altText", `${appName} screenshot ${shots.length + addedCount + 1}`);

      const res = await fetch(`/api/apps/${appId}/screenshots`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        setUploading(false);
        setUploadProgress(null);
        setFeedback({
          type: "error",
          text:
            typeof data.error === "string"
              ? data.error
              : `Failed to upload ${file.name}.`,
        });
        return;
      }

      setShots((prev) => [...prev, data.screenshot]);
      addedCount++;
    }

    setUploading(false);
    setUploadProgress(null);
    setFeedback({
      type: "ok",
      text: `Uploaded ${addedCount} screenshot${addedCount === 1 ? "" : "s"}.`,
    });
    router.refresh();
  }

  async function moveShot(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= shots.length) return;

    const next = [...shots];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setShots(next);

    setReordering(true);
    setFeedback(null);

    const res = await fetch(`/api/apps/${appId}/screenshots`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: next.map((s) => s.id) }),
    });

    setReordering(false);
    if (!res.ok) {
      setFeedback({ type: "error", text: "Could not save new screenshot order." });
    } else {
      setFeedback({ type: "ok", text: "Screenshot order saved." });
      router.refresh();
    }
  }

  async function confirmDeleteShot() {
    if (!pendingDelete) return;
    setDeleting(true);
    const res = await fetch(`/api/apps/${appId}/screenshots/${pendingDelete.id}`, {
      method: "DELETE",
    });
    setDeleting(false);

    if (res.ok) {
      setShots((prev) => prev.filter((s) => s.id !== pendingDelete.id));
      setPendingDelete(null);
      setFeedback({ type: "ok", text: "Screenshot deleted." });
      router.refresh();
    } else {
      setPendingDelete(null);
      setFeedback({ type: "error", text: "Failed to delete screenshot." });
    }
  }

  return (
    <GlassCard className="p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-bold text-forest">
            App Screenshots ({shots.length}/{MAX_SCREENSHOTS})
          </h3>
          <p className="text-xs text-forest/75">
            JPG, PNG, or WebP · max 2 MB each · up to {MAX_SCREENSHOTS} screenshots.
          </p>
        </div>

        <label
          className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold transition-colors ${
            remainingSlots === 0 || uploading
              ? "cursor-not-allowed bg-forest/10 text-forest/50"
              : "cursor-pointer bg-olive text-cream hover:bg-olive/90"
          }`}
        >
          <ImagePlus className="h-4 w-4" />
          {uploading ? "Uploading..." : "Upload Screenshots"}
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            disabled={remainingSlots === 0 || uploading}
            onChange={handleFilesSelected}
            className="hidden"
          />
        </label>
      </div>

      {uploadProgress && (
        <p className="text-xs font-semibold text-olive">{uploadProgress}</p>
      )}

      {feedback && (
        <p
          className={`flex items-center gap-2 text-sm font-semibold ${
            feedback.type === "error" ? "text-burnt-700" : "text-olive"
          }`}
        >
          {feedback.type === "error" ? (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          {feedback.text}
        </p>
      )}

      {shots.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-forest/20 bg-cream/50 p-8 text-center text-sm text-forest/75">
          No screenshots uploaded yet. Select up to {MAX_SCREENSHOTS} JPG, PNG, or WebP images.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {shots.map((shot, idx) => (
            <div
              key={shot.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-forest/15 bg-cream/75"
            >
              <div className="relative aspect-[16/10] w-full bg-forest/10">
                <img
                  src={shot.url}
                  alt={shot.altText}
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-2 top-2 rounded-full bg-forest/80 px-2 py-0.5 font-mono text-[10px] font-bold text-cream">
                  #{idx + 1}
                </span>
              </div>

              <div className="flex items-center justify-between gap-1 p-2.5">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0 || reordering}
                    onClick={() => moveShot(idx, -1)}
                    aria-label="Move screenshot earlier"
                    className="rounded-lg border border-forest/15 p-1.5 text-forest hover:bg-olive/15 disabled:opacity-35"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === shots.length - 1 || reordering}
                    onClick={() => moveShot(idx, 1)}
                    aria-label="Move screenshot later"
                    className="rounded-lg border border-forest/15 p-1.5 text-forest hover:bg-olive/15 disabled:opacity-35"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setPendingDelete(shot)}
                  aria-label="Delete screenshot"
                  className="rounded-lg p-1.5 text-burnt-700 hover:bg-burnt/15"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Screenshot?"
        description="Are you sure you want to remove this screenshot from the app page?"
        confirmLabel="Delete Screenshot"
        loading={deleting}
        onConfirm={confirmDeleteShot}
        onCancel={() => setPendingDelete(null)}
      />
    </GlassCard>
  );
}
