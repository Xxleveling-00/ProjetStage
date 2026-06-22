export type InvoiceStatus =
  | "PAID"
  | "PENDING"
  | "CANCELLED";

export interface Invoice {
  id: number;

  client: string;

  total: number;

  date: string;

  status: InvoiceStatus;

  products: number;
}