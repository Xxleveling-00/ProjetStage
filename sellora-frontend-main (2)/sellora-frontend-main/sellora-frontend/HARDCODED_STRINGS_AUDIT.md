# Hardcoded Strings Audit - Translation Needed

## Summary
This document lists all hardcoded strings found in the codebase that need translation. The strings are organized by file and include line numbers, the hardcoded text, and their type.

---

## Pages Directory

### src/pages/dashboard/Dashboard.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 16-22 | "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim" | Day names | chartData |
| 24 | "Smartphones", "Accessoires", "Ordinateurs", "Autres" | Category names | categoryData |
| 31-35 | "Ahmed Benali", "Sara Idrissi", etc. | Client names | recentVentes |
| 32, 34-35 | "COMPLETED", "PENDING", "CANCELLED" | Status labels | recentVentes |
| 32, 34-35 | "Aujourd'hui", "Hier", "22/12" | Date labels | recentVentes |
| 40-42 | "AirPods Pro", "Samsung S24", "Câble USB-C" | Product names | alertes |
| 40-42 | "OUT_OF_STOCK", "LOW_STOCK" | Alert types | alertes |
| 132 | "Bonjour", "Bon après-midi", "Bonsoir" | Greeting messages | dashboard greeting |
| 169 | "Ventes", "Achats" | Chart labels | Custom Tooltip |

### src/pages/users/Users.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 14-19 | "Admin", "Manager", "Caissier", "Stock" | Role labels | roleConfig |
| 95-96 | "Admin", "Manager", "Caissier", "Stock" | Role labels (colors) | roleConfig |
| 166 | "Utilisateurs" | Page title | Header |
| 167 | "Administration des accès Sellora" | Page subtitle | Header |
| 171 | "Ajouter utilisateur" | Button text | Add button |
| 376 | "ACTIF", "INACTIF" | Status options | formData options |
| 188 | Placeholder: "Rechercher par nom, email..." | Search placeholder | Search input |
| 238-245 | "Nom", "Prénom", "Email", "Téléphone", "Mot de passe", "Rôle", "Statut" | Form labels | Modal form |
| Toast messages (91, 101-106, 118, 125) | "Remplissez les champs obligatoires", "Utilisateur supprimé", "Utilisateur modifié ✓", "Utilisateur ajouté ✓" | Success/Error messages | Toast |

### src/pages/roles/RolesPermissions.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 8-21 | "Dashboard", "Produits", "Catégories", "Clients", "Fournisseurs", "Achats", "Ventes", "Factures", "Devis", "Retours", "Stock", "Utilisateurs", "Rôles", "Rapports", "Paramètres" | Permission labels | ALL_PERMISSIONS |
| 8-21 | 📊 📦 🗂️ 👥 🚚 🛍️ 🛒 🧾 📋 ↩️ 🏭 👤 🔐 📈 ⚙️ | Permission icons | ALL_PERMISSIONS |
| 26-30 | "Admin", "Manager", "Caissier", "Stock Manager" | Role labels | roleConfig |
| 123 | "Acteur supprimé" | Toast message | delete toast |
| 130 | "Remplissez les champs obligatoires" | Validation message | form validation |
| 140 | "Acteur modifié ✓" | Success message | edit toast |
| 150 | "Acteur ajouté ✓" | Success message | add toast |

### src/pages/achats/AchatsPage.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 72-85 | "SELLORA", "Bon d'achat", "BON D'ACHAT", "Fournisseur", "PRODUIT", "QTÉ", "PRIX ACHAT", "SOUS-TOTAL", "TOTAL" | PDF labels | exportAchatPDF |
| 83 | "Reçu", "En Attente" | Status PDF labels | PDF export |
| 127 | "Achat ${achat.reference ?? achat.id} exporté en PDF" | Toast message | success toast |
| Placeholder texts | "Rechercher achats..." | Search placeholder | search input |
| Form inputs | "Sélectionnez un fournisseur", "Date d'achat" | Input labels/placeholders | Form |
| Status options | "EN_ATTENTE", "RECU" | Status values | status select |

