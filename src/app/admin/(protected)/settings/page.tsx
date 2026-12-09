import { prisma } from "@/lib/prisma";
import { requireAdminOrRedirect } from "@/lib/auth";
import { SettingsForm } from "@/components/admin/SettingsForm";

export default async function AdminSettingsPage() {
  await requireAdminOrRedirect();

  const settings = await prisma.siteSetting.findUnique({ where: { id: "default" } });

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold">Site Settings</h1>
      <SettingsForm initial={settings} />
    </div>
  );
}
