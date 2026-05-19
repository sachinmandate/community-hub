import { NavLink } from "react-router-dom";
import {
  Home,
  User,
  Code2,
  Users,
  Briefcase,
  BookOpen,
} from "lucide-react";

const UserSidebar = () => {

  const menuItemClass = ({ isActive }) =>
    `relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
    ${isActive
      ? "bg-indigo-600 text-white shadow-md"
      : "text-slate-300 hover:bg-slate-800 hover:text-white"
    }`;

  return (
    <aside className="w-64 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800 text-white flex flex-col min-h-screen border-r border-slate-800">

      {/* 🔷 Logo */}
      <div className="h-16 flex items-center px-6 border-b border-slate-800">
        <h1 className="text-xl font-bold tracking-wide bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
          CommunityHub
        </h1>
      </div>

      {/* 🔗 Navigation */}
      <nav className="flex-1 p-4 space-y-2">

        <NavLink to="/user/dashboard" end className={menuItemClass}>
          {({ isActive }) => (
            <>
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-1 bg-white rounded-r-lg"></span>
              )}
              <Home size={18} />
              Dashboard
            </>
          )}
        </NavLink>

        <NavLink to="/user/dashboard/post" className={menuItemClass}>
          {({ isActive }) => (
            <>
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-1 bg-white rounded-r-lg"></span>
              )}
              <Users size={18} />
              Posts
            </>
          )}
        </NavLink>

        <NavLink to="/user/dashboard/profile" className={menuItemClass}>
          {({ isActive }) => (
            <>
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-1 bg-white rounded-r-lg"></span>
              )}
              <User size={18} />
              Profile
            </>
          )}
        </NavLink>

        <NavLink to="/user/dashboard/skills" className={menuItemClass}>
          {({ isActive }) => (
            <>
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-1 bg-white rounded-r-lg"></span>
              )}
              <Code2 size={18} />
              Skills
            </>
          )}
        </NavLink>

        <NavLink to="/user/dashboard/myfriends" className={menuItemClass}>
          {({ isActive }) => (
            <>
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-1 bg-white rounded-r-lg"></span>
              )}
              <Users size={18} />
              My Friends
            </>
          )}
        </NavLink>

        <NavLink to="/user/dashboard/applyjob" className={menuItemClass}>
          {({ isActive }) => (
            <>
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-1 bg-white rounded-r-lg"></span>
              )}
              <Briefcase size={18} />
              Jobs
            </>
          )}
        </NavLink>

        <NavLink to="/user/dashboard/courses" className={menuItemClass}>
          {({ isActive }) => (
            <>
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-1 bg-white rounded-r-lg"></span>
              )}
              <BookOpen size={18} />
              Courses
            </>
          )}
        </NavLink>

        <NavLink to="/user/dashboard/message" className={menuItemClass}>
          {({ isActive }) => (
            <>
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-1 bg-white rounded-r-lg"></span>
              )}
              <BookOpen size={18} />
              Messages
            </>
          )}
        </NavLink>

        <NavLink to="/user/dashboard/studentexam" className={menuItemClass}>
          {({ isActive }) => (
            <>
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-1 bg-white rounded-r-lg"></span>
              )}
              <BookOpen size={18} />
              Exam
            </>
          )}
        </NavLink>
      </nav>

      {/* 👤 Bottom Profile */}
      <div className="p-4 border-t border-slate-800">
        {(() => {
          const userData = JSON.parse(
            localStorage.getItem("communityHub")
          );

          const fullName = userData?.fullName || "User";
          const firstLetter = fullName.charAt(0).toUpperCase();

          return (
            <div className="flex items-center gap-3 bg-slate-800/60 rounded-xl p-3">
              <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-white">
                {firstLetter}
              </div>

              <div className="overflow-hidden">
                <p className="text-sm font-medium text-white truncate">
                  {fullName}
                </p>
                <p className="text-xs text-slate-400">Active</p>
              </div>
            </div>
          );
        })()}
      </div>

    </aside>
  );
};

export default UserSidebar;