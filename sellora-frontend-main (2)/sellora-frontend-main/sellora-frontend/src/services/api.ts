// ═══════════════════════════════════════════════════════════════
//  src/services/api.ts  —  Sellora API Service
//  Mwafq 100% m3a types dyalek lfrontend
// ═══════════════════════════════════════════════════════════════

const BASE_URL = "http://localhost:5000/api";

export const getToken   = ()           => localStorage.getItem("sellora_token");
export const setToken   = (t: string)  => localStorage.setItem("sellora_token", t);
export const clearToken = ()           => localStorage.removeItem("sellora_token");

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message ?? "Erreur serveur");
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

const get   = <T>(path: string)                => request<T>(path);
const post  = <T>(path: string, body: unknown) => request<T>(path, { method: "POST",   body: JSON.stringify(body) });
const put   = <T>(path: string, body: unknown) => request<T>(path, { method: "PUT",    body: JSON.stringify(body) });
const patch = <T>(path: string, body: unknown) => request<T>(path, { method: "PATCH",  body: JSON.stringify(body) });
const del   = <T>(path: string)                => request<T>(path, { method: "DELETE" });

// ── AUTH ──────────────────────────────────────────────────────
export interface LoginResponse { token: string; id: number; name: string; email: string; role: string; avatar: string; }
export const authApi = {
  login:         (email: string, password: string) => post<LoginResponse>("/auth/login", { email, password }),
  me:            ()                                => get<LoginResponse>("/auth/me"),
  forgotPassword:(email: string)                   => post<{ success: boolean }>("/auth/forgot-password", { email }),
  verifyCode:    (email: string, code: string)     => post<{ success: boolean }>("/auth/verify-code", { email, code }),
  resetPassword: (email: string, code: string, newPassword: string) => post<{ message: string }>("/auth/reset-password", { email, code, newPassword }),
};

// ── CLIENTS — mwafq m3a client.types.ts ──────────────────────
import type { Client, ClientStatus } from "../features/clients/types/client.types";
export type { Client, ClientStatus };
export const clientsApi = {
  getAll:  ()                                    => get<Client[]>("/clients"),
  getById: (id: number)                          => get<Client>(`/clients/${id}`),
  create:  (data: Omit<Client, "id" | "totalPurchases" | "createdAt" | "avatar">) => post<Client>("/clients", data),
  update:  (id: number, data: Partial<Client>)   => put<Client>(`/clients/${id}`, data),
  delete:  (id: number)                          => del<void>(`/clients/${id}`),
};

// ── CATEGORIES — mwafq m3a category.types.ts ─────────────────
import type { Category } from "../features/categories/types/category.types";
export type { Category };
export const categoriesApi = {
  getAll:  ()                                                                    => get<Category[]>("/categories"),
  create:  (data: { name: string; description: string; parentId?: number | null }) => post<Category>("/categories", data),
  update:  (id: number, data: Partial<Category>)                                 => put<Category>(`/categories/${id}`, data),
  delete:  (id: number)                                                          => del<void>(`/categories/${id}`),
};

// ── SUPPLIERS — mwafq m3a supplier.types.ts ───────────────────
import type { Supplier, SupplierStatus } from "../features/suppliers/types/supplier.types";
export type { Supplier, SupplierStatus };
export const suppliersApi = {
  getAll:  ()                                    => get<Supplier[]>("/suppliers"),
  getById: (id: number)                          => get<Supplier>(`/suppliers/${id}`),
  create:  (data: Omit<Supplier, "id" | "products" | "totalAmount" | "createdAt" | "logo">) => post<Supplier>("/suppliers", data),
  update:  (id: number, data: Partial<Supplier>) => put<Supplier>(`/suppliers/${id}`, data),
  delete:  (id: number)                          => del<void>(`/suppliers/${id}`),
};

// ── PRODUCTS — mwafq m3a product.types.ts ────────────────────
import type { Product, ProductStatus } from "../features/products/types/product.types";
export type { Product, ProductStatus };
export const productsApi = {
  getAll:  ()                              => get<Product[]>("/products"),
  getById: (id: number)                   => get<Product>(`/products/${id}`),
  create:  (data: { name: string; categoryId: number; supplierId?: number; brand: string; image: string; quantity: number; price: number }) => post<Product>("/products", data),
  update:  (id: number, data: unknown)    => put<Product>(`/products/${id}`, data),
  delete:  (id: number)                  => del<void>(`/products/${id}`),
};

