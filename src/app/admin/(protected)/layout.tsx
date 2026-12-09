import { requireAdminOrRedirect } from "@/lib/auth";
import { GradientBlobs } from "@/components/glass/GradientBlobs";
import { AdminNav } from "@/components/admin/AdminNav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdminOrRedirect();

  return (
    <div className="relative min-h-screen flex flex-col lg:flex-row">
      <GradientBlobs />
      <AdminNav />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">{children}</main>
    </div>
  );
}
