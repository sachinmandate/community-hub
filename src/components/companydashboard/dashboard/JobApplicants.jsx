import React, { useEffect, useState } from "react";
import { makeRequest } from "../../../axios";
import { Users, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";

const JobApplicants = () => {
  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchJobs = async () => {
    const res = await makeRequest.get("/jobs");
    if (res.data.status === "SUCCESS") {
      setJobs(res.data.data);
    }
  };

  const fetchApplicants = async (jobId) => {
    setLoading(true);
    const res = await makeRequest.get(`/jobs/${jobId}/applicants`);
    if (res.data.status === "SUCCESS") {
      setApplicants(res.data.data);
      setSelectedJob(jobId);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const formatDate = (date) =>
    new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const getInitial = (name = "U") => name.charAt(0).toUpperCase();

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">

      {/* ================= JOB LIST ================= */}
      {!selectedJob && (
        <>
          <div>
            <h1 className="text-2xl font-semibold text-gray-800">
              Your Job Posts
            </h1>
            <p className="text-sm text-gray-500">
              View applicants for each job
            </p>
          </div>

          {jobs.length === 0 ? (
            <div className="text-center text-gray-400 py-10">
              No jobs found
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {jobs.map((job) => (
                <motion.div
                  key={job.id}
                  whileHover={{ y: -4 }}
                  className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition"
                >
                  <h2 className="text-lg font-semibold text-gray-800">
                    {job.title}
                  </h2>

                  <p className="text-gray-600 text-sm mt-2 line-clamp-3">
                    {job.description}
                  </p>

                  <div className="text-xs text-gray-500 mt-3">
                    {job.location} • {job.jobType}
                  </div>

                  <div className="text-indigo-600 font-semibold mt-2">
                    ₹ {job.salary}
                  </div>

                  <button
                    onClick={() => fetchApplicants(job.id)}
                    className="mt-4 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg flex items-center justify-center gap-2 transition"
                  >
                    <Users size={16} />
                    View Applicants
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ================= APPLICANTS ================= */}
      {selectedJob && (
        <>
          {/* HEADER */}
          <div className="flex items-center justify-between">
            <button
              onClick={() => {
                setSelectedJob(null);
                setApplicants([]);
              }}
              className="flex items-center gap-2 text-indigo-600 hover:underline"
            >
              <ArrowLeft size={16} />
              Back
            </button>

            <h2 className="text-xl font-semibold text-gray-800">
              Applicants
            </h2>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="text-center text-gray-500">
              Loading applicants...
            </div>
          ) : applicants.length === 0 ? (
            <div className="text-center text-gray-400">
              No applicants found
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">

              <table className="w-full text-sm">

                <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3 text-left">Candidate</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3">Match</th>
                    <th className="px-6 py-3">Applied</th>
                  </tr>
                </thead>

                <tbody>
                  {applicants.map((app) => (
                    <tr
                      key={app.id}
                      className="border-t hover:bg-gray-50 transition"
                    >
                      {/* USER */}
                      <td className="px-6 py-4 flex items-center gap-3">

                        <div className="w-9 h-9 rounded-full bg-indigo-500 text-white flex items-center justify-center text-sm font-semibold">
                          {getInitial(app.user.fullName)}
                        </div>

                        <span className="font-medium text-gray-800">
                          {app.user.fullName}
                        </span>
                      </td>

                      {/* STATUS */}
                      <td className="px-6 py-4 text-center">
                        <span className="px-3 py-1 text-xs rounded-full bg-green-100 text-green-700 font-medium">
                          {app.status}
                        </span>
                      </td>

                      {/* MATCH */}
                      <td className="px-6 py-4">
                        {app.matchScore !== null ? (
                          <div className="w-32">
                            <div className="bg-gray-200 h-2 rounded-full">
                              <div
                                className="bg-indigo-600 h-2 rounded-full"
                                style={{ width: `${app.matchScore}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-500">
                              {app.matchScore}%
                            </span>
                          </div>
                        ) : (
                          <span className="text-gray-400 text-xs">
                            N/A
                          </span>
                        )}
                      </td>

                      {/* DATE */}
                      <td className="px-6 py-4 text-gray-500">
                        {formatDate(app.appliedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default JobApplicants;