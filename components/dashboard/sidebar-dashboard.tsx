"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getSidebarGroups } from "@/lib/data";
import { useAuthStore } from "@/stores/useUserStore";
import Image from "next/image";
import { LogOut } from "lucide-react";

interface SidebarProps {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  desktopOpen: boolean;
}

export default function SidebarDashboard({
  mobileOpen,
  setMobileOpen,
  desktopOpen,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const currentUser = useAuthStore((s) => s.currentUser);
  const logout = useAuthStore((s) => s.logout);

  const groups = getSidebarGroups(currentUser?.role);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <>
      {/* 1. Backdrop Gelap di Mobile & Tablet (Overlay) */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* 2. Kontainer Sidebar */}
      <aside
        className={`
          fixed top-0 bottom-0 left-0 z-40 w-72 bg-white border-r flex flex-col
          transition-all duration-300 ease-in-out
          ${mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"}
          lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0 lg:overflow-hidden lg:shadow-none
          ${desktopOpen ? "lg:w-72 lg:border-r" : "lg:w-0 lg:border-r-0"}
        `}
      >
        <div className="w-72 h-full flex flex-col">
          {/* Header Sidebar */}
          <div className="h-18 flex items-center justify-between px-6 border-b shrink-0">
            <div className="flex items-center gap-3.5">
              <Image
                src={"/img/logo.jpeg"}
                alt="Logo Rappi"
                width={300}
                height={300}
                className="w-10 h-10 border rounded-xl shadow-2xs"
              />
              <span className="font-extrabold text-xl text-gray-900 tracking-tight">
                RAPPI APP
              </span>
            </div>
          </div>

          {/* Menu Navigasi Berkelompok */}
          <nav className="flex-1 px-3.5 py-5 space-y-6 overflow-y-auto">
            {groups.map((section, idx) => (
              <div
                key={idx}
                className={idx !== 0 ? "pt-4 border-t border-gray-100" : ""}
              >
                {/* Judul Kategori */}
                {section.group && (
                  <p className="px-3 pb-2.5 text-xs font-bold tracking-wider text-gray-700 uppercase select-none">
                    {section.group}
                  </p>
                )}

                {/* Daftar Link Menu */}
                <div className="space-y-1.5">
                  {section.items.map((item) => {
                    const isActive = pathname === item.url;
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.url}
                        href={item.url}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3.5 px-4 py-3 rounded-xl text-base font-semibold transition-colors ${
                          isActive
                            ? "bg-primary text-primary-foreground shadow-xs font-bold"
                            : "text-foreground hover:bg-emerald-50/80 hover:text-emerald-950"
                        }`}
                      >
                        <Icon
                          className={`w-5 h-5 shrink-0 ${
                            isActive
                              ? "text-primary-foreground"
                              : "text-foreground"
                          }`}
                        />
                        <span>{item.title}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Footer Sidebar: Profil Pengguna & Keluar */}
          <div className="p-4 border-t border-gray-100 flex items-center justify-between bg-gray-50/50 shrink-0">
            <div className="min-w-0 pr-2">
              <p className="text-sm font-bold text-gray-900 truncate">
                {currentUser?.name || "Pengguna"}
              </p>
              <p className="text-xs font-medium text-gray-600 capitalize">
                Peran: {currentUser?.role === "sppg" ? "SPPG" : "Koperasi"}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="p-2.5 rounded-xl text-gray-500 hover:text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
              title="Keluar dari akun"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
