import { Outlet } from "react-router-dom";
import Sidebar from "../components/sidebar/Sidebar";
import Navbar from "../components/navbar/Navbar";
import { useSettings } from "../context/SettingsContext";

const MainLayout = () => {
  const { darkMode } = useSettings();

  return (
    <div
      className={`flex min-h-screen ${
        darkMode
          ? "bg-[#081028] text-white"
          : "bg-[#eef4ff] text-[#0f172a]"
      }`}
    >
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default MainLayout;