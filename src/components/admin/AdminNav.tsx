"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AppWindow,
  ExternalLink,
  FileText,
  LayoutDashboard,
  LogOut,
  Mail,
  Map,
  Menu,
  Settings,
  X,
} from "lucide-react";
import { SourabhLabsLogo } from "@/components/brand/SourabhLabsLogo";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/apps", label: "Apps & Files", icon: AppWindow },
  { href: "/admin/roadmap", label: "Roadmap", icon: Map },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/pages", label: "Pages", icon: FileText },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminNav() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  function isActive(href: string) {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function handleLogout() {
    setSigningOut(true);
    await signOut({ callbackUrl: "/admin/login" });
  }

  const activeItem = navItems.find((item) => isActive(item.href)) ?? navItems[0];

  return (
    <>
      {/* Mobile Header + Menu Drawer */}
      <header className="glass-strong glass-matte sticky top-0 z-40 border-b border-forest/15 px-4 py-3 lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <SourabhLabsLogo href="/admin" />
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden xs:inline-block rounded-full bg-olive/15 px-2.5 py-1 text-xs font-bold text-olive">
              {activeItem.label}
            </span>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close admin menu" : "Open admin menu"}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-forest/15 bg-cream/80 px-3 py-2 text-xs font-bold text-forest hover:bg-olive/10"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              <span>{mobileOpen ? "Close" : "Menu"}</span>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
              aria-label="Admin navigation"
            >
              <div className="mt-3 space-y-1.5 border-t border-forest/12 pt-3 pb-1">
                {navItems.map(({ href, label, icon: Icon }) => {
                  const active = isActive(href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                        active
                          ? "bg-olive text-cream shadow-sm"
                          : "text-forest/90 hover:bg-olive/15"
                      }`}
                    >
                      <Icon className={`h-4 w-4 ${active ? "text-cream" : "text-olive"}`} />
                      {label}
                    </Link>
                  );
                })}
                <div className="pt-2 mt-2 border-t border-forest/12 space-y-1.5">
                  <Link
                    href="/"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-bold text-olive hover:bg-olive/10"
                  >
                    <span>View Live Site</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    disabled={signingOut}
                    onClick={handleLogout}
                    className="flex w-full items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-bold text-burnt-700 hover:bg-burnt/12 disabled:opacity-60"
                  >
                    <span>{signingOut ? "Signing out..." : "Log Out"}</span>
                    <LogOut className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {/* Desktop Sidebar */}
      <aside className="glass-strong glass-matte hidden lg:flex lg:w-64 lg:min-h-screen lg:shrink-0 p-5 flex-col justify-between border-r border-forest/15">
        <div>
          <SourabhLabsLogo href="/admin" />
          <nav className="mt-6 flex flex-col gap-1.5" aria-label="Admin navigation">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = isActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                    active
                      ? "bg-olive text-cream shadow-sm"
                      : "text-forest/90 hover:bg-olive/15"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? "text-cream" : "text-olive"}`} />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 pt-6 border-t border-forest/15">
          <Link href="/" className="block text-xs font-bold text-olive link-underline">
            View Live Site →
          </Link>
          <button
            type="button"
            disabled={signingOut}
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-burnt/30 bg-burnt/10 px-3.5 py-2 text-xs font-bold text-burnt-700 hover:bg-burnt/20 transition-colors disabled:opacity-60"
          >
            <LogOut className="h-3.5 w-3.5" />
            {signingOut ? "Signing out..." : "Log Out"}
          </button>
        </div>
      </aside>
    </>
  );
}
