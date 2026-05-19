import React, { useState } from "react";
import {
  LayoutDashboard,
  Briefcase,
  Users,
  LogOut,
  ChevronLeft,
  ChevronRight,
  FileText,
  CheckCircle,
  BookOpen,
  ClipboardList,
  Trophy,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";

const CompanySidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [active, setActive] = useState("Dashboard");

  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuItems = [
    {
      name: "Dashboard",
      path: "/company/dashboard",
      icon: <LayoutDashboard size={18} />,
    },
    {
      name: "Jobs",
      path: "/company/postjob",
      icon: <Briefcase size={18} />,
    },
    {
      name: "Applicants",
      path: "/company/applicants",
      icon: <Users size={18} />,
    },
    {
      name: "Application Details",
      path: "/company/applicationdetails",
      icon: <FileText size={18} />,
    },
    {
      name: "Selection",
      path: "/company/selection",
      icon: <CheckCircle size={18} />,
    },
    {
      name: "Courses",
      path: "/company/courses",
      icon: <BookOpen size={18} />,
    },
    {
      name: "Exams",
      path: "/company/exams",
      icon: <ClipboardList size={18} />,
    },
    {
      name: "Leaderboard",
      path: "/company/leaderboard",
      icon: <Trophy size={18} />,
    },
  ];

  return (
    <div
      className={`h-screen flex flex-col justify-between transition-all duration-300
      ${collapsed ? "w-20" : "w-64"}
      bg-gradient-to-b from-[#0f0c29] via-[#302b63] to-[#24243e]
      border-r border-white/10 shadow-[0_0_30px_rgba(139,92,246,0.15)]`}
    >

      {/* 🔝 Top */}
      <div>

        {/* Logo */}
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          {!collapsed && (
            <h1 className="text-lg font-bold bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">
              Company
            </h1>
          )}

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-gray-400 hover:text-white transition"
          >
            {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>
        </div>

        {/* Menu */}
        <div className="mt-4 flex flex-col gap-2 px-2">

          {menuItems.map((item) => {
            const isActive = active === item.name;

            return (
              <div
                key={item.name}
                onClick={() => {
                  setActive(item.name);
                  navigate(item.path);
                }}
                className={`relative flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200
                ${isActive
                    ? "bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow-lg"
                    : "text-gray-400 hover:bg-white/10 hover:text-white"
                  }`}
              >

                {/* Active Indicator */}
                {isActive && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 bg-white rounded-r-lg"></span>
                )}

                {item.icon}

                {!collapsed && (
                  <span className="text-sm font-medium">
                    {item.name}
                  </span>
                )}
              </div>
            );
          })}

        </div>
      </div>

      {/* 🔻 Bottom */}
      <div className="p-3 border-t border-white/10">

        <div
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 cursor-pointer transition"
        >
          <LogOut size={18} />
          {!collapsed && <span className="text-sm">Logout</span>}
        </div>

      </div>
    </div>
  );
};

export default CompanySidebar;