// ── ACHATS — mwafq m3a achat.types.ts ────────────────────────
import type { Achat, AchatItem } from "../features/achats/types/achat.types";
export type { Achat, AchatItem };
export const achatsApi = {
  getAll:      ()                                                                                   => get<Achat[]>("/achats"),
  getById:     (id: number)                                                                         => get<Achat>(`/achats/${id}`),
  create:      (data: { fournisseurId: number; items: { produitId: number; quantite: number; prixAchat: number }[] }) => post<Achat>("/achats", data),
  updateStatut:(id: number, statut: "EN_ATTENTE" | "RECU")                                         => patch<Achat>(`/achats/${id}/statut`, { statut }),
  delete:      (id: number)                                                                         => del<void>(`/achats/${id}`),
};

// ── VENTES — mwafq m3a vente.types.ts ────────────────────────
// Note: lbackend kayrj3 camelCase, lfrontend type kaystakhdem snake_case
// Ndir adapter hna
import type { Vente, VenteItem, VenteStatut } from "../features/ventes/types/vente.types";
export type { Vente, VenteItem, VenteStatut };

interface VenteApiResponse {
  id: number; clientId: number; clientName: string; userId: number;
  dateVente: string; total: number; statut: string; res: number;
  items: { id: number; venteId: number; produitId: number; produitName: string; quantite: number; prixUnitaire: number; sousTotal: number }[];
}

// Adapter camelCase (backend) → snake_case (frontend types)
function adaptVente(v: VenteApiResponse): Vente {
  return {
    id: v.id,
    client_id:   v.clientId,
    client_name: v.clientName,
    user_id:     v.userId,
    date_vente:  v.dateVente,
    total:       v.total,
    statut:      v.statut as VenteStatut,
    res:         v.res,
    items: v.items.map((i) => ({
      id:            i.id,
      vente_id:      i.venteId,
      produit_id:    i.produitId,
      produit_name:  i.produitName,
      quantite:      i.quantite,
      prix_unitaire: i.prixUnitaire,
      sous_total:    i.sousTotal,
    })),
  };
}

export const ventesApi = {
  getAll:      ()                                                        => get<VenteApiResponse[]>("/ventes").then((vs) => vs.map(adaptVente)),
  getById:     (id: number)                                             => get<VenteApiResponse>(`/ventes/${id}`).then(adaptVente),
  create:      (data: { clientId: number; res: number; items: { produitId: number; quantite: number; prixUnitaire: number }[] }) =>
    post<VenteApiResponse>("/ventes", data).then(adaptVente),
  updateStatut:(id: number, statut: VenteStatut)                        => patch<VenteApiResponse>(`/ventes/${id}/statut`, { statut }).then(adaptVente),
  delete:      (id: number)                                             => del<void>(`/ventes/${id}`),
};

// ── INVOICES — mwafq m3a invoice.types.ts ────────────────────
import type { Invoice, InvoiceStatus } from "../features/invoices/types/invoice.types";
export type { Invoice, InvoiceStatus };
export const invoicesApi = {
  getAll:       ()                                       => get<Invoice[]>("/invoices"),
  getById:      (id: number)                            => get<Invoice>(`/invoices/${id}`),
  updateStatus: (id: number, status: InvoiceStatus)     => patch<Invoice>(`/invoices/${id}/status`, { status }),
};

// ── DEVIS — mwafq m3a devis.types.ts ─────────────────────────
import type { Devis, DevisItem, DevisStatus } from "../features/devis/types/devis.types";
export type { Devis, DevisItem, DevisStatus };
export const devisApi = {
  getAll:       ()                                                                                   => get<Devis[]>("/devis"),
  getById:      (id: number)                                                                        => get<Devis>(`/devis/${id}`),
  create:       (data: { clientId: number; items: { produitId: number; quantite: number; prixUnitaire: number }[] }) => post<Devis>("/devis", data),
  updateStatus: (id: number, status: DevisStatus)                                                   => patch<Devis>(`/devis/${id}/status`, { status }),
  delete:       (id: number)                                                                        => del<void>(`/devis/${id}`),
};

