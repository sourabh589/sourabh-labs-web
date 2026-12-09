"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { GlassCard } from "@/components/glass/GlassCard";
import { GlassButton } from "@/components/glass/GlassButton";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";

interface Item {
  id: string;
  title: string;
  description: string;
  platform: string;
  status: "PLANNED" | "IN_PROGRESS" | "RELEASED";
  targetQuarter: string | null;
  upvoteCount: number;
}

export function RoadmapManager({ initialItems }: { initialItems: Item[] }) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [platform, setPlatform] = useState<"ANDROID" | "WINDOWS" | "CROSS_PLATFORM">("WINDOWS");
  const [status, setStatus] = useState<"PLANNED" | "IN_PROGRESS" | "RELEASED">("PLANNED");
  const [targetQuarter, setTargetQuarter] = useState("Q2 2027");
  const [pendingDelete, setPendingDelete] = useState<Item | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function handleAdd(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/roadmap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, platform, status, targetQuarter }),
    });
    if (!res.ok) return;
    const { item } = await res.json();
    setItems((prev) => [item, ...prev]);
    setTitle("");
    setDescription("");
    router.refresh();
  }

  async function updateStatus(id: string, nextStatus: Item["status"]) {
    const res = await fetch(`/api/roadmap/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, status: nextStatus } : i)));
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

  return (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <h2 className="mb-4 font-display text-xl font-bold text-forest">Add Roadmap Milestone</h2>
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Milestone title" className="glass-input sm:col-span-2" />
            <input value={targetQuarter} onChange={(e) => setTargetQuarter(e.target.value)} placeholder="Q2 2027" className="glass-input font-mono" />
          </div>
          <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="glass-input" />
          <div className="flex flex-wrap gap-3">
            <select value={platform} onChange={(e) => setPlatform(e.target.value as "ANDROID" | "WINDOWS" | "CROSS_PLATFORM")} className="glass-input w-44">
              <option value="ANDROID">Android</option>
              <option value="WINDOWS">Windows</option>
              <option value="CROSS_PLATFORM">Cross-Platform</option>
            </select>
            <select value={status} onChange={(e) => setStatus(e.target.value as "PLANNED" | "IN_PROGRESS" | "RELEASED")} className="glass-input w-44">
              <option value="PLANNED">Planned</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RELEASED">Released</option>
            </select>
            <GlassButton type="submit" variant="primary">Add Item</GlassButton>
          </div>
        </form>
      </GlassCard>

      <div className="space-y-3">
        {items.map((item) => (
          <GlassCard key={item.id} className="p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display font-bold text-forest">{item.title}</p>
              <p className="text-xs text-forest/80">{item.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={item.status}
                onChange={(e) => updateStatus(item.id, e.target.value as Item["status"])}
                className="glass-input py-1.5 text-xs w-36"
              >
                <option value="PLANNED">Planned</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="RELEASED">Released</option>
              </select>
              <button
                type="button"
                onClick={() => setPendingDelete(item)}
                aria-label="Delete item"
                className="rounded-xl p-2 text-burnt-700 hover:bg-burnt/15"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </GlassCard>
        ))}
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
