// import React, { useState } from "react";
// import {
//   Bell,
//   Menu,
//   X,
//   ChevronDown,
//   Search,
// } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import { useAuth } from "../../../context/AuthContext";
// import { motion, AnimatePresence } from "framer-motion";

// const CompanyNavbar = () => {
//   const [isOpen, setIsOpen] = useState(false);
//   const [profileOpen, setProfileOpen] = useState(false);

//   const navigate = useNavigate();
//   const { logout } = useAuth();

//   const userData = JSON.parse(localStorage.getItem("communityHub"));

//   const handleLogout = () => {
//     logout();
//     navigate("/login");
//   };

//   const getInitial = (name = "C") =>
//     name.charAt(0).toUpperCase();

//   return (
//     <nav className="px-6 py-3 backdrop-blur-xl bg-white/5 border-b border-white/10 shadow-[0_0_20px_rgba(139,92,246,0.1)]">

//       <div className="flex items-center justify-between">

//         {/* 🔷 LEFT */}
//         <div className="flex items-center gap-3">

//           <div className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white px-3 py-1 rounded-lg font-bold">
//             Co.
//           </div>

//           <span className="hidden sm:block  font-medium">
//             {userData?.fullName || "Company Panel"}
//           </span>
//         </div>

//         {/* 🔍 CENTER SEARCH */}
//         <div className="hidden md:flex flex-1 justify-center px-6">
//           <div className="flex items-center bg-white/10 border border-white/10 px-4 py-2 rounded-full w-full max-w-lg focus-within:ring-2 focus-within:ring-purple-500 transition">

//             <Search size={18} className="text-gray-400 mr-2" />

//             <input
//               type="text"
//               placeholder="Search jobs, applicants..."
//               className="bg-transparent outline-none w-full text-sm text-white placeholder-gray-400"
//             />
//           </div>
//         </div>

//         {/* 🔔 RIGHT */}
//         <div className="flex items-center gap-4">

//           {/* Notification */}
//           <div className="relative cursor-pointer group">
//             <Bell className="text-gray-400 group-hover:text-white transition" />

//             <span className="absolute -top-1 -right-1 bg-gradient-to-r from-pink-500 to-red-500 text-white text-xs px-1.5 rounded-full shadow">
//               3
//             </span>
//           </div>

//           {/* Profile */}
//           <div className="relative">

//             <div
//               onClick={() => setProfileOpen(!profileOpen)}
//               className="flex items-center gap-2 cursor-pointer"
//             >

//               {/* Avatar */}
//               <div className="w-9 h-9 rounded-full bg-gradient-to-r from-purple-500 to-indigo-500 flex items-center justify-center text-white font-bold">
//                 {getInitial(userData?.fullName)}
//               </div>

//               <ChevronDown size={16} className="text-gray-400" />
//             </div>

//             {/* Dropdown */}
//             <AnimatePresence>
//               {profileOpen && (
//                 <motion.div
//                   initial={{ opacity: 0, y: -10, scale: 0.95 }}
//                   animate={{ opacity: 1, y: 0, scale: 1 }}
//                   exit={{ opacity: 0, y: -10 }}
//                   className="absolute right-0 mt-3 w-44 bg-white/10 backdrop-blur-xl border border-white/10 shadow-xl rounded-xl py-2 z-50"
//                 >
//                   <div
//                     onClick={() => navigate("/company/profile")}
//                     className="px-4 py-2 text-sm  hover:bg-white/10 cursor-pointer"
//                   >
//                     Profile
//                   </div>

//                   <div
//                     onClick={() => navigate("/company/settings")}
//                     className="px-4 py-2 text-sm  hover:bg-white/10 cursor-pointer"
//                   >
//                     Settings
//                   </div>

//                   <div
//                     onClick={handleLogout}
//                     className="px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 cursor-pointer"
//                   >
//                     Logout
//                   </div>
//                 </motion.div>
//               )}
//             </AnimatePresence>
//           </div>

//           {/* Mobile Menu */}
//           <div className="md:hidden text-gray-400">
//             {isOpen ? (
//               <X onClick={() => setIsOpen(false)} className="cursor-pointer" />
//             ) : (
//               <Menu onClick={() => setIsOpen(true)} className="cursor-pointer" />
//             )}
//           </div>
//         </div>
//       </div>

//       {/* 📱 Mobile Search */}
//       {isOpen && (
//         <div className="md:hidden mt-4">
//           <div className="flex items-center bg-white/10 border border-white/10 px-3 py-2 rounded-full">

//             <Search size={18} className="text-gray-400 mr-2" />

//             <input
//               type="text"
//               placeholder="Search..."
//               className="bg-transparent outline-none w-full text-sm text-white placeholder-gray-400"
//             />
//           </div>
//         </div>
//       )}
//     </nav>
//   );
// };

// export default CompanyNavbar;


import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { LogOut, Settings } from "lucide-react";
import NotificationDropdown from "../../userdashboard/dashboard/NotificationDropdown";
import { useState } from "react";
import NotificationSettingsModal from "../../userdashboard/dashboard/NotificationSettingsModal";

const CompanyNavbar = () => {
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
            Role: {user?.role}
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

export default CompanyNavbar;