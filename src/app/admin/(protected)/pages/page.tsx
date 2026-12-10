import { requireAdminOrRedirect } from "@/lib/auth";
import { getAllEditablePages } from "@/lib/page-content";
import { PagesEditor } from "@/components/admin/PagesEditor";

export const dynamic = "force-dynamic";

export default async function AdminPagesPage() {
  await requireAdminOrRedirect();
  const pages = await getAllEditablePages();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-forest">Public Pages</h1>
        <p className="mt-1 text-sm text-forest/75">
          Edit your About, Terms &amp; Conditions, and Privacy Policy pages directly—changes go
          live immediately without redeploying.
        </p>
      </div>
      <PagesEditor initialPages={pages} />
    </div>
  );
}
