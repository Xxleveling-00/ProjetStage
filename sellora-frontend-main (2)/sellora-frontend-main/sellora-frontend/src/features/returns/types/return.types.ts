export type ReturnStatus =
  | "PENDING"
  | "APPROVED"
  | "REFUSED";

export interface ReturnItem {
  id: number;
  reference: string;
  venteId: number;
  produitId: number;
  clientId: number;
  client: string;
  product: string;
  quantity: number;
  reason: string;
  amount: number;
  dateRetour: string;
  status: ReturnStatus;
  note?: string;
}