### src/pages/invoices/Invoices.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 39-51 | "SELLORA", "FACTURE", "CLIENT", "DESCRIPTION", "QUANTITÉ", "PRIX UNITAIRE", "MONTANT" | PDF labels | exportInvoicePDF |
| 39 | "Gestion de stock intelligente" | Tagline | PDF header |

### src/pages/ventes/Ventes.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 24-36 | "SELLORA", "Bon de vente", "BON DE VENTE", "CLIENT", "PRODUIT", "QTÉ", "PRIX UNIT.", "SOUS-TOTAL" | PDF labels | exportVentePDF |

### src/pages/devis/Devis.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 60-90 | "Devis", "Référence", "Client", "Date", "Statut", "Produit", "Quantité", "Prix Unitaire", "Sous-Total" | PDF/HTML export labels | handleExportPDF |
| 69 | "Approuvé", "En Attente", "Refusé" | Status labels | PDF HTML |
| 55 | "Devis supprimé" | Toast message | delete toast |

### src/pages/clients/Clients.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 81 | "Clients" | Page title | Header |
| 82 | "Gestion de la clientèle Sellora" | Page subtitle | Header |
| 92 | "Ajouter client" | Button text | Add button |
| 102 | "Rechercher par nom, email, téléphone ou ville..." | Search placeholder | Search input |
| 120-127 | "Client", "Téléphone", "Email", "Ville", "Adresse", "Statut", "Actions" | Table headers | Table |
| 71 | "Client supprimé" | Toast message | delete toast |
| 78 | "Remplissez les champs obligatoires" | Validation message | form validation |
| 89 | "Client modifié ✓" | Success message | edit toast |
| 98 | "Client ajouté ✓" | Success message | add toast |

### src/pages/suppliers/Suppliers.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 85 | "Fournisseurs" | Page title | Header |
| 86 | "Gestion des fournisseurs" | Page subtitle | Header |
| 94 | "Ajouter fournisseur" | Button text | Add button |
| 63 | "Fournisseur supprimé" | Toast message | delete toast |
| 78 | "Remplissez les champs obligatoires" | Validation message | form validation |
| 90 | "Fournisseur modifié" | Success message | edit toast |
| 99 | "Fournisseur ajouté" | Success message | add toast |

### src/pages/products/Products.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 74 | "Produit supprimé" | Toast message | delete toast |
| 79 | "Remplissez les champs obligatoires" | Validation message | form validation |
| 90 | "Produit modifié" | Success message | edit toast |
| 105 | "Produit ajouté" | Success message | add toast |

### src/pages/categories/Categories.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 83 | "Catégories" | Page title | Header |
| 84 | "Gestion des catégories" | Page subtitle | Header |
| 95 | "Ajouter catégorie" | Button text | Add button |
| 103-115 | "Total catégories", "Catégories parentes", "Sous-catégories", "Dernière ajoutée" | Stat card labels | Stats |

### src/pages/stock/Stock.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 34-36 | "En stock", "Stock bas", "Rupture" | Stock status labels | statusConfig |
| 99 | "Produit supprimé" | Toast message | delete toast |
| 116 | "Remplissez les champs obligatoires" | Validation message | form validation |
| 128 | "Produit modifié ✓" | Success message | edit toast |
| 120-127 | "Produit", "Catégorie", "Quantité", "Stock Min", "Fournisseur", "Prix Unitaire" | Table headers | Table |

### src/pages/returns/Returns.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 135 | "Retours" | Page title | Header |
| 136 | "Gestion des retours & remboursements" | Page subtitle | Header |
| 142 | "Nouveau retour" | Button text | Add button |
| 28 | "Retour supprimé" | Toast message | delete toast |
| 37 | "Remplissez les champs obligatoires" | Validation message | form validation |
| 43-44 | "Retour approuvé ✓", "Retour refusé" | Toast messages | status change |

### src/pages/reports/Reports.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 17 | "Revenus", "Dépenses", "Profit", "Retours" | Pie chart labels | pieData |
| 82 | "Revenu Total", "Profit Net", "Commandes", "Clients actifs", "Revenu moy/mois", "Croissance", "Total Retours" | PDF report labels | PDF export |
| 97 | "Rapport Sellora" | PDF title | PDF header |
| 103 | "Détail mensuel" | PDF section title | PDF export |
| 111 | "Mois", "Revenus (DH)", "Dépenses (DH)", "Profit (DH)", "Commandes", "Clients", "Retours" | PDF table headers | PDF export |
| 165 | "Erreur export PDF:" | Error message | console.error |
| 188 | "Export en cours..." | Loading text | export button |
| 188 | "Exporter PDF" | Button text | export button |

