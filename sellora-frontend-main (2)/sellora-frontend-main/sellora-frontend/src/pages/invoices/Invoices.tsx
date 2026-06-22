import {
  Search,
  Plus,
  Eye,
  X,
  FileDown,
} from "lucide-react";

import { motion } from "framer-motion";

import { useState, useEffect } from "react";

import toast from "react-hot-toast";

import InvoicesStats from "../../features/invoices/components/InvoicesStats";

import { invoicesApi } from "../../services/api";
import type { Invoice } from "../../features/invoices/types/invoice.types";

// ─── PDF Export ───────────────────────────────────────────────────────────────
const exportInvoicePDF = async (invoice: Invoice) => {
  // dynamic import — مادير install غير إيلا ماكانش
  const { jsPDF } = await import("jspdf");

  const doc = new jsPDF();

  const primaryColor: [number, number, number] = [6, 182, 212];   // cyan-500
  const darkBg: [number, number, number]        = [8, 16, 40];    // #081028
  const white: [number, number, number]         = [255, 255, 255];
  const gray: [number, number, number]          = [156, 163, 175];
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  // ── Background ──────────────────────────────────────────────────
  doc.setFillColor(...darkBg);
  doc.rect(0, 0, pageW, pageH, "F");

  // ── Header bar ──────────────────────────────────────────────────
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageW, 40, "F");

  doc.setTextColor(...white);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("SELLORA", 14, 26);

  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text("Gestion de stock intelligente", pageW - 14, 26, { align: "right" });

  // ── Facture title ───────────────────────────────────────────────
  doc.setFontSize(28);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...white);
  doc.text("FACTURE", 14, 65);

  doc.setFontSize(14);
  doc.setTextColor(...primaryColor);
  doc.text(`#${invoice.id}`, 14, 78);

  // ── Date ────────────────────────────────────────────────────────
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...gray);
  doc.text(`Date : ${invoice.date}`, pageW - 14, 65, { align: "right" });

  // ── Divider ─────────────────────────────────────────────────────
  doc.setDrawColor(...primaryColor);
  doc.setLineWidth(0.5);
  doc.line(14, 88, pageW - 14, 88);

  // ── Client info card ────────────────────────────────────────────
  doc.setFillColor(15, 23, 50);
  doc.roundedRect(14, 95, pageW - 28, 32, 4, 4, "F");

  doc.setFontSize(9);
  doc.setTextColor(...gray);
  doc.text("CLIENT", 22, 107);

  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...white);
  doc.text(invoice.client, 22, 119);

  // ── Table header ────────────────────────────────────────────────
  const tableTop = 140;

  doc.setFillColor(...primaryColor);
  doc.roundedRect(14, tableTop, pageW - 28, 12, 2, 2, "F");

  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...darkBg);
  doc.text("DESCRIPTION",          22,  tableTop + 8.5);
  doc.text("PRODUITS",            110,  tableTop + 8.5);
  doc.text("MONTANT",   pageW - 22,  tableTop + 8.5, { align: "right" });

  // ── Table row ───────────────────────────────────────────────────
  doc.setFillColor(15, 23, 50);
  doc.rect(14, tableTop + 13, pageW - 28, 14, "F");

  doc.setFont("helvetica", "normal");
  doc.setTextColor(...white);
  doc.text(`Commande #${invoice.id}`,          22,  tableTop + 22);
  doc.text(String(invoice.products),          110,  tableTop + 22);
  doc.text(`${invoice.total} DH`, pageW - 22,  tableTop + 22, { align: "right" });

  // ── Total section ───────────────────────────────────────────────
  const totalY = tableTop + 44;

  doc.setFillColor(15, 23, 50);
  doc.roundedRect(pageW - 90, totalY, 76, 30, 4, 4, "F");

  doc.setFontSize(9);
  doc.setTextColor(...gray);
  doc.text("TOTAL",        pageW - 82, totalY + 11);

  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(...primaryColor);
  doc.text(`${invoice.total} DH`, pageW - 18, totalY + 23, { align: "right" });

  // ── Status badge ────────────────────────────────────────────────
  const statusColors: Record<string, [number, number, number]> = {
    PAID:      [34,  197, 94],
    PENDING:   [234, 179, 8],
    CANCELLED: [239, 68,  68],
  };
  const badgeColor = statusColors[invoice.status] ?? primaryColor;

  doc.setFillColor(...badgeColor);
  doc.setTextColor(10, 20, 40);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  const statusLabel = invoice.status;
  const badgeW = doc.getTextWidth(statusLabel) + 16;
  doc.roundedRect(14, totalY + 2, badgeW, 12, 3, 3, "F");
  doc.text(statusLabel, 14 + badgeW / 2, totalY + 10, { align: "center" });

  // ── Footer ──────────────────────────────────────────────────────
  doc.setFillColor(...primaryColor);
  doc.rect(0, pageH - 18, pageW, 18, "F");

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...darkBg);
  doc.text("Sellora — Gestion de stock intelligente", pageW / 2, pageH - 7, { align: "center" });

  // ── Save ────────────────────────────────────────────────────────
  doc.save(`facture-${invoice.id}.pdf`);
  toast.success(`Facture #${invoice.id} exportée en PDF`);
};
// ─────────────────────────────────────────────────────────────────────────────

