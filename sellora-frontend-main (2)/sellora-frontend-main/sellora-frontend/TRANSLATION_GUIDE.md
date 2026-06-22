# Translation System Setup - Guide d'utilisation / دليل الاستخدام

## Overview / ملخص

The translation system is now fully set up to support both **French (FR)** and **Arabic (AR)** languages throughout the Sellora project.

---

## 🎯 How to Use Translations in Components / كيفية استخدام الترجمات

### 1. Import the Hook
```tsx
import { useTranslation } from "../../i18n";
```

### 2. Use it in Your Component
```tsx
const MyComponent = () => {
  const { t, language } = useTranslation();

  return (
    <div>
      <h1>{t("dashboard")}</h1>
      <p>{t("welcomeMessage")}</p>
      <button onClick={() => console.log(language)}>
        Current Language: {language}
      </button>
    </div>
  );
};
```

### 3. The `t()` Function
- Takes a translation key as parameter (e.g., `"dashboard"`, `"products"`)
- Returns the translated string for the current language
- Falls back to French if translation is missing

---

## 📝 Adding New Translations

### Step 1: Add to translations.ts
Open [src/translations.ts](src/translations.ts) and add your translation key to both FR and AR objects:

```typescript
export const translations = {
  FR: {
    // ... existing translations
    myNewFeature: "My Feature",
    myNewLabel: "Click here",
  },
  AR: {
    // ... existing translations
    myNewFeature: "ميزتي",
    myNewLabel: "انقر هنا",
  },
};
```

### Step 2: Use in Component
```tsx
const { t } = useTranslation();

return (
  <div>
    <h2>{t("myNewFeature")}</h2>
    <button>{t("myNewLabel")}</button>
  </div>
);
```

---

## 🌐 Language Switching

The language button is already implemented in the **Navbar** component. Clicking it toggles between French and Arabic.

### How it Works:
1. User clicks the language button (🌐 icon)
2. Language state updates in `SettingsContext`
3. Document direction changes (ltr ↔ rtl)
4. All components re-render with new language

### Persisting Language Choice:
Language preference is automatically saved to `localStorage`, so it persists across page reloads.

---

## 🎨 RTL Support for Arabic

When Arabic is selected:
- Document direction is set to `dir="rtl"`
- HTML lang attribute changes to `lang="ar"`
- CSS rules handle RTL layout adjustments
- Sidebar animation reverses direction

---

## 📋 Available Translation Keys

See [src/translations.ts](src/translations.ts) for the complete list of available translation keys.

### Categories:
- **Sidebar**: dashboard, products, clients, suppliers, pos, invoices, devis, returns, stock, users, reports, settings
- **Navbar**: search, notifications, darkMode
- **Dashboard**: welcome, welcomeMessage, totalProducts, sales, lowStock
- **Pages**: productList, clientList, invoiceList, etc.
- **General**: add, edit, delete, save, cancel, confirm, loading, noData

---

## 🔧 Implementation Details

### Files Modified:
1. **src/translations.ts** - Comprehensive translation dictionary
2. **src/i18n/index.ts** - `useTranslation` hook
3. **src/context/SettingsContext.tsx** - Language state with localStorage persistence
4. **src/components/sidebar/Sidebar.tsx** - Uses translation hook
5. **src/components/navbar/Navbar.tsx** - Uses translation hook
6. **src/pages/dashboard/Dashboard.tsx** - Uses translation hook
7. **src/index.css** - RTL support styles

### Key Features:
✅ Type-safe translations (TypeScript support)
✅ Automatic language persistence
✅ RTL layout support
✅ Easy to add new translations
✅ Fallback to French for missing translations
✅ No external i18n library needed (lightweight solution)

---

## 💡 Best Practices

1. **Use translation keys consistently** - Always use the `t()` function instead of hardcoding strings
2. **Group related translations** - Keep translations organized by feature/page
3. **Add comments** - Comment translation keys for complex or context-dependent strings
4. **Translate all user-facing text** - Don't miss navigation labels, buttons, placeholders, etc.
5. **Test both languages** - Always verify translations work properly when switching languages

---

## 🚀 To Add New Pages

When creating a new page, follow this pattern:

```tsx
import { useTranslation } from "../../i18n";
import { useSettings } from "../../context/SettingsContext";

const NewPage = () => {
  const { t } = useTranslation();
  const { darkMode } = useSettings();

  return (
    <div className={darkMode ? "dark" : "light"}>
      <h1>{t("newPageTitle")}</h1>
      <p>{t("newPageDescription")}</p>
    </div>
  );
};

export default NewPage;
```

---

## ✨ Summary

The translation system is now fully functional with:
- ✅ French and Arabic support
- ✅ Language switching via navbar button
- ✅ Automatic persistence in localStorage
- ✅ RTL layout support
- ✅ Type-safe translations
- ✅ Easy to extend with new translations

Happy coding! 🎉

---

*Last Updated: May 30, 2026*
*Translation System Setup Complete*
