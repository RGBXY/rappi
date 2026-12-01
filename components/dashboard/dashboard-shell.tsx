"use client";

import React, { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import SidebarDashboard from "./sidebar-dashboard";
import { getSidebarGroups } from "@/lib/data";
import { useAuthStore } from "@/stores/useUserStore";
import { Building, Menu, User } from "lucide-react";

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  const currentUser = useAuthStore((s) => s.currentUser);

  const handleToggleSidebar = () => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setMobileSidebarOpen((prev) => !prev);
    } else {
      setDesktopSidebarOpen((prev) => !prev);
    }
  };

  useEffect(() => {
    // Jalankan pengecekan sesi hanya di sisi klien
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("auth-system-storage");
      if (!stored || !JSON.parse(stored)?.state?.currentUser) {
        router.push("/login");
      }
    }
  }, [router]);

  // 1. Ambil semua item navigasi dari seluruh grup sesuai role
  const groups = getSidebarGroups(currentUser?.role);
  const allNavItems = groups.flatMap((group) => group.items);

  // 2. Cari item yang url-nya cocok dengan pathname saat ini
  const currentItem = allNavItems.find((item) => item.url === pathname);

  // 3. Ambil judulnya dalam Bahasa Indonesia
  const pageTitle =
    currentItem?.title ||
    pathname
      .split("/")
      .filter(Boolean)
      .pop()
      ?.replace(/-/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase()) ||
    "Dasbor";

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Responsif (Desktop & Mobile) */}
      <SidebarDashboard
        mobileOpen={mobileSidebarOpen}
        setMobileOpen={setMobileSidebarOpen}
        desktopOpen={desktopSidebarOpen}
      />

      {/* Konten Samping (Kanan) */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="flex items-center justify-between h-18 gap-3 px-6 py-4 bg-white border-b sticky top-0 z-20">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={handleToggleSidebar}
              className="p-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-700 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300 focus:outline-none transition-colors cursor-pointer"
              aria-label="Buka atau tutup menu navigasi"
              title="Buka / Tutup Menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Judul Halaman Dinamis */}
            <h1 className="font-extrabold text-gray-900 text-lg md:text-xl tracking-tight">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2 border border-gray-300 bg-gray-50 text-gray-700 py-2 px-3.5 rounded-xl shadow-2xs">
              <User size={18} />
              <span className="font-bold text-sm capitalize">
                {currentUser?.subRole
                  ? currentUser.subRole.replace(/_/g, " ")
                  : "Pengawas"}
              </span>
            </div>

            <div
              className={`flex items-center gap-2 border py-2 px-3.5 rounded-xl shadow-2xs ${
                currentUser?.role === "sppg"
                  ? "border-blue-300 bg-blue-50 text-blue-700"
                  : "border-emerald-300 bg-emerald-50 text-emerald-800"
              }`}
            >
              <Building size={18} />
              <span className="font-bold text-sm capitalize">
                {currentUser?.role === "sppg" ? "SPPG" : "Koperasi"}
              </span>
            </div>
          </div>
        </header>

        {/* Konten Halaman */}
        <main className="flex-1 p-5 md:p-8 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
