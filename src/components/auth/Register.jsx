import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../layout/Navbar";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Building2,
} from "lucide-react";
import { makeRequest } from "../../axios";
import { motion } from "framer-motion";

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "USER",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await makeRequest.post("/auth/register", {
        fullName: `${formData.firstName} ${formData.lastName}`,
        email: formData.email,
        password: formData.password,
        role: formData.role,
      });

      navigate("/login");
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      {/* 🌌 Background */}
      <div className="min-h-screen bg-gradient-to-br from-[#0f0c29] via-[#302b63] to-[#24243e] overflow-y-auto relative">

        {/* 🔮 Floating Bubbles */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(35)].map((_, i) => {
            const size = Math.random() * 60 + 20;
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

        {/* 💎 Glass Card */}
        <div className="flex justify-center items-start min-h-screen pt-24 pb-10 px-4 sm:px-6">          <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-xl bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-[0_0_60px_rgba(139,92,246,0.25)] p-5 sm:p-8 text-white my-4"        >

          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-semibold bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent">
              Create Account
            </h1>
            <p className="text-sm text-gray-400 mt-2">
              Join CommunityHub and connect with amazing people
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-5">

            {errorMessage && (
              <div className="bg-red-500/10 border border-red-500 text-red-400 text-sm p-3 rounded-xl">
                {errorMessage}
              </div>
            )}

            {/* Role */}
            <div>
              <label className="text-sm text-gray-400">Register As</label>
              <div className="flex bg-white/10 rounded-xl p-1 mt-2">

                {["USER", "COMPANY"].map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({ ...prev, role }))
                    }
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${formData.role === role
                      ? "bg-gradient-to-r from-purple-500 to-indigo-500 text-white shadow"
                      : "text-gray-400 hover:text-white"
                      }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            {/* Name */}
            <div className="grid sm:grid-cols-2 gap-4">
              <input
                name="firstName"
                placeholder="First Name"
                value={formData.firstName}
                onChange={handleChange}
                className="input-dark"
                required
              />
              <input
                name="lastName"
                placeholder="Last Name"
                value={formData.lastName}
                onChange={handleChange}
                className="input-dark"
                required
              />
            </div>

            {/* Email */}
            <input
              name="email"
              type="email"
              placeholder="Email address"
              value={formData.email}
              onChange={handleChange}
              className="input-dark"
              required
            />

            {/* Password */}
            <div className="relative">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                className="input-dark pr-12"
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

            {/* Confirm */}
            <div className="relative">
              <input
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="input-dark pr-12"
                required
              />
              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-semibold bg-gradient-to-r from-purple-500 to-indigo-500 hover:opacity-90 transition shadow-lg"
            >
              {loading ? "Creating..." : "Create Account"}
            </button>

            {/* Login */}
            <p className="text-center text-sm text-gray-400">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-indigo-400 hover:underline"
              >
                Sign In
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

export default Register;