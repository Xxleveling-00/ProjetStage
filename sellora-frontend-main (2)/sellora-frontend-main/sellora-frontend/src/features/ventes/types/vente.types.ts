export type VenteStatut =
  | "COMPLETED"
  | "PENDING"
  | "CANCELLED";

export interface VenteItem {
  id: number;
  vente_id: number;
  produit_id: number;
  produit_name: string;
  quantite: number;
  prix_unitaire: number;
  sous_total: number;
}

export interface Vente {
  id: number;
  client_id: number;
  client_name: string;
  user_id: number;
  date_vente: string;
  total: number;
  statut: VenteStatut;
  res: number;
  items: VenteItem[];
}