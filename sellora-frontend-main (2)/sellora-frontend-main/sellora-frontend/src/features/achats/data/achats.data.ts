import type { Achat } from "../types/achat.types";

export const achatsData: Achat[] = [
  {
    id: 1,
    fournisseurId: 1,
    fournisseurName: "TechNova",
    dateAchat: "2025-07-01",
    statut: "RECU",
    total: 56997,
    image: "https://images.unsplash.com/photo-1580910051074-3eb694886505?q=80&w=400",
    items: [
      { id: 1, produitId: 1, produitName: "iPhone 15 Pro", quantite: 3, prixAchat: 18999, sousTotal: 56997 },
    ],
  },
  {
    id: 2,
    fournisseurId: 2,
    fournisseurName: "SmartStore",
    dateAchat: "2025-07-03",
    statut: "EN_ATTENTE",
    total: 8997,
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=400",
    items: [
      { id: 2, produitId: 2, produitName: "AirPods Pro", quantite: 3, prixAchat: 2999, sousTotal: 8997 },
    ],
  },
  {
    id: 3,
    fournisseurId: 3,
    fournisseurName: "DigitalPro",
    dateAchat: "2025-07-05",
    statut: "RECU",
    total: 44997,
    image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=400",
    items: [
      { id: 3, produitId: 3, produitName: "Samsung S24 Ultra", quantite: 3, prixAchat: 14999, sousTotal: 44997 },
    ],
  },
  {
    id: 4,
    fournisseurId: 1,
    fournisseurName: "TechNova",
    dateAchat: "2025-07-08",
    statut: "EN_ATTENTE",
    total: 37998,
    image: "https://images.unsplash.com/photo-1580910051074-3eb694886505?q=80&w=400",
    items: [
      { id: 4, produitId: 1, produitName: "iPhone 15 Pro", quantite: 2, prixAchat: 18999, sousTotal: 37998 },
    ],
  },
];