// ── RETURNS — mwafq m3a return.types.ts ──────────────────────
import type { ReturnItem, ReturnStatus } from "../features/returns/types/return.types";
export type { ReturnItem, ReturnStatus };
export const returnsApi = {
  getAll:       ()                                                                                     => get<ReturnItem[]>("/returns"),
  create:       (data: { venteId: number; produitId: number; clientId: number; quantity: number; reason: string; amount: number; note?: string }) =>
    post<ReturnItem>("/returns", data),
  updateStatus: (id: number, status: ReturnStatus, note?: string)                                     => patch<ReturnItem>(`/returns/${id}/status`, { status, note }),
  delete:       (id: number)                                                                          => del<void>(`/returns/${id}`),
};

// ── STOCK — mwafq m3a StockProduct ───────────────────────────
import type { StockProduct, StockStatus } from "../features/stock/data/stock.data";
export type { StockProduct, StockStatus };

interface StockApiItem { productId: number; name: string; category: string; quantity: number; status: string; price: number; }

function adaptStock(s: StockApiItem): StockProduct {
  return {
    id:          s.productId,
    reference:   `STK-${String(s.productId).padStart(3, "0")}`,
    name:        s.name,
    category:    s.category,
    quantity:    s.quantity,
    minStock:    5,
    supplier:    "",
    price:       s.price,
    status:      s.status === "ACTIVE" ? "IN_STOCK" : s.status === "LOW_STOCK" ? "LOW_STOCK" : "OUT_OF_STOCK" as StockStatus,
    image:       "",
    lastUpdated: new Date().toISOString().split("T")[0],
  };
}

export const stockApi = {
  getAll:  ()                                                         => get<StockApiItem[]>("/stock").then((s) => s.map(adaptStock)),
  adjust:  (productId: number, quantity: number, reason: string)      => post<void>("/stock/adjust", { productId, quantity, reason }),
};

// ── USERS — mwafq m3a users.data.ts User interface ───────────
import type { User as FrontendUser } from "../features/users/data/users.data";
import { defaultPermissions } from "../features/users/data/users.data";

interface UserApiResponse {
  id: number; nom: string; prenom: string; email: string; role: string;
  telephone: string; statut: string; avatar: string; createdAt: string; lastLogin: string;
}

function adaptUser(u: UserApiResponse): FrontendUser {
  const role = u.role as FrontendUser["role"];
  return {
    id:          u.id,
    nom:         u.nom,
    prenom:      u.prenom,
    email:       u.email,
    motDePasse:  "••••••••",
    role,
    telephone:   u.telephone,
    createdAt:   u.createdAt?.split("T")[0] ?? "",
    statut:      u.statut as "ACTIF" | "INACTIF",
    lastLogin:   u.lastLogin?.split("T")[0] ?? "",
    avatar:      u.avatar || `https://i.pravatar.cc/300?u=${u.id}`,
    permissions: defaultPermissions[role] ?? [],
  };
}

export const usersApi = {
  getAll:  ()                              => get<UserApiResponse[]>("/users").then((us) => us.map(adaptUser)),
  getById: (id: number)                   => get<UserApiResponse>(`/users/${id}`).then(adaptUser),
  create:  (data: { nom: string; prenom: string; email: string; motDePasse: string; role: string; telephone: string }) =>
    post<UserApiResponse>("/users", data).then(adaptUser),
  update:  (id: number, data: Partial<FrontendUser> & { motDePasse?: string }) =>
    put<UserApiResponse>(`/users/${id}`, data).then(adaptUser),
  delete:  (id: number)                   => del<void>(`/users/${id}`),
  resetPassword: (id: number, newPassword: string) => put<void>(`/users/${id}/reset-password`, { newPassword }),
};

// ── REPORTS — mwafq m3a report.types.ts ──────────────────────
import type { SalesReport } from "../features/reports/types/report.types";
export type { SalesReport };

export interface DashboardStats {
  totalRevenue: number; totalOrders: number; totalClients: number;
  totalProducts: number; lowStockProducts: number; pendingOrders: number;
}

export const reportsApi = {
  getDashboard: ()              => get<DashboardStats>("/reports/dashboard"),
  getSales:     (year?: number) => get<SalesReport[]>(`/reports/sales${year ? `?year=${year}` : ""}`),
};

// ── ACTIVITY ──────────────────────────────────────────────────
export interface ActivityLog {
  id: number; userId: number; userName: string; action: string;
  entityType: string; entityId?: number; createdAt: string;
}
export const activityApi = {
  getAll: (userId?: number) => get<ActivityLog[]>(`/activity${userId ? `?userId=${userId}` : ""}`),
};
