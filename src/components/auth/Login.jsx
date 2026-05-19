import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import Navbar from "../layout/Navbar";
import { makeRequest } from "../../axios";
import { useAuth } from "../../context/AuthContext";
import { motion } from "framer-motion";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setLoading(true);

    try {
      const res = await makeRequest.post("/auth/login", {
        email,
        password,
      });

      const data = res.data;

      if (data.status === "SUCCESS") {
        login(data);

        if (data.role === "USER") {
          navigate("/user/dashboard");
        } else if (data.role === "COMPANY") {
          navigate("/company/dashboard");
        } else {
          navigate("/");
        }
      } else {
        setErrorMessage(data.message || "Login failed.");
      }
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || "Invalid credentials"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      {/* 🌌 Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] overflow-hidden">

        {/* 🔮 Floating Bubbles */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(30)].map((_, i) => {
            const size = Math.random() * 50 + 20;
            const duration = Math.random() * 20 + 15;

            return (
              <motion.div
                key={i}
                className="absolute rounded-full bg-gradient-to-br from-purple-500/30 to-indigo-500/30 backdrop-blur-md"
                style={{
                  width: size,
                  height: size,
                  left: `${Math.random() * 100}%`,
                  bottom: `-100px`,
                }}
                animate={{
                  y: ["0%", "-130vh"],
                  x: [0, Math.random() * 80 - 40],
                  opacity: [0, 0.8, 0.6, 0],
                  scale: [0.8, 1.2, 1],
                }}
                transition={{
                  duration,
                  repeat: Infinity,
                  ease: "linear",
                  delay: Math.random() * 5,
                }}
              />
            );
          })}
        </div>

        {/* 💎 Login Card */}
        <div className="flex justify-center items-start min-h-screen pt-24 px-4">
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="w-full max-w-md bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-[0_0_60px_rgba(139,92,246,0.25)] p-8 text-white"
          >

            {/* Header */}
            <div className="text-center mb-8">
              <h2 className="text-3xl font-semibold bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">
                Welcome Back 👋
              </h2>
              <p className="text-sm text-gray-400 mt-2">
                Login to your CommunityHub account
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">

              {/* Error */}
              {errorMessage && (
                <div className="bg-red-500/10 border border-red-500 text-red-400 text-sm p-3 rounded-xl">
                  {errorMessage}
                </div>
              )}

              {/* Email */}
              <input
                type="email"
                placeholder="Email address"
                className="input-dark"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              {/* Password */}
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  className="input-dark pr-12"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl font-semibold bg-gradient-to-r from-purple-500 to-indigo-500 hover:opacity-90 transition shadow-lg"
              >
                {loading ? "Logging in..." : "Login"}
              </button>

              {/* Divider */}
              <div className="text-center text-gray-500 text-sm">or</div>

              {/* Google */}
              <button
                type="button"
                onClick={() => {
                  window.location.href =
                    "https://communityhub.duckdns.org/api/login/oauth2/code/google";
                }}
                className="w-full bg-white/10 border border-white/20 py-3 rounded-xl flex items-center justify-center gap-3 hover:bg-white/20 transition"
              >
                <img
                  src="https://www.google.com/favicon.ico"
                  className="w-4 h-4"
                  alt="Google"
                />
                Continue with Google
              </button>

              {/* Register */}
              <p className="text-center text-sm text-gray-400 pt-4">
                Don’t have an account?{" "}
                <Link
                  to="/register"
                  className="text-indigo-400 hover:underline"
                >
                  Sign up
                </Link>
              </p>

            </form>
          </motion.div>
        </div>
      </div>

      {/* 🎨 Input Style */}
      <style jsx>{`
        .input-dark {
          width: 100%;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 0.75rem;
          padding: 0.75rem 1rem;
          color: white;
          outline: none;
          transition: 0.3s;
        }
        .input-dark::placeholder {
          color: #9ca3af;
        }
        .input-dark:focus {
          border-color: #8b5cf6;
          box-shadow: 0 0 0 2px rgba(139, 92, 246, 0.3);
        }
      `}</style>
    </>
  );
};

export default Login;