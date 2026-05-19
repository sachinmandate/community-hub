import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { LogOut, User, Sparkles, Ribbon } from "lucide-react";

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="fixed top-0 left-0 w-full bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-b border-slate-700 px-8 py-4 flex justify-between items-center z-50 shadow-lg">

      <div
        className="flex items-center gap-3 cursor-pointer group"
        onClick={() => navigate("/")}
      >
        <div className="p-2 rounded-lg bg-indigo-500/10 group-hover:bg-indigo-500/20 transition">
          <Ribbon className="text-indigo-400 group-hover:rotate-12 transition-transform duration-300" size={22} />
        </div>

        <span className="font-semibold text-xl text-white tracking-wide">
          CommunityHub
        </span>
      </div>

      <div className="flex items-center gap-8">

        {/* <Link
          to="/contact"
          className="text-slate-300 hover:text-white font-semibold uppercase tracking-widest text-[10px] transition-all relative after:absolute after:left-0 after:bottom-[-4px] after:w-0 after:h-[1px] after:bg-indigo-400 hover:after:w-full after:transition-all"
        >
          Contact Support
        </Link> */}

        {isAuthenticated ? (
          <div className="flex items-center gap-6 border-l pl-8 border-slate-700">

            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg border border-slate-600 flex items-center justify-center bg-slate-800 shadow-inner">
                <User size={16} className="text-indigo-400" />
              </div>

              <div className="hidden sm:block">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">
                  {user.role}
                </p>
                <p className="text-sm font-semibold text-white leading-none">
                  Dashboard
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="p-1 px-4 rounded-lg border border-slate-600 text-slate-300 hover:text-white hover:bg-red-500 hover:border-red-500 transition-all text-xs font-semibold uppercase tracking-wider"
              title="Logout"
            >
              Logout
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="bg-indigo-500 hover:bg-indigo-600 text-white py-2 px-5 rounded-lg text-xs font-semibold uppercase tracking-widest transition-all shadow-md hover:shadow-indigo-500/30"
          >
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;