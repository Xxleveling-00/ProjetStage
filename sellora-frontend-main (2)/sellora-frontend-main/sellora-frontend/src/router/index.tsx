import { createBrowserRouter, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import MainLayout from "../layouts/MainLayout";
import Dashboard from "../pages/dashboard/Dashboard";
import Products from "../pages/products/Products";
import Clients from "../pages/clients/Clients";
import Suppliers from "../pages/suppliers/Suppliers";
import Devis from "../pages/devis/Devis";
import Invoices from "../pages/invoices/Invoices";
import Returns from "../pages/returns/Returns";
import Categories from "../pages/categories/Categories";
import Users from "../pages/users/Users";
import Stock from "../pages/stock/Stock";
import Settings from "../pages/settings/Settings";
import Reports from "../pages/reports/Reports";
import Login from "../pages/auth/Login";
import AchatsPage from "../pages/achats/AchatsPage";
import Ventes from "../pages/ventes/Ventes";
import RolesPermissions from "../pages/roles/RolesPermissions";
import Profile from "../pages/profile/Profile";
import Activity from "../pages/activity/Activity";

// Guard — ila makayinch user, redirect l login
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const router = createBrowserRouter([
  { path: "/login", element: <Login /> },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: "/",           element: <Dashboard /> },
      { path: "/profile",    element: <Profile /> },
      { path: "/activity",   element: <Activity /> },
      { path: "/products",   element: <Products /> },
      { path: "/categories", element: <Categories /> },
      { path: "/clients",    element: <Clients /> },
      { path: "/suppliers",  element: <Suppliers /> },
      { path: "/achats",     element: <AchatsPage /> },
      { path: "/ventes",     element: <Ventes /> },
      { path: "/invoices",   element: <Invoices /> },
      { path: "/devis",      element: <Devis /> },
      { path: "/returns",    element: <Returns /> },
      { path: "/roles",      element: <RolesPermissions /> },
      { path: "/users",      element: <Users /> },
      { path: "/stock",      element: <Stock /> },
      { path: "/settings",   element: <Settings /> },
      { path: "/reports",    element: <Reports /> },
    ],
  },
]);

export { router };
