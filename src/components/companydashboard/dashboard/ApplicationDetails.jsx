import React, { useEffect, useState } from "react";
import { makeRequest } from "../../../axios";
import { motion } from "framer-motion";

const statuses = [
  "APPLIED",
  "SHORTLISTED",
  "INTERVIEW_SCHEDULED",
  "OFFER_SENT",
  "HIRED",
  "REJECTED",
];

const ApplicationDetails = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [pipeline, setPipeline] = useState({});
  const [activeTab, setActiveTab] = useState(null);
  const [screen, setScreen] = useState("jobs");

  const fetchJobs = async () => {
    const res = await makeRequest.get("/jobs");
    if (res.data.status === "SUCCESS") {
      setJobs(res.data.data);
    }
  };

  const fetchPipeline = async (jobId) => {
    const res = await makeRequest.get(`/jobs/${jobId}/pipeline`);
    if (res.data.status === "SUCCESS") {
      setPipeline(res.data.data);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const getInitial = (name = "U") => name.charAt(0).toUpperCase();

  // ================= JOB LIST =================
  if (screen === "jobs") {
    return (
      <div className="max-w-7xl mx-auto p-6 space-y-6">

        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Job Listings
          </h1>
          <p className="text-sm text-gray-500">
            Select a job to view pipeline
          </p>
        </div>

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

              <p className="text-gray-500 text-sm mt-1">
                {job.location}
              </p>

              <p className="text-indigo-600 font-semibold mt-2">
                ₹ {job.salary}
              </p>

              <button
                onClick={() => {
                  setSelectedJob(job);
                  fetchPipeline(job.id);
                  setScreen("pipeline");
                }}
                className="mt-4 w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-lg"
              >
                View Pipeline
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // ================= PIPELINE =================
  if (screen === "pipeline") {
    return (
      <div className="max-w-7xl mx-auto p-6 space-y-6">

        <div className="flex justify-between items-center">
          <button
            onClick={() => setScreen("jobs")}
            className="px-4 py-2 border rounded-lg hover:bg-gray-100"
          >
            ← Back
          </button>

          <h1 className="text-xl font-semibold text-gray-800">
            {selectedJob?.title}
          </h1>
        </div>

        {/* PIPELINE GRID */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">

          {statuses.map((status) => {
            const count = (pipeline[status] || []).length;

            return (
              <motion.div
                key={status}
                whileHover={{ scale: 1.03 }}
                onClick={() => {
                  setActiveTab(status);
                  setScreen("table");
                }}
                className="cursor-pointer bg-white border border-gray-200 rounded-xl p-4 text-center hover:shadow-md transition"
              >
                <p className="text-sm font-semibold text-gray-800">
                  {status.replaceAll("_", " ")}
                </p>

                <p className="text-xl font-bold text-indigo-600 mt-2">
                  {count}
                </p>

                <p className="text-xs text-gray-500">
                  Candidates
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    );
  }

  // ================= TABLE =================
  if (screen === "table") {
    const data = pipeline[activeTab] || [];

    return (
      <div className="max-w-7xl mx-auto p-6 space-y-6">

        <div className="flex justify-between items-center">
          <button
            onClick={() => setScreen("pipeline")}
            className="px-4 py-2 border rounded-lg hover:bg-gray-100"
          >
            ← Back
          </button>

          <h1 className="text-xl font-semibold text-gray-800">
            {activeTab.replaceAll("_", " ")}
          </h1>
        </div>

        <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">

          <table className="w-full text-sm">

            <thead className="bg-gray-50 text-gray-600 text-xs uppercase">
              <tr>
                <th className="px-6 py-3 text-left">Candidate</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Applied</th>
                <th className="px-6 py-3">Score</th>
                <th className="px-6 py-3">Resume</th>
              </tr>
            </thead>

            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-6 text-gray-400">
                    No candidates
                  </td>
                </tr>
              ) : (
                data.map((app) => (
                  <tr
                    key={app.id}
                    className="border-t hover:bg-gray-50 transition"
                  >
                    {/* USER */}
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-indigo-500 text-white flex items-center justify-center font-semibold text-sm">
                        {getInitial(app.user.fullName)}
                      </div>
                      <span className="font-medium text-gray-800">
                        {app.user.fullName}
                      </span>
                    </td>

                    {/* EMAIL */}
                    <td className="px-6 py-4 text-gray-600">
                      {app.user.email}
                    </td>

                    {/* DATE */}
                    <td className="px-6 py-4 text-gray-500">
                      {new Date(app.appliedAt).toLocaleDateString()}
                    </td>

                    {/* SCORE */}
                    <td className="px-6 py-4">
                      {app.matchScore ? (
                        <div className="w-24">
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
                        "-"
                      )}
                    </td>

                    {/* RESUME */}
                    <td className="px-6 py-4">
                      {app.resumeUrl ? (
                        <a
                          href={`http://72.60.96.143:8091${app.resumeUrl}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-indigo-600 hover:underline text-sm"
                        >
                          View Resume
                        </a>
                      ) : (
                        "-"
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>
      </div>
    );
  }
};

export default ApplicationDetails;  