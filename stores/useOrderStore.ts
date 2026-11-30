import { create } from "zustand";
import { persist } from "zustand/middleware";

// 1. Tipe data produk di dalam order
export interface OrderProduct {
  productId: string;
  stockId?: string;
  name: string;
  qty: number;
  satuan?: string;
  date: string;
  hargaSatuan: number;
}

// 2. Tipe data item order utama
export interface OrderItem {
  id: number;
  orderId: string;
  sppg: string;
  date: string;
  status: "Menunggu Konfirmasi" | "Diterima" | "Ditolak";
  products: OrderProduct[];
}

// 3. Interface State & Actions Store
interface OrderState {
  order: OrderItem[];
  addIncomingOrder: (order: OrderItem) => void;
  acceptOrder: (orderId: string) => void;
  rejectOrder: (orderId: string) => void;
  updateOrderStatus: (
    orderId: string,
    status: "Menunggu Konfirmasi" | "Diterima" | "Ditolak"
  ) => void;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      order: [
        {
          id: 1,
          orderId: "ORD-251026-04",
          sppg: "SPPG Kulon Progo Galur Pandowan",
          date: "25-10-2026",
          status: "Diterima",
          products: [
            {
              stockId: "STK-251026-01",
              productId: "PRD-251026-04",
              name: "Pisang Cavendish",
              hargaSatuan: 7000,
              qty: 50,
              satuan: "Sisir",
              date: "25-10-2026",
            },
            {
              stockId: "STK-251026-02",
              productId: "PRD-251026-05",
              name: "Jagung Manis",
              hargaSatuan: 6500,
              qty: 50,
              satuan: "Kg",
              date: "25-10-2026",
            },
          ],
        },
        {
          id: 2,
          orderId: "ORD-261026-04",
          sppg: "SPPG Kulon Progo Nanggulan Donomulyo",
          date: "26-10-2026",
          status: "Diterima",
          products: [
            {
              stockId: "STK-251026-01",
              productId: "PRD-251026-01",
              name: "Beras Pandan Wangi",
              hargaSatuan: 14000,
              qty: 50,
              satuan: "Kg",
              date: "26-10-2026",
            },
            {
              stockId: "STK-251026-03",
              productId: "PRD-251026-07",
              name: "Singkong",
              hargaSatuan: 5000,
              qty: 50,
              satuan: "Kg",
              date: "26-10-2026",
            },
          ],
        },
        {
          id: 3,
          orderId: "ORD-281026-01",
          sppg: "SPPG Kulon Progo Wates Bendungan",
          date: "28-10-2026",
          status: "Menunggu Konfirmasi",
          products: [
            {
              stockId: "STK-251026-02",
              productId: "PRD-251026-06",
              name: "Telur Ayam Ras Segar",
              hargaSatuan: 28000,
              qty: 40,
              satuan: "Kg",
              date: "28-10-2026",
            },
            {
              stockId: "STK-251026-01",
              productId: "PRD-251026-01",
              name: "Beras Pandan Wangi",
              hargaSatuan: 14000,
              qty: 60,
              satuan: "Kg",
              date: "28-10-2026",
            },
          ],
        },
        {
          id: 4,
          orderId: "ORD-301026-02",
          sppg: "SPPG Sleman Depok Caturtunggal",
          date: "30-10-2026",
          status: "Menunggu Konfirmasi",
          products: [
            {
              stockId: "STK-251026-01",
              productId: "PRD-251026-04",
              name: "Pisang Cavendish",
              hargaSatuan: 7000,
              qty: 45,
              satuan: "Sisir",
              date: "30-10-2026",
            },
            {
              stockId: "STK-251026-02",
              productId: "PRD-251026-05",
              name: "Jagung Manis",
              hargaSatuan: 6500,
              qty: 30,
              satuan: "Kg",
              date: "30-10-2026",
            },
          ],
        },
      ],
      addIncomingOrder: (newOrder) =>
        set((state) => ({
          order: [newOrder, ...state.order.filter((o) => o.orderId !== newOrder.orderId)],
        })),
      acceptOrder: (orderId) =>
        set((state) => ({
          order: state.order.map((o) =>
            o.orderId === orderId ? { ...o, status: "Diterima" } : o
          ),
        })),
      rejectOrder: (orderId) =>
        set((state) => ({
          order: state.order.map((o) =>
            o.orderId === orderId ? { ...o, status: "Ditolak" } : o
          ),
        })),
      updateOrderStatus: (orderId, status) =>
        set((state) => ({
          order: state.order.map((o) =>
            o.orderId === orderId ? { ...o, status } : o
          ),
        })),
    }),
    {
      name: "order-storage", 
    }
  )
);
