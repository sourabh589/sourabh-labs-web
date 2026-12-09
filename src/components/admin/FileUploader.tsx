"use client";

import { useState, type ChangeEvent } from "react";
import { UploadCloud, CheckCircle2, AlertTriangle, FileCode2 } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { GlassToggle } from "@/components/glass/GlassToggle";
import { validateReleaseUpload, type ReleaseFileType } from "@/lib/upload-rules";

interface FileUploaderProps {
  appId: string;
  appSlug: string;
  onUploaded?: () => void;
}

async function computeSha256(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function FileUploader({ appId, appSlug, onUploaded }: FileUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [fileType, setFileType] = useState<ReleaseFileType | null>(null);
  const [normalizedMime, setNormalizedMime] = useState("");
  const [sha256, setSha256] = useState("");
  const [versionName, setVersionName] = useState("");
  const [releaseNotes, setReleaseNotes] = useState("");
  const [syncToGitHub, setSyncToGitHub] = useState(true);
  const [publishNow, setPublishNow] = useState(true);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<
    "idle" | "hashing" | "uploading" | "syncing" | "done" | "error"
  >("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [githubWarning, setGithubWarning] = useState<string | null>(null);

  async function handleFileSelect(e: ChangeEvent<HTMLInputElement>) {
    const selected = e.target.files?.[0];
    if (!selected) return;

    const validation = validateReleaseUpload({
      fileName: selected.name,
      mimeType: selected.type,
      sizeBytes: selected.size,
    });

    if (!validation.ok) {
      setFile(null);
      setFileType(null);
      setNormalizedMime("");
      setSha256("");
      setStatus("error");
      setMessage(validation.error);
      e.target.value = "";
      return;
    }

    setFile(selected);
    setFileType(validation.fileType);
    setNormalizedMime(validation.normalizedMimeType);
    setStatus("hashing");
    setGithubWarning(null);
    setMessage(null);
    const digest = await computeSha256(selected);
    setSha256(digest);
    setStatus("idle");
  }

  async function handleUpload() {
    if (!file || !fileType || !versionName || !releaseNotes || !sha256) return;
    try {
      setStatus("uploading");
      setProgress(0);
      setMessage(null);
      setGithubWarning(null);

      const presignRes = await fetch("/api/uploads/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appSlug,
          versionName: versionName.trim(),
          fileName: file.name,
          mimeType: normalizedMime,
          sizeBytes: file.size,
          kind: "BINARY",
        }),
      });
      const presignData = await presignRes.json();
      if (!presignRes.ok) {
        throw new Error(
          typeof presignData.error === "string"
            ? presignData.error
            : "Failed to get signed upload URL."
        );
      }

      const { uploadUrl, storageKey, contentType } = presignData as {
        uploadUrl: string;
        storageKey: string;
        contentType: string;
      };

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("PUT", uploadUrl);
        xhr.setRequestHeader("Content-Type", contentType || normalizedMime);
        xhr.upload.onprogress = (ev) => {
          if (ev.lengthComputable) setProgress(Math.round((ev.loaded / ev.total) * 100));
        };
        xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error("R2 upload failed")));
        xhr.onerror = () => reject(new Error("Network error during upload"));
        xhr.send(file);
      });

      setStatus("syncing");
      const completeRes = await fetch("/api/uploads/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          appId,
          versionName: versionName.trim(),
          releaseNotes,
          fileName: file.name,
          fileType,
          mimeType: contentType || normalizedMime,
          sizeBytes: file.size,
          sha256,
          storageKey,
          publishNow,
          syncToGitHub,
        }),
      });

      const result = await completeRes.json();
      if (!completeRes.ok) {
        throw new Error(
          typeof result.error === "string" ? result.error : "Failed to finalize release."
        );
      }

      if (result.githubError) {
        setGithubWarning(
          `Saved to R2 storage, but GitHub Release sync failed: ${result.githubError}`
        );
      }
      setStatus("done");
      setMessage(`Release v${versionName.trim()} uploaded successfully.`);
      onUploaded?.();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Upload failed.");
    }
  }

  return (
    <GlassCard className="p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-lg font-bold text-forest">
          Upload Release Binary (APK / EXE / MSI)
        </h3>
        <span className="text-xs font-mono text-forest/75">
          APK max 250 MB · EXE/MSI max 500 MB
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <input
          value={versionName}
          onChange={(e) => setVersionName(e.target.value)}
          placeholder="Version label (e.g. 1.3.3)"
          className="glass-input font-mono"
        />
        <label className="glass-input flex cursor-pointer items-center justify-center gap-2 text-center font-medium">
          <UploadCloud className="h-4 w-4 text-burnt" />
          <span className="truncate">{file ? file.name : "Select APK, EXE, or MSI"}</span>
          <input
            type="file"
            accept=".apk,.exe,.msi"
            onChange={handleFileSelect}
            className="hidden"
          />
        </label>
      </div>

      {file && (
        <div className="rounded-2xl bg-forest/8 p-3.5 text-xs space-y-1">
          <div className="flex items-center gap-2 font-semibold text-forest">
            <FileCode2 className="h-4 w-4 text-olive" />
            <span>{file.name}</span>
            <span className="ml-auto font-mono">
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </span>
          </div>
          <p className="font-mono break-all text-forest/80">
            SHA-256: {status === "hashing" ? "Calculating..." : sha256}
          </p>
        </div>
      )}

      <textarea
        rows={4}
        value={releaseNotes}
        onChange={(e) => setReleaseNotes(e.target.value)}
        placeholder="Release notes (Markdown supported)..."
        className="glass-input"
      />

      <div className="flex flex-wrap gap-6">
        <GlassToggle
          checked={publishNow}
          onChange={setPublishNow}
          label="Publish immediately"
        />
        <GlassToggle
          checked={syncToGitHub}
          onChange={setSyncToGitHub}
          label="Publish to GitHub Release"
        />
      </div>

      {(status === "uploading" || status === "syncing") && (
        <div className="space-y-1.5">
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-forest/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-olive to-burnt transition-all duration-200"
              style={{ width: `${status === "syncing" ? 100 : progress}%` }}
            />
          </div>
          <p className="text-xs text-forest/80">
            {status === "syncing"
              ? "Syncing asset to GitHub Release..."
              : `Uploading to R2... ${progress}%`}
          </p>
        </div>
      )}

      {message && (
        <p
          className={`flex items-center gap-2 text-sm font-semibold ${
            status === "error" ? "text-burnt-700" : "text-olive"
          }`}
        >
          {status === "error" ? (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          )}
          {message}
        </p>
      )}

      {githubWarning && (
        <div className="flex items-start gap-2 rounded-2xl border border-burnt/40 bg-burnt/12 p-3.5 text-sm text-burnt-700">
          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>{githubWarning}</span>
        </div>
      )}

      <GlassButton
        variant="cta"
        onClick={handleUpload}
        disabled={
          !file ||
          !fileType ||
          !versionName ||
          !releaseNotes ||
          status === "uploading" ||
          status === "syncing" ||
          status === "hashing"
        }
      >
        <UploadCloud className="h-4 w-4" /> Upload &amp; Publish Version
      </GlassButton>
    </GlassCard>
  );
}
