import React, { useEffect, useState } from "react";
import { makeRequest } from "../../../axios";
import { BookmarkX } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const SavedJobs = () => {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const baseBtn =
    "px-4 py-2 rounded-xl text-sm font-medium shadow-sm transition flex items-center gap-2";

  // ================= FETCH =================
  const fetchSavedJobs = async () => {
    try {
      setLoading(true);
      const res = await makeRequest.get("/jobs/saved");

      if (res.data.status === "SUCCESS") {
        setSavedJobs(res.data.data);
      }
    } catch (err) {
      alert("Failed to load saved jobs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  // ================= UNSAVE =================
  const handleUnsave = async (jobId) => {
    try {
      await makeRequest.delete(`/jobs/${jobId}/unsave`);

      setSavedJobs((prev) =>
        prev.filter((item) => item.job.id !== jobId)
      );
    } catch (err) {
      alert("Failed to unsave job");
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-6">

      {/* 🔝 Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-800">
          Saved Jobs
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
              navigate("/user/dashboard/myjob")
            }
            className="px-4 py-2 rounded-xl bg-gray-200 text-gray-700 hover:bg-gray-300 transition"
          >
            My Applications
          </button>
        </div>
      </div>

      {/* 📦 Content */}
      {loading ? (
        <div className="text-center text-gray-500 py-10">
          Loading saved jobs...
        </div>
      ) : savedJobs.length === 0 ? (
        <div className="text-center text-gray-400 py-10">
          No saved jobs yet
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedJobs.map((item) => {
            const job = item.job;

            return (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >

                {/* Content */}
                <div>
                  <h2 className="text-lg font-semibold text-gray-800">
                    {job.title}
                  </h2>

                  <p className="text-sm text-gray-500">
                    {job.company?.fullName}
                  </p>

                  <p className="text-gray-600 mt-3 text-sm line-clamp-3">
                    {job.description}
                  </p>

                  <div className="text-xs text-gray-500 mt-3">
                    {job.location} • {job.jobType}
                  </div>

                  <div className="text-green-600 font-semibold mt-2">
                    ₹ {job.salary}
                  </div>
                </div>

                {/* Action */}
                <div className="flex justify-end mt-5">
                  <button
                    onClick={() => handleUnsave(job.id)}
                    className={`${baseBtn} bg-red-500 hover:bg-red-600 text-white`}
                  >
                    <BookmarkX size={16} />
                    Unsave
                  </button>
                </div>

              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SavedJobs;