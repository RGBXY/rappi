import { create } from "zustand";
import { persist } from "zustand/middleware";

// 1. Tipe data produk di dalam invoice
export interface InvoiceProduct {
  productId: string;
  stockId?: string;
  name: string;
  qty: number;
  satuan?: string;
  price: number;
  date: string;
}

// 2. Tipe data item invoice
export interface InvoiceItem {
  id: number;
  invoiceId: string;
  orderId: string;
  sppg?: string;
  date: string;
  status: "Belum Dibayar" | "Lunas";
  totalAmount: number;
  products: InvoiceProduct[];
}

// 3. Interface State & Actions Store
interface InvoiceStore {
  invoice: InvoiceItem[];
  addInvoice: (item: InvoiceItem) => void;
  markAsPaid: (invoiceId: string) => void;
  createInvoiceFromOrder: (order: any) => InvoiceItem;
}

export const useInvoiceStore = create<InvoiceStore>()(
  persist(
    (set) => ({
      invoice: [
        {
          id: 1,
          invoiceId: "INV-251026-04",
          orderId: "ORD-251026-04",
          sppg: "SPPG Kulon Progo Galur Pandowan",
          date: "25-10-2026",
          status: "Lunas",
          totalAmount: 675000,
          products: [
            {
              stockId: "STK-251026-01",
              productId: "PRD-251026-04",
              name: "Pisang Cavendish",
              qty: 50,
              satuan: "Sisir",
              price: 7000,
              date: "25-10-2026",
            },
            {
              stockId: "STK-251026-02",
              productId: "PRD-251026-05",
              name: "Jagung Manis",
              qty: 50,
              satuan: "Kg",
              price: 6500,
              date: "25-10-2026",
            },
          ],
        },
        {
          id: 2,
          invoiceId: "INV-261026-04",
          orderId: "ORD-261026-04",
          sppg: "SPPG Kulon Progo Nanggulan Donomulyo",
          date: "26-10-2026",
          status: "Belum Dibayar",
          totalAmount: 950000,
          products: [
            {
              stockId: "STK-251026-01",
              productId: "PRD-251026-01",
              name: "Beras Pandan Wangi",
              qty: 50,
              satuan: "Kg",
              price: 14000,
              date: "26-10-2026",
            },
            {
              stockId: "STK-251026-03",
              productId: "PRD-251026-07",
              name: "Singkong",
              qty: 50,
              satuan: "Kg",
              price: 5000,
              date: "26-10-2026",
            },
          ],
        },
      ],
      addInvoice: (item) =>
        set((state) => ({
          invoice: [item, ...state.invoice.filter((inv) => inv.orderId !== item.orderId)],
        })),
      markAsPaid: (invoiceId) =>
        set((state) => ({
          invoice: state.invoice.map((inv) =>
            inv.invoiceId === invoiceId ? { ...inv, status: "Lunas" } : inv
          ),
        })),
      createInvoiceFromOrder: (order) => {
        const today = new Date();
        const day = String(today.getDate()).padStart(2, "0");
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const year = today.getFullYear();
        const dateFormatted = `${day}-${month}-${year}`;

        const totalAmount = order.products.reduce(
          (sum: number, p: any) =>
            sum + (Number(p.qty) || 0) * (Number(p.hargaSatuan) || Number(p.price) || 0),
          0
        );

        const invoiceId = order.orderId
          ? order.orderId.replace(/^ORD-/, "INV-")
          : `INV-${day}${month}${String(year).slice(-2)}-${Date.now().toString().slice(-2)}`;

        const newInvoice: InvoiceItem = {
          id: Date.now(),
          invoiceId,
          orderId: order.orderId,
          sppg: order.sppg || "SPPG",
          date: dateFormatted,
          status: "Belum Dibayar",
          totalAmount,
          products: order.products.map((p: any) => ({
            productId: p.productId,
            stockId: p.stockId || "STK-251026-01",
            name: p.name,
            qty: Number(p.qty) || 0,
            satuan: p.satuan || "Kg",
            price: Number(p.hargaSatuan) || Number(p.price) || 0,
            date: p.date || dateFormatted,
          })),
        };

        set((state) => ({
          invoice: [newInvoice, ...state.invoice.filter((inv) => inv.orderId !== newInvoice.orderId)],
        }));

        return newInvoice;
      },
    }),
    {
      name: "invoice-storage",
    }
  )
);
