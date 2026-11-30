"use client";

import React, { useState } from "react";
import Link from "next/link";
import { X, CheckCircle2, Eye, Check, FileText } from "lucide-react";
import TabNavigation, { TabItem } from "../ui/tab";
import { useOrderStore, OrderItem } from "@/stores/useOrderStore";
import { useInvoiceStore } from "@/stores/useInvoiceStore";

export default function OrderTable() {
  const store = useOrderStore();
  const invoiceStore = useInvoiceStore();

  const [currentTab, setCurrentTab] = useState<string>("Pesanan Masuk");
  const [selectedOrder, setSelectedOrder] = useState<OrderItem | null>(null);
  const [targetOrderAction, setTargetOrderAction] = useState<OrderItem | null>(null);
  const [isModalOpen2, setIsModalOpen2] = useState<boolean>(false); // Modal Terima
  const [isModalOpen3, setIsModalOpen3] = useState<boolean>(false); // Modal Tolak

  const [showToast, setShowToast] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>("Data berhasil disimpan!");

  const triggerToast = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const calculateOrderTotal = (order: OrderItem) => {
    return order.products.reduce((acc, p) => acc + p.qty * p.hargaSatuan, 0);
  };

  const getStatusBadge = (status?: string) => {
    switch (status) {
      case "Diterima":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "Ditolak":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "Menunggu Konfirmasi":
      default:
        return "bg-amber-50 text-amber-700 border-amber-200";
    }
  };

  // 1. Pesanan Masuk: yang belum diproses (status Menunggu Konfirmasi atau undefined)
  const incomingOrders = store.order.filter(
    (o) => !o.status || o.status === "Menunggu Konfirmasi"
  );

  // 2. Riwayat Pesanan: yang telah diterima atau ditolak
  const historyOrders = store.order.filter(
    (o) => o.status === "Diterima" || o.status === "Ditolak"
  );

  const orderTabs: TabItem[] = [
    {
      label: "Pesanan Masuk",
      badge: incomingOrders.length > 0 ? incomingOrders.length : undefined,
    },
    {
      label: "Riwayat Pesanan",
    },
  ];

  const displayOrders = currentTab === "Pesanan Masuk" ? incomingOrders : historyOrders;

  // Aksi Konfirmasi Terima Pesanan
  const handleAcceptOrder = (order: OrderItem) => {
    // 1. Update status order menjadi "Diterima"
    store.acceptOrder(order.orderId);

    // 2. Langsung buat data invoice otomatis di useInvoiceStore
    const newInvoice = invoiceStore.createInvoiceFromOrder(order);

    // 3. Sinkronkan pembaruan status dan faktur ke SPPG
    try {
      const { useSppgSystemStore } = require("@/stores/useSppgSystemStore");
      useSppgSystemStore.getState().updateOrderStatus(order.orderId, "Diterima");
      useSppgSystemStore.getState().addIncomingInvoice({
        id: newInvoice.id,
        invoiceId: newInvoice.invoiceId,
        orderId: newInvoice.orderId,
        koperasi: "Koperasi Budi Luhur",
        date: newInvoice.date,
        status: "Belum Dibayar",
        totalAmount: newInvoice.totalAmount,
        products: newInvoice.products.map((p: any) => ({
          productId: p.productId,
          stockId: p.stockId || "STK-251026-01",
          name: p.name,
          qty: p.qty,
          satuan: p.satuan || "Kg",
          price: p.price,
        })),
      });
    } catch (e) {
      console.error("Sync to SPPG store error:", e);
    }

    // 4. Tutup modal & beri notifikasi toast
    setIsModalOpen2(false);
    setTargetOrderAction(null);
    triggerToast(
      `Pesanan ${order.orderId} berhasil diterima! Faktur ${newInvoice.invoiceId} otomatis dibuat dan pesanan masuk ke Riwayat Pesanan.`
    );
  };

  // Aksi Konfirmasi Tolak Pesanan
  const handleRejectOrder = (order: OrderItem) => {
    // 1. Update status order menjadi "Ditolak"
    store.rejectOrder(order.orderId);

    // 2. Sinkronkan status penolakan ke SPPG
    try {
      const { useSppgSystemStore } = require("@/stores/useSppgSystemStore");
      useSppgSystemStore.getState().updateOrderStatus(order.orderId, "Ditolak");
    } catch (e) {
      console.error("Sync to SPPG store error:", e);
    }

    // 3. Tutup modal & beri notifikasi toast
    setIsModalOpen3(false);
    setTargetOrderAction(null);
    triggerToast(
      `Pesanan ${order.orderId} telah ditolak dan status tercatat "Ditolak" di Riwayat Pesanan.`
    );
  };

  return (
    <div className="space-y-6 mx-auto">
      {/* Header Halaman */}
      <div className="flex flex-col lg:flex-row md:items-start lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Data Pesanan</h1>
          <p className="text-sm text-gray-500 mt-1">
            Kelola pesanan masuk dari SPPG, persetujuan pasokan, dan riwayat pesanan yang telah diproses.
          </p>
        </div>
      </div>

      {/* Navigasi Tab: Pesanan Masuk & Riwayat Pesanan */}
      <div className="flex flex-col lg:flex-row md:items-start lg:items-center justify-between gap-4">
        <TabNavigation
          tabs={orderTabs}
          activeTab={currentTab}
          onChange={(tab) => setCurrentTab(tab)}
        />
      </div>

      {/* Tabel Data Pesanan */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50 text-gray-500 font-medium text-xs">
                <th className="py-3.5 px-4">ID Pesanan</th>
                <th className="py-3.5 px-4">Tujuan / SPPG</th>
                <th className="py-3.5 px-4">Tanggal Pesanan</th>
                <th className="py-3.5 px-4">Total Pesanan</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {displayOrders.length > 0 ? (
                displayOrders.map((row) => (
                  <tr key={row.id} className="hover:bg-gray-50/60 transition-colors">
                    <td className="py-3 px-4 font-semibold text-gray-900 font-mono text-xs">
                      {row.orderId}
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-gray-800 font-medium">{row.sppg}</span>
                    </td>
                    <td className="py-3 px-4 text-gray-500 text-xs">{row.date}</td>
                    <td className="py-3 px-4 font-bold text-gray-900">
                      Rp {calculateOrderTotal(row).toLocaleString("id-ID")}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span
                        className={`px-2.5 py-1 rounded-md text-xs font-semibold border ${getStatusBadge(
                          row.status
                        )}`}
                      >
                        {row.status || "Menunggu Konfirmasi"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="inline-flex items-center gap-1.5 font-semibold">
                        {/* Tombol Detail */}
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(row)}
                          className="px-3 py-1.5 flex items-center gap-1.5 rounded-lg text-blue-600 bg-blue-50 hover:bg-blue-100 text-xs transition-colors cursor-pointer"
                          title="Lihat Rincian Produk"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Detail</span>
                        </button>

                        {/* Aksi khusus pada tab Pesanan Masuk: Tolak & Terima */}
                        {currentTab === "Pesanan Masuk" && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setTargetOrderAction(row);
                                setIsModalOpen3(true);
                              }}
                              className="px-3 py-1.5 flex items-center gap-1.5 rounded-lg text-rose-600 bg-rose-50 hover:bg-rose-100 text-xs transition-colors cursor-pointer"
                              title="Tolak Pesanan"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Tolak</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setTargetOrderAction(row);
                                setIsModalOpen2(true);
                              }}
                              className="px-3 py-1.5 flex items-center gap-1.5 rounded-lg text-emerald-600 bg-emerald-50 hover:bg-emerald-100 text-xs transition-colors cursor-pointer"
                              title="Terima Pesanan & Terbitkan Faktur"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Terima</span>
                            </button>
                          </>
                        )}

                        {/* Aksi khusus pada tab Riwayat Pesanan: Shortcut Faktur jika Diterima */}
                        {currentTab === "Riwayat Pesanan" && row.status === "Diterima" && (
                          <Link
                            href="/invoice"
                            className="px-3 py-1.5 flex items-center gap-1.5 rounded-lg text-emerald-700 bg-emerald-50 hover:bg-emerald-100 text-xs transition-colors cursor-pointer"
                            title="Buka Faktur Terbitan"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Faktur</span>
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-400 font-normal">
                    {currentTab === "Pesanan Masuk"
                      ? "Tidak ada pesanan masuk yang menunggu konfirmasi saat ini."
                      : "Belum ada riwayat pesanan yang telah diproses."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail Pesanan */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="relative w-full max-w-4xl p-6 bg-white rounded-2xl shadow-xl transition-all">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-semibold text-gray-900">
                    Rincian Pesanan - {selectedOrder.orderId}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-semibold border ${getStatusBadge(
                      selectedOrder.status
                    )}`}
                  >
                    {selectedOrder.status || "Menunggu Konfirmasi"}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Pemesan: {selectedOrder.sppg} ({selectedOrder.date})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/50 text-gray-500 font-medium text-xs">
                    <th className="py-2.5 px-3">ID Stok</th>
                    <th className="py-2.5 px-3">ID Produk</th>
                    <th className="py-2.5 px-3">Nama Produk</th>
                    <th className="py-2.5 px-3 text-right">Harga Satuan</th>
                    <th className="py-2.5 px-3 text-center">Jumlah</th>
                    <th className="py-2.5 px-3 text-right">Subtotal</th>
                    <th className="py-2.5 px-3">Tanggal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {selectedOrder.products.map((row) => (
                    <tr key={row.productId} className="hover:bg-gray-50/60 transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-gray-900 text-xs font-mono">
                        {row.stockId || "STK-251026-01"}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-gray-900 text-xs font-mono">
                        {row.productId}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-gray-900">{row.name}</td>
                      <td className="py-2.5 px-3 text-right">
                        Rp {row.hargaSatuan.toLocaleString("id-ID")} /{row.satuan || "Kg"}
                      </td>
                      <td className="py-2.5 px-3 text-center font-medium">
                        {row.qty} {row.satuan || "Kg"}
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-gray-900">
                        Rp {(row.qty * row.hargaSatuan).toLocaleString("id-ID")}
                      </td>
                      <td className="py-2.5 px-3 text-gray-500 text-xs">{row.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div className="text-sm">
                <span className="text-gray-500">Total Nilai Pesanan:</span>
                <span className="font-bold text-base text-emerald-600 ml-1.5">
                  Rp {calculateOrderTotal(selectedOrder).toLocaleString("id-ID")}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {selectedOrder.status === "Diterima" && (
                  <Link
                    href="/invoice"
                    className="px-4 py-2 text-xs font-semibold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-colors flex items-center gap-1.5"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Lihat Faktur Terkait</span>
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Terima */}
      {isModalOpen2 && targetOrderAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="relative w-full max-w-md p-6 bg-white rounded-2xl shadow-xl transition-all">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-base font-semibold text-gray-900">
                Konfirmasi Terima Pesanan
              </h3>
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen2(false);
                  setTargetOrderAction(null);
                }}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-2">
              <p className="text-sm text-gray-600">
                Apakah Anda yakin ingin menerima pesanan{" "}
                <span className="font-bold text-gray-900">{targetOrderAction.orderId}</span> dari{" "}
                <span className="font-semibold text-gray-900">{targetOrderAction.sppg}</span>?
              </p>
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800">
                <p className="font-semibold">Otomasi Sistem:</p>
                <ul className="list-disc list-inside mt-1 space-y-0.5 text-[11px] text-emerald-700">
                  <li>Data Faktur (Invoice) penagihan akan langsung dibuat secara otomatis.</li>
                  <li>Status pesanan diubah menjadi <strong>Diterima</strong> dan dipindahkan ke <strong>Riwayat Pesanan</strong>.</li>
                </ul>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen2(false);
                  setTargetOrderAction(null);
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleAcceptOrder(targetOrderAction)}
                className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                Ya, Terima &amp; Terbitkan Faktur
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Tolak */}
      {isModalOpen3 && targetOrderAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="relative w-full max-w-md p-6 bg-white rounded-2xl shadow-xl transition-all">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-base font-semibold text-rose-600">Konfirmasi Tolak Pesanan</h3>
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen3(false);
                  setTargetOrderAction(null);
                }}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-2">
              <p className="text-sm text-gray-600">
                Apakah Anda yakin ingin menolak pesanan{" "}
                <span className="font-bold text-gray-900">{targetOrderAction.orderId}</span> dari{" "}
                <span className="font-semibold text-gray-900">{targetOrderAction.sppg}</span>?
              </p>
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800">
                <p className="font-semibold">Informasi:</p>
                <p className="mt-0.5 text-[11px] text-rose-700">
                  Status pesanan akan langsung bertuliskan <strong>Ditolak</strong> dan dialihkan ke bagian <strong>Riwayat Pesanan</strong>.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen3(false);
                  setTargetOrderAction(null);
                }}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => handleRejectOrder(targetOrderAction)}
                className="px-4 py-2 text-sm font-medium text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors cursor-pointer shadow-xs"
              >
                Ya, Tolak Pesanan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Komponen Toast Notifikasi */}
      {showToast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 bg-white text-gray-900 rounded-xl shadow-lg border border-gray-200 transition-all animate-bounce-once">
          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
          <button
            type="button"
            onClick={() => setShowToast(false)}
            className="p-1 -mr-1 text-gray-400 hover:text-gray-600 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
