"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Check, Pencil, Trash2, X } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { getPlatformLabel, QUARTER_OPTIONS } from "@/lib/app-status";

interface Item {
  id: string;
  title: string;
  description: string;
  platform: "ANDROID" | "WINDOWS" | "CROSS_PLATFORM" | string;
  status: "PLANNED" | "IN_PROGRESS" | "RELEASED";
  targetQuarter: string | null;
  upvoteCount: number;
}

const ROADMAP_STATUS_LABELS: Record<Item["status"], string> = {
  PLANNED: "Planned",
  IN_PROGRESS: "In Progress",
  RELEASED: "Released",
};

export function RoadmapManager({ initialItems }: { initialItems: Item[] }) {
  const router = useRouter();
  const [items, setItems] = useState<Item[]>(initialItems);

  // Add form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [platform, setPlatform] = useState<"ANDROID" | "WINDOWS" | "CROSS_PLATFORM">("WINDOWS");
  const [status, setStatus] = useState<"PLANNED" | "IN_PROGRESS" | "RELEASED">("PLANNED");
  const [targetQuarter, setTargetQuarter] = useState("Q2 2027");
  const [adding, setAdding] = useState(false);

  // Filter state
  const [filterPlatform, setFilterPlatform] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    title: string;
    description: string;
    platform: "ANDROID" | "WINDOWS" | "CROSS_PLATFORM";
    status: Item["status"];
    targetQuarter: string;
  } | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  // Delete state
  const [pendingDelete, setPendingDelete] = useState<Item | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filterPlatform !== "ALL" && item.platform !== filterPlatform) return false;
      if (filterStatus !== "ALL" && item.status !== filterStatus) return false;
      return true;
    });
  }, [items, filterPlatform, filterStatus]);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    setAdding(true);
    const res = await fetch("/api/roadmap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, platform, status, targetQuarter }),
    });
    setAdding(false);
    if (!res.ok) return;
    const { item } = await res.json();
    setItems((prev) => [item, ...prev]);
    setTitle("");
    setDescription("");
    router.refresh();
  }

  function startEdit(item: Item) {
    setEditingId(item.id);
    setEditDraft({
      title: item.title,
      description: item.description,
      platform: (item.platform as "ANDROID" | "WINDOWS" | "CROSS_PLATFORM") || "ANDROID",
      status: item.status,
      targetQuarter: item.targetQuarter || "TBD",
    });
  }

  async function saveEdit(id: string) {
    if (!editDraft) return;
    setSavingEdit(true);
    const res = await fetch(`/api/roadmap/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editDraft),
    });
    setSavingEdit(false);
    if (res.ok) {
      setItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, ...editDraft } : i))
      );
      setEditingId(null);
      setEditDraft(null);
      router.refresh();
    }
  }

  async function updateStatus(id: string, nextStatus: Item["status"]) {
    const res = await fetch(`/api/roadmap/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: nextStatus } : i)));
      router.refresh();
    }
  }

  async function confirmRemoveItem() {
    if (!pendingDelete) return;
    setDeleting(true);
    const res = await fetch(`/api/roadmap/${pendingDelete.id}`, { method: "DELETE" });
    setDeleting(false);
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i.id !== pendingDelete.id));
      setPendingDelete(null);
      router.refresh();
    }
  }

  function getQuarterOptionsFor(currentValue: string) {
    if (currentValue && !QUARTER_OPTIONS.includes(currentValue)) {
      return [currentValue, ...QUARTER_OPTIONS];
    }
    return QUARTER_OPTIONS;
  }

  return (
    <div className="space-y-6">
      <GlassCard className="p-5 sm:p-6">
        <h2 className="mb-4 font-display text-xl font-bold text-forest">
          Add Roadmap Milestone
        </h2>
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
                Title *
              </span>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Milestone title"
                className="glass-input"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
                Target Quarter
              </span>
              <select
                value={targetQuarter}
                onChange={(e) => setTargetQuarter(e.target.value)}
                className="glass-input font-mono"
              >
                {QUARTER_OPTIONS.map((q) => (
                  <option key={q} value={q}>
                    {q}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
              Description *
            </span>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what this milestone delivers..."
              className="glass-input"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-3 sm:items-end">
            <label className="block space-y-1">
              <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
                Platform
              </span>
              <select
                value={platform}
                onChange={(e) =>
                  setPlatform(e.target.value as "ANDROID" | "WINDOWS" | "CROSS_PLATFORM")
                }
                className="glass-input"
              >
                <option value="ANDROID">Android</option>
                <option value="WINDOWS">Windows</option>
                <option value="CROSS_PLATFORM">Cross-Platform</option>
              </select>
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold uppercase tracking-wide text-forest/80">
                Status
              </span>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as "PLANNED" | "IN_PROGRESS" | "RELEASED")
                }
                className="glass-input"
              >
                <option value="PLANNED">Planned</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RELEASED">Released</option>
              </select>
            </label>

            <GlassButton type="submit" variant="primary" disabled={adding}>
              {adding ? "Adding..." : "Add Item"}
            </GlassButton>
          </div>
        </form>
      </GlassCard>

      {/* Filter Bar */}
      <GlassCard className="p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs font-bold uppercase tracking-wide text-forest/75">
          Showing {filteredItems.length} of {items.length} milestones
        </p>
        <div className="flex flex-wrap gap-2.5">
          <select
            aria-label="Filter roadmap by platform"
            value={filterPlatform}
            onChange={(e) => setFilterPlatform(e.target.value)}
            className="glass-input py-2 text-xs sm:w-40"
          >
            <option value="ALL">All Platforms</option>
            <option value="ANDROID">Android</option>
            <option value="WINDOWS">Windows</option>
            <option value="CROSS_PLATFORM">Cross-Platform</option>
          </select>
          <select
            aria-label="Filter roadmap by status"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="glass-input py-2 text-xs sm:w-40"
          >
            <option value="ALL">All Statuses</option>
            <option value="PLANNED">Planned</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="RELEASED">Released</option>
          </select>
        </div>
      </GlassCard>

      <div className="space-y-3">
        {filteredItems.length === 0 ? (
          <GlassCard className="p-8 text-center text-sm text-forest/75">
            No roadmap milestones match the selected filters.
          </GlassCard>
        ) : (
          filteredItems.map((item) => {
            const isEditing = editingId === item.id && editDraft !== null;
            return (
              <GlassCard key={item.id} className="p-5">
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <input
                        value={editDraft.title}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, title: e.target.value })
                        }
                        placeholder="Milestone title"
                        className="glass-input sm:col-span-2"
                      />
                      <select
                        value={editDraft.targetQuarter}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, targetQuarter: e.target.value })
                        }
                        className="glass-input font-mono"
                      >
                        {getQuarterOptionsFor(editDraft.targetQuarter).map((q) => (
                          <option key={q} value={q}>
                            {q}
                          </option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      rows={3}
                      value={editDraft.description}
                      onChange={(e) =>
                        setEditDraft({ ...editDraft, description: e.target.value })
                      }
                      className="glass-input"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-2">
                        <select
                          value={editDraft.platform}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              platform: e.target.value as
                                | "ANDROID"
                                | "WINDOWS"
                                | "CROSS_PLATFORM",
                            })
                          }
                          className="glass-input py-1.5 text-xs w-36"
                        >
                          <option value="ANDROID">Android</option>
                          <option value="WINDOWS">Windows</option>
                          <option value="CROSS_PLATFORM">Cross-Platform</option>
                        </select>
                        <select
                          value={editDraft.status}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              status: e.target.value as Item["status"],
                            })
                          }
                          className="glass-input py-1.5 text-xs w-36"
                        >
                          <option value="PLANNED">Planned</option>
                          <option value="IN_PROGRESS">In Progress</option>
                          <option value="RELEASED">Released</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2">
                        <GlassButton
                          type="button"
                          size="sm"
                          variant="primary"
                          disabled={savingEdit}
                          onClick={() => saveEdit(item.id)}
                        >
                          <Check className="h-3.5 w-3.5" /> {savingEdit ? "Saving..." : "Save"}
                        </GlassButton>
                        <GlassButton
                          type="button"
                          size="sm"
                          variant="glass"
                          onClick={() => {
                            setEditingId(null);
                            setEditDraft(null);
                          }}
                        >
                          <X className="h-3.5 w-3.5" /> Cancel
                        </GlassButton>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-olive px-2.5 py-0.5 text-[11px] font-bold text-cream">
                          {getPlatformLabel(item.platform)}
                        </span>
                        {item.targetQuarter && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-forest/20 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-forest">
                            <Calendar className="h-3 w-3 text-olive" />
                            {item.targetQuarter}
                          </span>
                        )}
                        <span className="text-[11px] font-semibold text-forest/70">
                          {item.upvoteCount} upvotes
                        </span>
                      </div>
                      <p className="font-display font-bold text-forest">{item.title}</p>
                      <p className="text-xs text-forest/80 leading-relaxed">{item.description}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <select
                        aria-label={`Change status for ${item.title}`}
                        value={item.status}
                        onChange={(e) =>
                          updateStatus(item.id, e.target.value as Item["status"])
                        }
                        className="glass-input py-1.5 text-xs w-36"
                      >
                        {(Object.keys(ROADMAP_STATUS_LABELS) as Item["status"][]).map(
                          (st) => (
                            <option key={st} value={st}>
                              {ROADMAP_STATUS_LABELS[st]}
                            </option>
                          )
                        )}
                      </select>
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        aria-label={`Edit ${item.title}`}
                        className="rounded-xl p-2 text-olive hover:bg-olive/15"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDelete(item)}
                        aria-label={`Delete ${item.title}`}
                        className="rounded-xl p-2 text-burnt-700 hover:bg-burnt/15"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </GlassCard>
            );
          })
        )}
      </div>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete Roadmap Milestone?"
        description={`Are you sure you want to permanently delete "${pendingDelete?.title ?? ""}"? Its upvote history will also be removed.`}
        confirmLabel="Delete Milestone"
        loading={deleting}
        onConfirm={confirmRemoveItem}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
