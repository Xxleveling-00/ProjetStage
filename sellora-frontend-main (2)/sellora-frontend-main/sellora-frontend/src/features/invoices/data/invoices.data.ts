import type {
  Invoice,
} from "../types/invoice.types";

export const invoicesData: Invoice[] = [
  {
    id: 1001,
    client: "Ahmed Benali",
    total: 4200,
    date: "2025-07-20",
    status: "PAID",
    products: 4,
  },

  {
    id: 1002,
    client: "Sara Tech",
    total: 1850,
    date: "2025-07-19",
    status: "PENDING",
    products: 2,
  },

  {
    id: 1003,
    client: "Yassine Shop",
    total: 990,
    date: "2025-07-18",
    status: "CANCELLED",
    products: 1,
  },
];