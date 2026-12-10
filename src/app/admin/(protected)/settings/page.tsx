import { prisma } from "@/lib/prisma";
import { requireAdminOrRedirect } from "@/lib/auth";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { TwoFactorCard } from "@/components/admin/TwoFactorCard";

export default async function AdminSettingsPage() {
  const session = await requireAdminOrRedirect();

  const [settings, user] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "default" } }),
    prisma.user.findUnique({
      where: { id: (session.user?.id ?? "") },
      select: { twoFactorEnabled: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold text-forest">Site Settings</h1>
      <SettingsForm initial={settings} />
      <TwoFactorCard initialEnabled={Boolean(user?.twoFactorEnabled)} />
    </div>
  );
}
