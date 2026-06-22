export type UserRole =
  | "ADMIN"
  | "MANAGER"
  | "CAISSIER"
  | "STOCK_MANAGER";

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
}