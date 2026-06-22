export type StockStatus = "IN_STOCK" | "LOW_STOCK" | "OUT_OF_STOCK";

export interface StockProduct {
  id: number;
  reference: string;
  name: string;
  category: string;
  quantity: number;
  minStock: number;
  supplier: string;
  price: number;
  status: StockStatus;
  image: string;
  lastUpdated: string;
}

export const stockData: StockProduct[] = [
  {
    id: 1,
    reference: "STK-001",
    name: "iPhone 15 Pro",
    category: "Smartphone",
    quantity: 25,
    minStock: 10,
    supplier: "Apple Supplier",
    price: 15000,
    status: "IN_STOCK",
    image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569",
    lastUpdated: "2025-07-10",
  },
  {
    id: 2,
    reference: "STK-002",
    name: "Samsung S24",
    category: "Smartphone",
    quantity: 5,
    minStock: 10,
    supplier: "Samsung Maroc",
    price: 12000,
    status: "LOW_STOCK",
    image: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf",
    lastUpdated: "2025-07-11",
  },
  {
    id: 3,
    reference: "STK-003",
    name: "AirPods Pro",
    category: "Accessories",
    quantity: 0,
    minStock: 8,
    supplier: "Apple Supplier",
    price: 3200,
    status: "OUT_OF_STOCK",
    image: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434",
    lastUpdated: "2025-07-08",
  },
  {
    id: 4,
    reference: "STK-004",
    name: "MacBook Pro M3",
    category: "Laptop",
    quantity: 12,
    minStock: 5,
    supplier: "Apple Supplier",
    price: 28000,
    status: "IN_STOCK",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8",
    lastUpdated: "2025-07-12",
  },
  {
    id: 5,
    reference: "STK-005",
    name: "Sony WH-1000XM5",
    category: "Audio",
    quantity: 3,
    minStock: 5,
    supplier: "Sony Maroc",
    price: 4500,
    status: "LOW_STOCK",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e",
    lastUpdated: "2025-07-13",
  },
];