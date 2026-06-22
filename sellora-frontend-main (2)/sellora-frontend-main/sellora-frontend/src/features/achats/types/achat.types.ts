export interface AchatItem {
  id: number;
  produitId: number;
  produitName: string;
  quantite: number;
  prixAchat: number;
  sousTotal: number;
}

export interface Achat {
  id: number;
  reference?: string;   // ← zd had s-satra
  fournisseurId: number;
  fournisseurName: string;
  dateAchat: string;
  statut: "EN_ATTENTE" | "RECU";
  total: number;
  image?: string;
  items: AchatItem[];
}