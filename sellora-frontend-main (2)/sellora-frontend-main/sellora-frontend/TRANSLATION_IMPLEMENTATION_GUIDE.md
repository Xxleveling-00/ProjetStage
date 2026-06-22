# 🔄 GUIDE COMPLET - Appliquer les Traductions Partout dans le Projet

## ✅ Ce qui est déjà traduit:
- ✅ Sidebar
- ✅ Navbar  
- ✅ Dashboard
- ✅ Clients (page complète)
- ✅ ClientsStats
- ✅ InvoicesStats
- ✅ translations.ts (150+ clés)
- ✅ SettingsContext (RTL support)

## 📋 Fichiers restants à traduire:

### Pages (src/pages/):
- [ ] products/Products.tsx
- [ ] invoices/Invoices.tsx
- [ ] suppliers/Suppliers.tsx
- [ ] devis/Devis.tsx
- [ ] returns/Returns.tsx
- [ ] stock/Stock.tsx
- [ ] users/Users.tsx
- [ ] reports/Reports.tsx
- [ ] settings/Settings.tsx
- [ ] pos/POS.tsx
- [ ] auth/Login.tsx
- [ ] auth/ForgotPassword.tsx
- [ ] auth/ResetPassword.tsx

### Composants Stats (src/features/*/components/):
- [ ] DevisStats.tsx
- [ ] SuppliersStats.tsx
- [ ] UserStats.tsx

---

## 🎯 Pattern d'Application Uniforme

### 1️⃣ **Au début du fichier, ajouter:**
```tsx
import { useTranslation } from "../../../i18n"; // ou ajuster le chemin
```

### 2️⃣ **Dans le composant, ajouter:**
```tsx
const { t } = useTranslation();
```

### 3️⃣ **Remplacer tous les textes hardcodés:**

#### ❌ Avant:
```tsx
<h1 className="text-4xl font-black text-white">
  Produits
</h1>

<p className="text-gray-400 mt-2">
  Gestion des produits
</p>

<button>
  <Plus size={20} />
  Ajouter produit
</button>

<label>Nom du produit</label>
<label>Catégorie</label>
<button>Modifier</button>
<button>Supprimer</button>
```

#### ✅ Après:
```tsx
<h1 className="text-4xl font-black text-white">
  {t("products")}
</h1>

<p className="text-gray-400 mt-2">
  {t("productsManagement")}
</p>

<button>
  <Plus size={20} />
  {t("addProductBtn")}
</button>

<label>{t("productName")}</label>
<label>{t("productCategory")}</label>
<button>{t("edit")}</button>
<button>{t("delete")}</button>
```

---

## 🔑 Liste des Clés de Traduction par Page

### **Products Page**
- `products` - "Produits"
- `productsManagement` - "Gestion des produits"
- `addProductBtn` - "Ajouter produit"
- `productName` - "Nom du Produit"
- `productCategory` - "Catégorie"
- `productBrand` - "Marque"
- `productQuantity` - "Quantité"
- `productPrice` - "Prix"
- `productSupplier` - "Fournisseur"
- `outOfStock` - "Rupture de stock"
- `lowStockWarning` - "Stock faible"
- `productDeleted` - "Produit supprimé"
- `productAdded` - "Produit ajouté"
- `productModified` - "Produit modifié"
- `fillFields` - "Remplissez les champs"
- `edit` - "Modifier"
- `delete` - "Supprimer"
- `search` - "Rechercher..."

### **Invoices Page**
- `invoices` - "Factures"
- `invoicesManagement` - "Gestion des factures clients"
- `newInvoiceBtn` - "Nouvelle facture"
- `invoiceId` - "ID"
- `invoiceClient` - "Client"
- `invoiceTotal` - "Total"
- `invoiceProducts` - "Produits"
- `invoiceStatus` - "Status"
- `invoiceDeleted` - "Facture supprimée"
- `paid` - "PAYÉE"
- `pending` - "ATTENTE"
- `cancelled` - "ANNULÉE"

### **Suppliers Page**
- `suppliers` - "Fournisseurs"
- `suppliersManagement` - "Gestion des fournisseurs"
- `addSupplierBtn` - "Ajouter fournisseur"
- `supplierName` - "Nom du Fournisseur"
- `supplierContact` - "Contact"
- `supplierEmail` - "Email"
- `supplierPhone` - "Téléphone"
- `supplierCity` - "Ville"
- `supplierDeleted` - "Fournisseur supprimé"

### **Devis Page**
- `devis` - "Devis"
- `devisManagement` - "Gestion des devis"
- `newDevisBtn` - "Nouveau devis"
- `devisClient` - "Client"
- `devisTotal` - "Total"
- `devisProducts` - "Produits"
- `devisStatus` - "Status"
- `devisDeleted` - "Devis supprimé"

### **Stock Page**
- `stock` - "Stock"
- `stockManagement` - "Gestion du stock"
- `stockLevel` - "Niveau de stock"
- `stockQuantity` - "Quantité en stock"
- `criticalStock` - "Stock critique"

