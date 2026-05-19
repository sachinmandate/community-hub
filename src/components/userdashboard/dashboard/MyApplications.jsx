import React, { useEffect, useState } from "react";
import { makeRequest } from "../../../axios";
import {
  Briefcase,
  MapPin,
  Building2,
  Calendar,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const MyApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  // ================= FETCH =================
  const fetchApplications = async () => {
    try {
      const res = await makeRequest.get("/jobs/my-applications");
      if (res.data.status === "SUCCESS") {
        setApplications(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // ================= DATE =================
  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  // ================= STATUS STYLE =================
  const getStatusStyle = (status) => {
    switch (status) {
      case "APPLIED":
        return "bg-green-100 text-green-700";
      case "REJECTED":
        return "bg-red-100 text-red-600";
      case "SHORTLISTED":
        return "bg-indigo-100 text-indigo-600";
      default:
        return "bg-gray-200 text-gray-700";
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-6">

      {/* 🔝 Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-800">
          My Applications
        </h1>

        <div className="flex gap-3">
          <button
            onClick={() =>
              navigate("/user/dashboard/applyjob")
            }
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition"
          >
            Jobs
          </button>

          <button
            onClick={() =>
              navigate("/user/dashboard/savedjob")
            }
            className="px-4 py-2 rounded-xl bg-gray-200 text-gray-700 hover:bg-gray-300 transition"
          >
            Saved Jobs
          </button>
        </div>
      </div>

      {/* 📦 Content */}
      {loading ? (
        <div className="text-center text-gray-500 py-10">
          Loading applications...
        </div>
      ) : applications.length === 0 ? (
        <div className="text-center text-gray-400 py-10">
          <p className="text-lg">No applications found</p>
          <p className="text-sm">Start applying to jobs 🚀</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {applications.map((app) => (
            <motion.div
              key={app.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >

              {/* TOP */}
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h2 className="text-lg font-semibold text-gray-800">
                    {app.job.title}
                  </h2>

                  <span
                    className={`text-xs px-3 py-1 rounded-full font-medium ${getStatusStyle(
                      app.status
                    )}`}
                  >
                    {app.status}
                  </span>
                </div>

                {/* COMPANY */}
                <div className="flex items-center gap-2 text-gray-600 text-sm mb-2">
                  <Building2 size={16} />
                  {app.company.name}
                </div>

                {/* LOCATION */}
                <div className="flex items-center gap-2 text-gray-600 text-sm mb-2">
                  <MapPin size={16} />
                  {app.job.location}
                </div>

                {/* DATE */}
                <div className="flex items-center gap-2 text-gray-500 text-sm mb-3">
                  <Calendar size={16} />
                  Applied on: {formatDate(app.appliedAt)}
                </div>
              </div>

              {/* MATCH SCORE */}
              <div className="mt-3">
                <p className="text-sm text-gray-500 mb-1">
                  Match Score
                </p>

                {app.matchScore !== null ? (
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${app.matchScore}%` }}
                      transition={{ duration: 0.6 }}
                      className="bg-indigo-600 h-2 rounded-full"
                    />
                  </div>
                ) : (
                  <p className="text-xs text-gray-400">
                    Not available
                  </p>
                )}
              </div>

            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyApplications;