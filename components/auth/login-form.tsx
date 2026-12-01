"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "../../stores/useUserStore";
import { LogIn, Lock, Mail, AlertCircle, Building, Users } from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function LoginForm() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Pastikan status loading selalu reset saat form terbuka
  useEffect(() => {
    setIsLoading(false);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const result = login(formData.email, formData.password);

      if (result.success) {
        // Navigasi ke halaman dasbor
        router.push("/dashboard");
      } else {
        setErrorMessage(result.message);
        setIsLoading(false);
      }
    } catch {
      setErrorMessage("Terjadi kendala saat memproses login. Silakan coba lagi.");
      setIsLoading(false);
    }
  };

  const handleSelectRoleDemo = (role: "coperative" | "sppg") => {
    setIsLoading(false);
    setErrorMessage(null);
    if (role === "coperative") {
      setFormData({
        email: "coperative@rappi.com",
        password: "password123",
      });
    } else {
      setFormData({
        email: "sppg@rappi.com",
        password: "password123",
      });
    }
  };

  return (
    <div className="w-full max-w-lg p-8 md:p-10 bg-white rounded-3xl border-2 border-gray-200 shadow-md space-y-7">
      {/* Brand & Judul */}
      <div className="space-y-2">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-primary-foreground text-base font-black border-2 border-gray-200 overflow-hidden p-1 bg-white shadow-2xs">
          <Image src={"/img/logo.jpeg"} width={300} height={300} alt="logo" className="object-cover h-full w-full"/>
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-gray-900 tracking-tight">
          Masuk ke Portal Operasional
        </h1>
        <p className="text-sm md:text-base text-gray-600 font-medium">
          Silakan masuk sesuai peran akun: Koperasi atau SPPG.
        </p>
      </div>

      {/* Pilihan Akun Demo */}
      <div className="p-4 bg-gray-50/80 rounded-2xl border-2 border-gray-200 space-y-2.5">
        <span className="text-xs font-bold text-gray-700 uppercase tracking-wider block">
          Pilihan Akun Demo Cepat:
        </span>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleSelectRoleDemo("coperative")}
            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-sm font-bold transition cursor-pointer shadow-2xs"
          >
            <Building className="w-4.5 h-4.5 shrink-0" />
            <span>Peran Koperasi</span>
          </button>
          <button
            type="button"
            onClick={() => handleSelectRoleDemo("sppg")}
            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border-2 border-blue-300 bg-blue-50 text-blue-800 hover:bg-blue-100 text-sm font-bold transition cursor-pointer shadow-2xs"
          >
            <Users className="w-4.5 h-4.5 shrink-0" />
            <span>Peran SPPG</span>
          </button>
        </div>
      </div>

      {/* Pesan Kesalahan */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 border-2 border-rose-300 text-rose-800 text-sm font-semibold flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
          <span className="leading-relaxed">{errorMessage}</span>
        </div>
      )}

      {/* Form Input */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm font-bold text-gray-800 mb-2">
            Alamat Email
          </label>
          <div className="relative">
            <Mail className="w-5 h-5 text-gray-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              placeholder="nama@instansi.com"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full pl-12 pr-4 py-3.5 text-base font-medium rounded-xl border-2 border-gray-300 focus:outline-emerald-600 transition-colors shadow-2xs"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-800 mb-2">
            Kata Sandi
          </label>
          <div className="relative">
            <Lock className="w-5 h-5 text-gray-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              required
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              className="w-full pl-12 pr-4 py-3.5 text-base font-medium rounded-xl border-2 border-gray-300 focus:outline-emerald-600 transition-colors shadow-2xs"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-base font-bold shadow-sm transition-colors flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50 min-h-[50px]"
        >
          <LogIn className="w-5 h-5" />
          <span>{isLoading ? "Memproses..." : "Masuk ke Akun"}</span>
        </button>
        <Link href={"/"} className="block">
          <button
            type="button"
            className="w-full py-3 px-5 rounded-xl bg-gray-200 hover:bg-gray-300 text-gray-800 text-base font-semibold shadow-2xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <span>Kembali ke Beranda</span>
          </button>
        </Link>
      </form>
    </div>
  );
}
