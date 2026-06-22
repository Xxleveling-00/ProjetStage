export type ClientStatus =
  | "ACTIVE"
  | "INACTIVE";

export interface Client {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  adresse: string;
  city: string;
  totalPurchases: number;
  status: ClientStatus;
  createdAt: string;
  avatar: string;
}