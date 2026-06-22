# Sellora Backend — ASP.NET Core 8 Web API

Backend complet pour l'application **Sellora** (SaaS de gestion commerciale).

---

## 📁 Structure du projet

```
SelloraAPI/
├── Controllers/       → Tous les endpoints API
├── Services/          → Logique métier (Auth, Client, Produit, Vente...)
├── Models/            → Entités EF Core (User, Product, Vente...)
├── DTOs/              → Request / Response objects
├── Data/
│   ├── AppDbContext.cs → Configuration EF Core
│   └── DbSeeder.cs    → Données initiales (admin + exemples)
├── Program.cs         → Configuration principale (JWT, CORS, DI)
└── appsettings.json   → Connection string + JWT config
```

---

## 🚀 Setup (étapes)

### 1. Prérequis
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8)
- SQL Server (ou SQL Server Express / LocalDB)
- Visual Studio 2022 ou VS Code

### 2. Configurer la base de données
Dans `appsettings.json`, modifier la connection string :
```json
"DefaultConnection": "Server=localhost;Database=SelloraDB;Trusted_Connection=True;TrustServerCertificate=True;"
```
> Si vous utilisez SQL Server Express : `Server=localhost\\SQLEXPRESS;...`

### 3. Installer les packages
```bash
cd SelloraAPI
dotnet restore
```

### 4. Créer la migration et la base de données
```bash
dotnet ef migrations add InitialCreate
dotnet ef database update
```

### 5. Lancer le projet
```bash
dotnet run
```

Le serveur démarre sur `https://localhost:7000` (ou le port indiqué).

### 6. Swagger UI
Ouvrir dans le navigateur : `https://localhost:7000/swagger`

---

## 🔐 Comptes par défaut (seed)

| Email                   | Mot de passe  | Rôle    |
|-------------------------|---------------|---------|
| admin@sellora.com       | admin123      | ADMIN   |
| manager@sellora.com     | manager123    | MANAGER |
| caissier@sellora.com    | caissier123   | CAISSIER|

---

## 📡 Endpoints API

### Auth
| Method | Route                      | Description         |
|--------|----------------------------|---------------------|
| POST   | /api/auth/login            | Login → JWT token   |
| POST   | /api/auth/forgot-password  | Demander un code    |
| POST   | /api/auth/verify-code      | Vérifier le code    |
| POST   | /api/auth/reset-password   | Reset mot de passe  |
| GET    | /api/auth/me               | Profil courant      |

### Ressources (toutes protégées par JWT)
| Route             | GET | POST | PUT/{id} | DELETE/{id} |
|-------------------|-----|------|----------|-------------|
| /api/clients      | ✅  | ✅   | ✅       | ✅          |
| /api/products     | ✅  | ✅   | ✅       | ✅          |
| /api/suppliers    | ✅  | ✅   | ✅       | ✅          |
| /api/categories   | ✅  | ✅   | ✅       | ✅          |
| /api/users        | ✅  | ✅   | ✅       | ✅ (ADMIN)  |
| /api/achats       | ✅  | ✅   | —        | ✅          |
| /api/ventes       | ✅  | ✅   | —        | ✅          |
| /api/invoices     | ✅  | —    | —        | —           |
| /api/devis        | ✅  | ✅   | —        | ✅          |
| /api/returns      | ✅  | ✅   | —        | ✅          |
| /api/stock        | ✅  | —    | —        | —           |
| /api/reports/dashboard | ✅ | — | —       | —           |
| /api/reports/sales?year=2025 | ✅ | — | —  | —           |
| /api/activity     | ✅  | —    | —        | —           |

### Actions spéciales
| Method | Route                        | Description              |
|--------|------------------------------|--------------------------|
| PATCH  | /api/achats/{id}/statut      | EN_ATTENTE → RECU        |
| PATCH  | /api/ventes/{id}/statut      | PENDING/COMPLETED/CANCELLED |
| PATCH  | /api/invoices/{id}/status    | PAID/PENDING/CANCELLED   |
| PATCH  | /api/devis/{id}/status       | PENDING/APPROVED/REJECTED|
| PATCH  | /api/returns/{id}/status     | PENDING/APPROVED/REFUSED |
| POST   | /api/stock/adjust            | Ajuster stock manuellement|

---

## 🔗 Connexion avec le Frontend React

Dans le frontend, modifier `src/services/api.ts` :

```typescript
const API_BASE = "https://localhost:7000/api";

// Après login, stocker le token:
localStorage.setItem("token", response.token);

// Sur chaque requête, ajouter le header:
headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
```

---

## 💡 Notes importantes

- **Stock auto** : quand un Achat passe à `RECU`, le stock des produits augmente automatiquement.
- **Stock auto** : quand une Vente est créée, le stock diminue automatiquement.
- **Invoice auto** : chaque Vente crée automatiquement une Invoice.
- **Return** : quand un Return est `APPROVED`, le stock est restauré.
- **Roles** : seul `ADMIN` peut gérer les utilisateurs.