const Invoices = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  useEffect(() => { invoicesApi.getAll().then(setInvoices).catch(() => {}); }, []);

  const [search, setSearch] =
    useState("");

  const [showModal, setShowModal] =
    useState(false);

  const [showAddModal, setShowAddModal] =
    useState(false);

  const [selectedInvoice, setSelectedInvoice] =
    useState<Invoice | null>(null);

  const [formData, setFormData] =
    useState({
      client: "",
      total: 0,
      products: 1,
      status: "PENDING",
    });

  const filteredInvoices =
    invoices.filter((invoice) =>
      invoice.client
        .toLowerCase()
        .includes(search.toLowerCase())
    );

  const totalRevenue =
    invoices.reduce(
      (acc, invoice) => acc + invoice.total,
      0
    );

  const paidInvoices =
    invoices.filter((i) => i.status === "PAID").length;

  const pendingInvoices =
    invoices.filter((i) => i.status === "PENDING").length;

  

  return (
    <div className="p-8">

      {/* HEADER */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-black text-white">Factures</h1>
          <p className="text-gray-400 mt-2">Gestion des factures clients</p>
        </div>

        <button
          onClick={() => {
            setFormData({ client: "", total: 0, products: 1, status: "PENDING" });
            setShowAddModal(true);
          }}
          className="h-14 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold flex items-center gap-3 shadow-2xl"
        >
          <Plus size={20} />
          Nouvelle facture
        </button>
      </div>

      {/* STATS */}
      <InvoicesStats
        totalRevenue={totalRevenue}
        totalInvoices={invoices.length}
        pendingInvoices={pendingInvoices}
        paidInvoices={paidInvoices}
      />

      {/* SEARCH */}
      <div className="mb-8 relative">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher une facture..."
          className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 pl-14 pr-5 outline-none text-white placeholder:text-gray-500"
        />
      </div>

      {/* TABLE */}
      <div className="rounded-3xl overflow-hidden border border-white/10 bg-white/5 backdrop-blur-2xl">

        {/* HEAD */}
        <div className="grid grid-cols-6 px-6 py-5 bg-white/5 text-gray-400 font-semibold border-b border-white/10">
          <div>ID</div>
          <div>Client</div>
          <div>Total</div>
          <div>Produits</div>
          <div>Status</div>
          <div>Actions</div>
        </div>

        {/* BODY */}
        {filteredInvoices.map((invoice) => (
          <motion.div
            key={invoice.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-6 items-center px-6 py-5 border-b border-white/5 hover:bg-white/5 transition"
          >
            <div className="text-white font-bold">#{invoice.id}</div>

            <div className="text-gray-300">{invoice.client}</div>

            <div className="text-cyan-300 font-bold">{invoice.total} DH</div>

            <div className="text-white">{invoice.products}</div>

            <div>
              <span
                className={`px-4 py-2 rounded-xl text-sm font-bold ${
                  invoice.status === "PAID"
                    ? "bg-green-500/20 text-green-300"
                    : invoice.status === "PENDING"
                    ? "bg-yellow-500/20 text-yellow-300"
                    : "bg-red-500/20 text-red-300"
                }`}
              >
                {invoice.status}
              </span>
            </div>

            {/* ACTIONS */}
            <div className="flex items-center gap-2">

              {/* View */}
              <button
                onClick={() => {
                  setSelectedInvoice(invoice);
                  setShowModal(true);
                }}
                className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-300 hover:scale-110 transition"
              >
                <Eye size={16} />
              </button>

              {/* Export PDF */}
              <button
                onClick={() => exportInvoicePDF(invoice)}
                className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-300 hover:scale-110 transition"
                title="Exporter PDF"
              >
                <FileDown size={16} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* DETAILS MODAL */}
      {showModal && selectedInvoice && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg rounded-3xl bg-[#081028] border border-white/10 p-8"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-black text-white">Détails facture</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">
                <X size={24} />
              </button>
            </div>

            <div className="space-y-5">
              {[
                { label: "Facture ID", value: `#${selectedInvoice.id}`, color: "text-white" },
                { label: "Client",     value: selectedInvoice.client,   color: "text-white" },
                { label: "Total",      value: `${selectedInvoice.total} DH`, color: "text-cyan-300" },
                { label: "Produits",   value: String(selectedInvoice.products), color: "text-white" },
                { label: "Date",       value: selectedInvoice.date,     color: "text-white" },
              ].map(({ label, value, color }) => (
                <div key={label}>
                  <p className="text-gray-400 text-sm">{label}</p>
                  <h3 className={`${color} text-xl font-bold`}>{value}</h3>
                </div>
              ))}
            </div>

            {/* Export PDF depuis le modal */}
            <button
              onClick={() => exportInvoicePDF(selectedInvoice)}
              className="mt-8 w-full h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-semibold flex items-center justify-center gap-2 hover:bg-emerald-500/20 transition"
            >
              <FileDown size={18} />
              Exporter PDF
            </button>
          </motion.div>
        </div>
      )}

      {/* ADD MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-lg rounded-3xl bg-[#081028] border border-white/10 p-8"
          >
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-black text-white">Nouvelle facture</h2>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:text-white">
                <X size={24} />
              </button>
            </div>

            {[
              { label: "Client",   key: "client",   type: "text",   value: formData.client },
              { label: "Total",    key: "total",    type: "number", value: formData.total },
              { label: "Produits", key: "products", type: "number", value: formData.products },
            ].map(({ label, key, type, value }) => (
              <div className="mb-5" key={key}>
                <label className="text-gray-300 text-sm block mb-2">{label}</label>
                <input
                  type={type}
                  value={value}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      [key]: type === "number" ? Number(e.target.value) : e.target.value,
                    })
                  }
                  className="w-full h-14 rounded-2xl bg-white/5 border border-white/10 px-5 text-white outline-none"
                />
              </div>
            ))}

            <div className="mb-8">
              <label className="text-gray-300 text-sm block mb-2">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full h-14 rounded-2xl bg-[#0f172a] border border-white/10 px-5 text-white outline-none"
              >
                <option value="PAID">PAID</option>
                <option value="PENDING">PENDING</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>

            <button
              onClick={() => {
                const newInvoice: Invoice = {
                  id: invoices.length + 1001,
                  client: formData.client,
                  total: formData.total,
                  products: formData.products,
                  status: formData.status as "PAID" | "PENDING" | "CANCELLED",
                  date: new Date().toISOString().split("T")[0],
                };

                setInvoices([...invoices, newInvoice]);
                toast.success("Facture ajoutée");
                setShowAddModal(false);
              }}
              className="w-full h-14 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold"
            >
              Ajouter facture
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Invoices;