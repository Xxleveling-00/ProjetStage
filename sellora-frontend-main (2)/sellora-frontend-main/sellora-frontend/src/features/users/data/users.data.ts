export type UserRole =
  | "ADMIN"
  | "MANAGER"
  | "CAISSIER"
  | "STOCK_MANAGER";

export type Permission =
  | "dashboard" | "products" | "categories" | "clients"
  | "suppliers" | "achats" | "ventes" | "invoices"
  | "devis" | "returns" | "stock" | "users"
  | "roles" | "reports" | "settings";

export interface User {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  motDePasse: string;
  role: UserRole;
  telephone: string;
  createdAt: string;
  statut: "ACTIF" | "INACTIF";
  lastLogin: string;
  avatar: string;
  permissions: Permission[];
}

export const ALL_PERMISSIONS: { key: Permission; label: string; icon: string }[] = [
  { key: "dashboard",  label: "Dashboard",    icon: "📊" },
  { key: "products",   label: "Produits",     icon: "📦" },
  { key: "categories", label: "Catégories",   icon: "🗂️" },
  { key: "clients",    label: "Clients",      icon: "👥" },
  { key: "suppliers",  label: "Fournisseurs", icon: "🚚" },
  { key: "achats",     label: "Achats",       icon: "🛍️" },
  { key: "ventes",     label: "Ventes",       icon: "🛒" },
  { key: "invoices",   label: "Factures",     icon: "🧾" },
  { key: "devis",      label: "Devis",        icon: "📋" },
  { key: "returns",    label: "Retours",      icon: "↩️" },
  { key: "stock",      label: "Stock",        icon: "🏭" },
  { key: "users",      label: "Utilisateurs", icon: "👤" },
  { key: "roles",      label: "Rôles",        icon: "🔐" },
  { key: "reports",    label: "Rapports",     icon: "📈" },
  { key: "settings",   label: "Paramètres",   icon: "⚙️" },
];

export const defaultPermissions: Record<UserRole, Permission[]> = {
  ADMIN:         ALL_PERMISSIONS.map((p) => p.key),
  MANAGER:       ["dashboard", "products", "categories", "clients", "suppliers", "achats", "stock", "reports"],
  CAISSIER:      ["dashboard", "ventes", "stock"],
  STOCK_MANAGER: ["dashboard", "stock", "products", "achats"],
};

export const usersData: User[] = [
  {
    id: 1,
    nom: "Benali", prenom: "Ahmed",
    email: "admin@sellora.com", motDePasse: "••••••••",
    role: "ADMIN", telephone: "+212 600 111 111",
    createdAt: "2025-01-01", statut: "ACTIF", lastLogin: "2025-07-14 09:32",
    avatar: "https://i.pravatar.cc/300?img=1",
    permissions: ALL_PERMISSIONS.map((p) => p.key),
  },
  {
    id: 2,
    nom: "El Idrissi", prenom: "Sara",
    email: "manager@sellora.com", motDePasse: "••••••••",
    role: "MANAGER", telephone: "+212 600 222 222",
    createdAt: "2025-01-03", statut: "ACTIF", lastLogin: "2025-07-13 14:15",
    avatar: "https://i.pravatar.cc/300?img=5",
    permissions: defaultPermissions["MANAGER"],
  },
  {
    id: 3,
    nom: "Alaoui", prenom: "Youssef",
    email: "cashier@sellora.com", motDePasse: "••••••••",
    role: "CAISSIER", telephone: "+212 600 333 333",
    createdAt: "2025-01-07", statut: "INACTIF", lastLogin: "2025-07-10 11:00",
    avatar: "https://i.pravatar.cc/300?img=3",
    permissions: defaultPermissions["CAISSIER"],
  },
  {
    id: 4,
    nom: "Karim", prenom: "Nadia",
    email: "stock@sellora.com", motDePasse: "••••••••",
    role: "STOCK_MANAGER", telephone: "+212 600 444 444",
    createdAt: "2025-02-10", statut: "ACTIF", lastLogin: "2025-07-14 08:00",
    avatar: "https://i.pravatar.cc/300?img=9",
    permissions: defaultPermissions["STOCK_MANAGER"],
  },
  {
    id: 5,
    nom: "Tazi", prenom: "Omar",
    email: "omar.tazi@sellora.com", motDePasse: "••••••••",
    role: "CAISSIER", telephone: "+212 600 555 555",
    createdAt: "2025-03-15", statut: "ACTIF", lastLogin: "2025-07-12 16:45",
    avatar: "https://i.pravatar.cc/300?img=7",
    permissions: defaultPermissions["CAISSIER"],
  },
];