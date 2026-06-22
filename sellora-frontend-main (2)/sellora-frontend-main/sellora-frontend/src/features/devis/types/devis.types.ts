export type DevisStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED";

export type DevisItem = {
  id: number;
  devisId: number;
  produitId: number;
  produitName: string;
  quantite: number;
  prixUnitaire: number;
  sousTotal: number;
};

export type Devis = {
  id: number;
  reference: string;
  clientId: number;
  client: string;
  userId: number;
  dateDevis: string;
  total: number;
  products: number;
  status: DevisStatus;
  date: string;
  items: DevisItem[];
};