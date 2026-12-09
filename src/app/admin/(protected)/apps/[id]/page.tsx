import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireAdminOrRedirect } from "@/lib/auth";
import { AppForm } from "@/components/admin/AppForm";
import { FileUploader } from "@/components/admin/FileUploader";

export default async function EditAppPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminOrRedirect();

  const { id } = await params;
  const app = await prisma.app.findUnique({ where: { id } });
  if (!app) notFound();

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-bold">Manage {app.name}</h1>
      <AppForm initial={app} />
      <FileUploader appId={app.id} appSlug={app.slug} />
    </div>
  );
}
