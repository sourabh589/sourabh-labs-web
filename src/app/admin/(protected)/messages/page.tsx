import { prisma } from "@/lib/prisma";
import { requireAdminOrRedirect } from "@/lib/auth";
import { MessagesInbox } from "@/components/admin/MessagesInbox";

export default async function AdminMessagesPage() {
  await requireAdminOrRedirect();

  const raw = await prisma.message.findMany({ orderBy: { createdAt: "desc" } });
  const serialized = raw.map((m) => ({ ...m, createdAt: m.createdAt.toISOString() }));

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold">Messages Inbox</h1>
      <MessagesInbox initialMessages={serialized} />
    </div>
  );
}
