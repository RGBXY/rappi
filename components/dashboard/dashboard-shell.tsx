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
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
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
    <div className="min-h-screen bg-gray-50 flex w-full overflow-x-clip">
      {/* Sidebar Responsif (Desktop & Mobile) */}
      <SidebarDashboard
        mobileOpen={mobileSidebarOpen}
        setMobileOpen={setMobileSidebarOpen}
        desktopOpen={desktopSidebarOpen}
      />

      {/* Konten Samping (Kanan) */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="flex items-center justify-between gap-2 sm:gap-4 px-3 sm:px-6 py-2.5 sm:py-3.5 min-h-14 sm:min-h-18 bg-white border-b sticky top-0 z-20 w-full">
          <div className="flex items-center gap-2 sm:gap-3.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={handleToggleSidebar}
              className="shrink-0 p-2 sm:p-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-700 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300 focus:outline-none transition-colors cursor-pointer"
              aria-label="Buka atau tutup menu navigasi"
              title="Buka / Tutup Menu"
            >
              <Menu className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            {/* Judul Halaman Dinamis */}
            <h1 className="font-extrabold text-gray-900 text-sm sm:text-lg md:text-xl tracking-tight truncate">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div className="hidden md:flex items-center gap-2 border border-gray-300 bg-gray-50 text-gray-700 py-2 px-3.5 rounded-xl shadow-2xs">
              <User className="w-[18px] h-[18px] shrink-0" />
              <span className="font-bold text-sm capitalize whitespace-nowrap">
                {currentUser?.subRole
                  ? currentUser.subRole.replace(/_/g, " ")
                  : "Pengawas"}
              </span>
            </div>

            <div
              className={`flex items-center gap-1.5 sm:gap-2 border py-1.5 px-2.5 sm:py-2 sm:px-3.5 rounded-xl shadow-2xs ${
                currentUser?.role === "sppg"
                  ? "border-blue-300 bg-blue-50 text-blue-700"
                  : "border-emerald-300 bg-emerald-50 text-emerald-800"
              }`}
            >
              <Building className="w-4 h-4 sm:w-[18px] sm:h-[18px] shrink-0" />
              <span className="font-bold text-[13px] sm:text-sm capitalize whitespace-nowrap">
                {currentUser?.role === "sppg" ? "SPPG" : "Koperasi"}
              </span>
            </div>
          </div>
        </header>

        {/* Konten Halaman */}
        <main className="flex-1 p-3.5 sm:p-5 md:p-8 overflow-y-auto min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
