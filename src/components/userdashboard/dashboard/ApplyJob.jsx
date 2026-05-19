import React, { useEffect, useState } from "react";
import { makeRequest } from "../../../axios";
import { Bookmark, Send } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const ApplyJob = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [savedJobs, setSavedJobs] = useState([]);

  const navigate = useNavigate();

  const baseBtn =
    "px-4 py-2 rounded-xl text-sm font-medium shadow-sm transition flex items-center gap-2";

  // ================= FETCH JOBS =================
  const fetchJobs = async () => {
    try {
      const res = await makeRequest.get("/jobs");
      if (res.data.status === "SUCCESS") {
        setJobs(res.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // ================= APPLY =================
  const handleApply = async () => {
    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("resume", resume);

      await makeRequest.post(
        `/jobs/${selectedJob.id}/apply-resume`,
        formData
      );

      setJobs((prev) =>
        prev.map((job) =>
          job.id === selectedJob.id
            ? { ...job, isApplied: true }
            : job
        )
      );

      setSelectedJob(null);
      setResume(null);
    } catch (err) {
      alert("Failed to apply");
    } finally {
      setLoading(false);
    }
  };

  // ================= SAVE =================
  const handleSaveToggle = async (jobId) => {
    try {
      if (savedJobs.includes(jobId)) {
        await makeRequest.delete(`/jobs/${jobId}/unsave`);
        setSavedJobs((prev) => prev.filter((id) => id !== jobId));
      } else {
        await makeRequest.post(`/jobs/${jobId}/save`);
        setSavedJobs((prev) => [...prev, jobId]);
      }
    } catch (err) {
      alert("Operation failed");
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-6">

      {/* 🔝 Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold text-gray-800">
          Find Jobs
        </h1>

        <div className="flex gap-3">
          <button
            onClick={() =>
              navigate("/user/dashboard/savedjob")
            }
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition"
          >
            Saved Jobs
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

      {/* 📦 Job List */}
      {jobs.length === 0 ? (
        <div className="text-center text-gray-500 py-10">
          No jobs available
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -4 }}
              className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >

              {/* Top */}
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

              {/* Actions */}
              <div className="flex justify-between items-center mt-5">

                {/* Apply */}
                <button
                  onClick={() => {
                    if (!job.isApplied) {
                      setSelectedJob(job);
                    }
                  }}
                  disabled={job.isApplied}
                  className={`${baseBtn} ${
                    job.isApplied
                      ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                      : "bg-indigo-600 hover:bg-indigo-700 text-white"
                  }`}
                >
                  <Send size={16} />
                  {job.isApplied ? "Applied" : "Apply"}
                </button>

                {/* Save */}
                <button
                  onClick={() => handleSaveToggle(job.id)}
                  className={`p-2 rounded-xl transition ${
                    savedJobs.includes(job.id)
                      ? "bg-indigo-600 text-white"
                      : "text-gray-500 hover:text-indigo-600"
                  }`}
                >
                  <Bookmark size={18} />
                </button>

              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* 🧊 Apply Modal */}
      {selectedJob && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white w-full max-w-md p-6 rounded-2xl shadow-xl"
          >

            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              Apply for {selectedJob.title}
            </h2>

            <input
              type="file"
              onChange={(e) => setResume(e.target.files[0])}
              className="mb-4"
            />

            {resume && (
              <p className="text-sm text-gray-500 mb-3">
                Selected: {resume.name}
              </p>
            )}

            <div className="flex justify-end gap-3">

              <button
                onClick={() => {
                  setSelectedJob(null);
                  setResume(null);
                }}
                className="px-4 py-2 rounded-xl border border-gray-300 hover:bg-gray-100 transition"
              >
                Cancel
              </button>

              <button
                onClick={handleApply}
                disabled={!resume}
                className="px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition disabled:opacity-50"
              >
                {loading ? "Applying..." : "Submit"}
              </button>

            </div>
          </motion.div>

        </div>
      )}
    </div>
  );
};

export default ApplyJob;