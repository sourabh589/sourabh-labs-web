import { redirect } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, AppWindow, Map, Mail, Settings } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { GradientBlobs } from "@/components/glass/GradientBlobs";
import { SourabhLabsLogo } from "@/components/brand/SourabhLabsLogo";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/apps", label: "Apps & Files", icon: AppWindow },
  { href: "/admin/roadmap", label: "Roadmap", icon: Map },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  if (!session) redirect("/admin/login");

  return (
    <div className="relative min-h-screen flex flex-col lg:flex-row">
      <GradientBlobs />
      <aside className="glass-strong glass-matte lg:w-64 lg:min-h-screen p-5 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-forest/15">
        <div>
          <SourabhLabsLogo href="/admin" />
          <nav className="mt-6 flex gap-2 overflow-x-auto lg:flex-col">
            {navItems.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="flex shrink-0 items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-forest/90 hover:bg-olive/15 transition-colors"
              >
                <Icon className="h-4 w-4 text-olive" />
                {label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden lg:flex items-center justify-between pt-6 border-t border-forest/15">
          <Link href="/" className="text-xs font-bold text-olive link-underline">
            View Live Site →
          </Link>
        </div>
      </aside>

      <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto">{children}</main>
    </div>
  );
}
