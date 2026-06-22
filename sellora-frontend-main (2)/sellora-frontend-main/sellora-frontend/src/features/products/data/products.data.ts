import type {
  Product,
} from "../types/product.types";

export const productsData: Product[] =
  [
    {
      id: 1,
      name: "iPhone 15 Pro",
      category: "Smartphone",
      brand: "Apple",
      image:
  "https://images.unsplash.com/photo-1580910051074-3eb694886505?q=80&w=400",

      quantity: 18,

      price: 18999,

      supplier: "TechNova",

      status: "ACTIVE",

      createdAt: "2025-07-01",
    },

    {
      id: 2,
      name: "AirPods Pro",

      category: "Audio",

      brand: "Apple",

      image:
  "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=400",

      quantity: 4,

      price: 2999,

      supplier: "SmartStore",

      status: "LOW_STOCK",

      createdAt: "2025-07-03",
    },

    {
      id: 3,

      name: "Samsung S24 Ultra",

      category: "Smartphone",

      brand: "Samsung",

      image:
  "https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=400",
      quantity: 0,

      price: 14999,

      supplier: "DigitalPro",

      status: "OUT_OF_STOCK",

      createdAt: "2025-07-05",
    },
  ];