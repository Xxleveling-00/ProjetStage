import type {
  Supplier,
} from "../types/supplier.types";

export const suppliersData: Supplier[] = [
  {
    id: 1,

    company: "TechNova",

    contactName: "Ahmed Benali",

    email: "contact@technova.com",

    phone: "+212600111111",

    city: "Casablanca",

    products: 45,

    totalAmount: 25000,

    status: "ACTIVE",

    createdAt: "2025-01-12",

    logo:
      "https://i.pravatar.cc/150?img=12",
  },

  {
    id: 2,

    company: "SmartStore",

    contactName: "Sara Alaoui",

    email: "smart@store.com",

    phone: "+212600222222",

    city: "Rabat",

    products: 30,

    totalAmount: 18000,

    status: "ACTIVE",

    createdAt: "2025-02-10",

    logo:
      "https://i.pravatar.cc/150?img=32",
  },

  {
    id: 3,

    company: "DigitalPro",

    contactName: "Youssef Karim",

    email:
      "contact@digitalpro.com",

    phone: "+212600333333",

    city: "Marrakech",

    products: 12,

    totalAmount: 9500,

    status: "INACTIVE",

    createdAt: "2025-03-01",

    logo:
      "https://i.pravatar.cc/150?img=45",
  },
];