### src/pages/settings/Settings.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 137 | "Paramètres sauvegardés" | Success message | save toast |
| 140 | "Entrez un nouveau mot de passe" | Validation message | form validation |
| 141 | "Les mots de passe ne correspondent pas" | Validation message | password match |
| 142 | "Minimum 6 caractères" | Validation message | password length |
| 143 | "Mot de passe modifié" | Success message | password change |
| 180-182 | "Général", "Sécurité", "Apparence", "Utilisateurs" | Tab labels | settings tabs |
| 147 | "Utilisateur supprimé" | Toast message | user delete |
| 159 | "Remplissez les champs obligatoires" | Validation message | form validation |
| 168 | "Utilisateur modifié ✓" | Success message | user edit |
| 178 | "Utilisateur ajouté ✓" | Success message | user add |

### src/pages/profile/Profile.tsx

No significant hardcoded strings (mostly using auth context)

### src/pages/activity/Activity.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 4-10 | "Nouvelle vente créée", "Produit ajouté", "Nouveau client enregistré", "Facture générée", "Retour produit", "Stock mis à jour" | Activity labels | activities |
| 4-10 | "Vente #1005 — Karim Ziani", etc. | Activity details | activities |
| 4-10 | "Il y a 5 min", "Il y a 20 min", "Il y a 1h", "Il y a 2h", "Il y a 3h", "Hier" | Time labels | activities |
| 18 | "Activité récente" | Page title | Header |
| 19 | "Historique des dernières actions" | Page subtitle | Header |

### src/pages/auth/Login.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 24 | "Remplissez tous les champs" (FR), "املأ جميع الحقول" (AR) | Validation message | form validation |
| 32 | "Connexion réussie ✓" (FR), "تم تسجيل الدخول ✓" (AR) | Success message | login success |
| 35 | "Email ou mot de passe incorrect" (FR), "البريد أو كلمة المرور خاطئة" (AR) | Error message | login error |
| 65 | "Gestion de stock intelligente" | Tagline | Logo section |
| 113-114 | "Email", "Mot de passe" | Form labels | Form |

---

## Components Directory

### src/components/navbar/Navbar.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 114 | "Notifications" | Modal title | Notifications dropdown |
| 115 | "Nouveau produit ajouté", "Stock faible détecté", "Nouvelle facture créée" | Notification messages | Notification list |

### src/components/sidebar/Sidebar.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| **✓ Already using `t()` function** | All menu items use translation keys | Menu labels | Navigation |
| 28-122 | Using translationKey: "dashboard", etc. | Translation keys | Proper implementation |

### src/components/ProfileDropdown.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| 97-99 | "Produits", "Clients", "Ventes" | Stat labels | Stats grid |
| 107-113 | "Mon profil", "Paramètres", "Activité récente" | Menu labels | Dropdown menu |
| 119 | "Déconnexion" | Button text | Logout button |

### src/components/achats/AchatForm.jsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| Very basic component - mostly form state handling | No significant hardcoded strings | - | - |

### src/components/achats/AchatTable.jsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| Very basic component - mostly mapping data | No significant hardcoded strings | - | - |

---

## Features Directory (Stats Components)

### src/features/invoices/components/InvoicesStats.tsx
### src/features/clients/components/ClientsStats.tsx
### src/features/devis/components/DevisStats.tsx
### src/features/suppliers/components/SuppliersStats.tsx
### src/features/ventes/components/VentesStats.tsx
### src/features/users/components/UserStats.tsx

| Line | Hardcoded Text | Type | Note |
|------|---|---|---|
| Various | All stat labels and values in French | Stat labels | Stats components |
| Should check individual files | May have hardcoded labels | - | Need individual review |

---

## Summary by Type

### Toast Messages (Total: ~30+)
- Success messages: "✓" indicator with past participles
- Error/Validation messages: "Remplissez les champs obligatoires"
- Delete messages: "[Entity] supprimé"
- Add/Edit messages: "[Entity] ajouté ✓", "[Entity] modifié ✓"