### **Users Page**
- `users` - "Utilisateurs"
- `usersManagement` - "Gestion des utilisateurs"
- `addUserBtn` - "Ajouter utilisateur"
- `userName` - "Nom d'utilisateur"
- `userEmail` - "Email"
- `userRole` - "Rôle"
- `userStatus` - "Statut"

### **Settings Page**
- `settingsPage` - "Paramètres"
- `generalConfiguration` - "Configuration générale Sellora"
- `applicationSettings` - "Application"
- `languageLabel` - "Langue"
- `languageDescription` - "Choisissez votre langue préférée"
- `themeLabel` - "Thème"
- `themeDescription` - "Mode sombre activé"
- `notificationsLabel` - "Notifications"
- `notificationsDescription` - "Notifications activées"
- `saveSettings` - "Enregistrer"
- `settingsSaved` - "Paramètres sauvegardés"

### **Auth Pages (Login, Forgot Password, Reset Password)**
- `login` - "Connexion"
- `password` - "Mot de passe"
- `username` - "Nom d'utilisateur"
- `forgotPassword` - "Mot de passe oublié ?"
- `rememberMe` - "Se souvenir de moi"
- `resetPassword` - "Réinitialiser votre mot de passe"
- `enterEmail` - "Entrez votre adresse e-mail"
- `sendResetLink` - "Envoyer le lien de réinitialisation"
- `newPassword` - "Nouveau mot de passe"
- `confirmPassword` - "Confirmez le mot de passe"
- `resetPasswordBtn` - "Réinitialiser le mot de passe"

### **General/Common**
- `action`/`actions` - "Action"/"Actions"
- `add` - "Ajouter"
- `edit` - "Modifier"
- `delete` - "Supprimer"
- `save` - "Enregistrer"
- `cancel` - "Annuler"
- `confirm` - "Confirmer"
- `loading` - "Chargement..."
- `noData` - "Aucune donnée"
- `active` - "ACTIF"
- `inactive` - "INACTIF"
- `search` - "Rechercher..."

---

## 📝 Exemple Complet pour une Page

### Avant:
```tsx
import { useState } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  
  const handleDelete = (id) => {
    toast.success("Produit supprimé");
  };

  return (
    <div className="p-8">
      <div>
        <h1>Produits</h1>
        <p>Gestion des produits</p>
      </div>
      
      <button>
        <Plus /> Ajouter produit
      </button>
      
      <input placeholder="Rechercher..." />
      
      <div>
        <div>Nom</div>
        <div>Catégorie</div>
        <div>Prix</div>
        <div>Actions</div>
      </div>
      
      <button onClick={() => handleDelete(1)}>Supprimer</button>
    </div>
  );
};
```

### Après:
```tsx
import { useState } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { useTranslation } from "../../i18n";
import toast from "react-hot-toast";

const Products = () => {
  const { t } = useTranslation();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  
  const handleDelete = (id) => {
    toast.success(t("productDeleted"));
  };

  return (
    <div className="p-8">
      <div>
        <h1>{t("products")}</h1>
        <p>{t("productsManagement")}</p>
      </div>
      
      <button>
        <Plus /> {t("addProductBtn")}
      </button>
      
      <input placeholder={t("search")} />
      
      <div>
        <div>{t("productName")}</div>
        <div>{t("productCategory")}</div>
        <div>{t("productPrice")}</div>
        <div>{t("actions")}</div>
      </div>
      
      <button onClick={() => handleDelete(1)}>{t("delete")}</button>
    </div>
  );
};
```

---

## 🚀 Ordre Recommandé pour les Traductions

1. **Pages courtes d'abord:**
   - Reports.tsx (rapport)
   - Stock.tsx (stock)
   - POS.tsx (facture simple)

2. **Pages moyennes:**
   - Suppliers.tsx
   - Returns.tsx

3. **Pages complexes:**
   - Products.tsx
   - Invoices.tsx
   - Devis.tsx
   - Users.tsx

4. **Pages d'authentification:**
   - Login.tsx
   - ForgotPassword.tsx
   - ResetPassword.tsx

5. **Pages/Composants spécialisés:**
   - Settings.tsx
   - Stats components

---

## ✨ Remarques Importantes

1. **Toast Notifications** - Utilisent toujours `t()`:
   ```tsx
   toast.success(t("productAdded"));
   toast.error(t("fillFields"));
   ```

2. **Attributs placeholder/title** - Utilisent toujours `t()`:
   ```tsx
   <input placeholder={t("search")} />
   <button title={t("delete")}>...</button>
   ```

3. **Statuts dynamiques** - Utiliser une fonction conditionnelle:
   ```tsx
   {status === "ACTIVE" ? t("active") : t("inactive")}
   ```

4. **Labels de formulaires** - Toujours traduire:
   ```tsx
   <label>{t("productName")}</label>
   <input />
   ```

---

## 🔄 Vérification Finale

Après avoir traduit chaque fichier:
```bash
# Vérifier la compilation
npm run build

# Vérifier qu'il n'y a pas d'erreurs TypeScript
```

✅ **Si tu trouves des clés manquantes**, les ajouter à `translations.ts` en français ET en arabe!

---

*Document créé le 30 mai 2026*
*Traduction complète du projet Sellora en cours...*
