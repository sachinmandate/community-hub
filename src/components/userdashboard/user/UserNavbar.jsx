import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { LogOut, Settings } from "lucide-react";
import NotificationDropdown from "../dashboard/NotificationDropdown";
import { useState } from "react";
import NotificationSettingsModal from "../dashboard/NotificationSettingsModal";

const UserNavbar = () => {
  const [openSettings, setOpenSettings] = useState(false);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div>
      <header className="h-16 px-8 flex items-center justify-between 
      bg-white/5 backdrop-blur-xl border-b border-white/10 
      shadow-lg shadow-black/20">

        {/* Left */}
        <div>
          <h1 className="text-lg font-semibold text-black">
            Welcome back 👋
          </h1>
          <p className="text-xs text-slate-400">
            {/* Role: {user?.role} */}
          </p>
        </div>

        {/* Right */}
        <div className="flex items-center gap-6">
          {/* <button
            onClick={() => setOpenSettings(true)}
            className="text-slate-400 hover:text-indigo-400 transition"
          >
            <Settings size={20} />
          </button> */}
          {/* 🔔 Notification Component */}
          <NotificationDropdown />

          <div className="w-px h-6 bg-white/10"></div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 
          bg-indigo-600/80 hover:bg-indigo-600 
          backdrop-blur-md text-white 
          px-4 py-2 rounded-xl 
          transition-all duration-300 
          shadow-lg shadow-indigo-900/30 
          hover:scale-105"
          >
            <LogOut size={16} />
            Logout
          </button>


        </div>
      </header>

      {/* <NotificationSettingsModal
        open={openSettings}
        onClose={() => setOpenSettings(false)}
      /> */}

    </div>
  );
};

export default UserNavbar;