### Form Labels & Placeholders (Total: ~40+)
- Field labels: "Email", "Mot de passe", "Nom", "Prénom", etc.
- Placeholders: "Rechercher...", search prompts
- Status options: "ACTIF", "INACTIF", "EN_ATTENTE", "RECU", etc.

### UI Labels (Total: ~50+)
- Page titles: "Utilisateurs", "Clients", "Produits", etc.
- Page subtitles: "Gestion de..." descriptions
- Button text: "Ajouter...", "Exporter PDF", etc.
- Table headers: Column names
- Menu items: Already translated via translation keys in Sidebar

### PDF Export Labels (Total: ~40+)
- PDF headers and footers
- Table column names
- Status labels
- Report section titles

### Status & Type Labels (Total: ~15+)
- "COMPLETED", "PENDING", "CANCELLED"
- "ACTIVE", "INACTIVE"
- "OUT_OF_STOCK", "LOW_STOCK", "IN_STOCK"
- Role names: "ADMIN", "MANAGER", "CAISSIER", "STOCK_MANAGER"

### Data Labels (Total: ~30+)
- Day names: "Lun", "Mar", etc.
- Month names in reports
- Category names
- Client/Supplier names (mock data)

### Components WITHOUT useTranslation Hook

| File | Status |
|------|--------|
| src/pages/users/Users.tsx | ❌ Missing |
| src/pages/roles/RolesPermissions.tsx | ❌ Missing |
| src/pages/achats/AchatsPage.tsx | ❌ Missing |
| src/pages/invoices/Invoices.tsx | ❌ Missing |
| src/pages/ventes/Ventes.tsx | ❌ Missing |
| src/pages/devis/Devis.tsx | ❌ Missing |
| src/pages/clients/Clients.tsx | ❌ Missing |
| src/pages/suppliers/Suppliers.tsx | ❌ Missing |
| src/pages/products/Products.tsx | ❌ Missing |
| src/pages/categories/Categories.tsx | ❌ Missing |
| src/pages/stock/Stock.tsx | ❌ Missing |
| src/pages/returns/Returns.tsx | ❌ Missing |
| src/pages/settings/Settings.tsx | ❌ Missing |
| src/pages/reports/Reports.tsx | ❌ Missing |
| src/pages/profile/Profile.tsx | ❌ Missing |
| src/pages/activity/Activity.tsx | ❌ Missing |
| src/components/navbar/Navbar.tsx | ✓ Has it |
| src/components/sidebar/Sidebar.tsx | ✓ Has it |
| src/components/ProfileDropdown.tsx | ❌ Missing |

---

## Recommendations

### Priority 1 - Most Impactful (Visible to Users)
1. **Toast/Notification Messages**: ~30 instances - High user visibility
2. **Form Labels & Placeholders**: ~40 instances - Core functionality
3. **Page Titles & Headers**: ~20 instances - Navigation/context
4. **Status Labels**: ~15 instances - Data representation

### Priority 2 - Important (Functional)
5. **Button Text**: ~15 instances - User actions
6. **Table Headers**: ~20 instances - Data presentation
7. **Modal Titles**: ~10 instances - User dialogs

### Priority 3 - Secondary (Reference)
8. **PDF Export Labels**: ~40 instances - Generated documents
9. **Menu/Navigation**: Already mostly translated via keys
10. **Mock Data Labels**: ~30 instances - Sample data

### Total Estimated Hardcoded Strings: **250+**
- French strings (primary): ~245
- Arabic strings (minimal): ~5 (only in Login page)
- Status constants: ~15
- Mock data: ~30

---

## Translation Files to Update/Create

1. **src/i18n/index.ts** - Main translation file
2. Need to add keys for:
   - All toast messages
   - All form labels
   - All page titles
   - All button text
   - All status labels
   - All table headers
   - PDF labels
   - Notification messages
   - Activity labels

---

## Next Steps

1. Add `useTranslation()` hook to all pages (15 files)
2. Extract hardcoded strings into translation keys
3. Update translation files with new keys
4. Replace string literals with `t('key')` calls
5. Test translations in multiple languages
