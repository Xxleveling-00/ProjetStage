export type SupplierStatus =
  | "ACTIVE"
  | "INACTIVE";

export interface Supplier {
  id: number;

  company: string;

  contactName: string;

  email: string;

  phone: string;

  city: string;

  products: number;

  totalAmount: number;

  status: SupplierStatus;

  createdAt: string;

  logo: string;
}