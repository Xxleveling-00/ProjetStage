import type { Vente } from "../types/vente.types";

export const ventesData: Vente[] = [
  {
    id: 1001,
    client_id: 1,
    client_name: "Ahmed Benali",
    user_id: 1,
    date_vente: "2024-12-01 10:30:00",
    total: 4500,
    statut: "COMPLETED",
    res: 500,
    items: [
      { id: 1, vente_id: 1001, produit_id: 1, produit_name: "iPhone 15", quantite: 1, prix_unitaire: 4000, sous_total: 4000 },
      { id: 2, vente_id: 1001, produit_id: 5, produit_name: "Coque protection", quantite: 2, prix_unitaire: 250, sous_total: 500 },
    ],
  },
  {
    id: 1002,
    client_id: 2,
    client_name: "Sara Idrissi",
    user_id: 1,
    date_vente: "2024-12-03 14:00:00",
    total: 8200,
    statut: "COMPLETED",
    res: 200,
    items: [
      { id: 3, vente_id: 1002, produit_id: 2, produit_name: "Samsung S24", quantite: 2, prix_unitaire: 3800, sous_total: 7600 },
      { id: 4, vente_id: 1002, produit_id: 6, produit_name: "Chargeur rapide", quantite: 2, prix_unitaire: 300, sous_total: 600 },
    ],
  },
  {
    id: 1003,
    client_id: 3,
    client_name: "Youssef Tahiri",
    user_id: 2,
    date_vente: "2024-12-05 09:15:00",
    total: 1200,
    statut: "PENDING",
    res: 0,
    items: [
      { id: 5, vente_id: 1003, produit_id: 3, produit_name: "Écouteurs Bluetooth", quantite: 3, prix_unitaire: 400, sous_total: 1200 },
    ],
  },
  {
    id: 1004,
    client_id: 4,
    client_name: "Fatima Ouali",
    user_id: 1,
    date_vente: "2024-12-07 11:45:00",
    total: 650,
    statut: "CANCELLED",
    res: 650,
    items: [
      { id: 6, vente_id: 1004, produit_id: 7, produit_name: "Support voiture", quantite: 1, prix_unitaire: 350, sous_total: 350 },
      { id: 7, vente_id: 1004, produit_id: 8, produit_name: "Câble USB-C", quantite: 3, prix_unitaire: 100, sous_total: 300 },
    ],
  },
  {
    id: 1005,
    client_id: 5,
    client_name: "Karim Ziani",
    user_id: 2,
    date_vente: "2024-12-10 16:20:00",
    total: 12000,
    statut: "COMPLETED",
    res: 0,
    items: [
      { id: 8, vente_id: 1005, produit_id: 4, produit_name: "MacBook Air M2", quantite: 1, prix_unitaire: 12000, sous_total: 12000 },
    ],
  },
];