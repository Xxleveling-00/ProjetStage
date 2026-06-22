export type ProductStatus =
  | "ACTIVE"
  | "LOW_STOCK"
  | "OUT_OF_STOCK";

export interface Product {
  id: number;

  name: string;

  category: string;

  brand: string;

  image: string;

  quantity: number;

  price: number;

  supplier: string;

  status: ProductStatus;

  createdAt: string;
}