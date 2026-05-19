import React, { useEffect, useState } from "react";
import { makeRequest } from "../../../axios";
import toast, { Toaster } from "react-hot-toast";

const statusOptions = [
    "APPLIED",
    "SHORTLISTED",
    "INTERVIEW_SCHEDULED",
    "OFFER_SENT",
    "HIRED",
    "REJECTED",
];

const getStatusColor = (status) => {
    switch (status) {
        case "APPLIED":
            return "bg-gray-200 text-gray-700";
        case "SHORTLISTED":
            return "bg-blue-100 text-blue-700";
        case "INTERVIEW_SCHEDULED":
            return "bg-yellow-100 text-yellow-700";
        case "OFFER_SENT":
            return "bg-purple-100 text-purple-700";
        case "HIRED":
            return "bg-green-100 text-green-700";
        case "REJECTED":
            return "bg-red-100 text-red-700";
        default:
            return "bg-gray-100";
    }
};

const Selection = () => {
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState([]);
    const [filteredApps, setFilteredApps] = useState([]);

    const [selectedJob, setSelectedJob] = useState(null);
    const [screen, setScreen] = useState("jobs");

    const [activeFilter, setActiveFilter] = useState("ALL");
    const [selectedCandidate, setSelectedCandidate] = useState(null);

    const [page, setPage] = useState(0);
    const [totalPages, setTotalPages] = useState(1);

    const [loadingJobs, setLoadingJobs] = useState(false);
    const [loadingApps, setLoadingApps] = useState(false);

    // ================= FETCH JOBS =================
    const fetchJobs = async () => {
        try {
            setLoadingJobs(true);
            const res = await makeRequest.get("/jobs");

            if (res.data.status === "SUCCESS") {
                setJobs(res.data.data);
            } else {
                toast.error("Failed to load jobs");
            }
        } catch (err) {
            toast.error("Error fetching jobs");
        } finally {
            setLoadingJobs(false);
        }
    };

    // ================= FETCH APPLICATIONS =================
    const fetchApplications = async (jobId, pageNo = 0) => {
        try {
            setLoadingApps(true);

            const res = await makeRequest.get(
                `/jobs/company/applications?page=${pageNo}&size=10&sortBy=appliedAt&sortDir=desc&jobId=${jobId}`
            );

            if (res.data.status === "SUCCESS") {
                setApplications(res.data.data.content);
                setFilteredApps(res.data.data.content);
                setTotalPages(res.data.data.totalPages);
                setPage(res.data.data.page);
                toast.success("Applications loaded");
            }
        } catch (err) {
            toast.error("Failed to load applications");
        } finally {
            setLoadingApps(false);
        }
    };

    // ================= FILTER =================
    useEffect(() => {
        if (activeFilter === "ALL") {
            setFilteredApps(applications);
        } else {
            setFilteredApps(
                applications.filter((app) => app.status === activeFilter)
            );
        }
    }, [activeFilter, applications]);

    // ================= UPDATE STATUS =================
    const updateStatus = async (id, newStatus) => {
        try {
            await makeRequest.put(`/jobs/pipeline/${id}?status=${newStatus}`);

            setApplications((prev) =>
                prev.map((app) =>
                    app.id === id ? { ...app, status: newStatus } : app
                )
            );

            toast.success("Status updated 🚀");
        } catch (err) {
            toast.error("Failed to update status");
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    // ================= SCREEN 1 =================
    if (screen === "jobs") {
        return (
            <div className="p-6 max-w-7xl mx-auto animate-fade-in">
                <Toaster position="top-right" />

                <h1 className="text-2xl font-bold mb-6">Job Listings</h1>

                {loadingJobs ? (
                    <div className="text-center py-10">
                        <div className="animate-spin h-10 w-10 border-b-2 border-indigo-600 mx-auto rounded-full"></div>
                    </div>
                ) : jobs.length === 0 ? (
                    <div className="text-center py-10 text-gray-500">
                        🚫 No jobs available
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {jobs.map((job) => (
                            <div
                                key={job.id}
                                className="bg-white p-5 rounded-2xl shadow hover:shadow-xl transition transform hover:-translate-y-1"
                            >
                                <h2 className="text-lg font-semibold">{job.title}</h2>
                                <p className="text-gray-500">{job.location}</p>

                                <div className="flex justify-between mt-2 text-sm">
                                    <span>{job.jobType}</span>
                                    <span className="text-green-600 font-semibold">
                                        ₹ {job.salary}
                                    </span>
                                </div>

                                <button
                                    onClick={() => {
                                        setSelectedJob(job);
                                        fetchApplications(job.id);
                                        setScreen("applications");
                                    }}
                                    className="mt-4 w-full bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
                                >
                                    View Applications
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    // ================= SCREEN 2 =================
    return (
        <div className="p-6 max-w-7xl mx-auto animate-fade-in">
            <Toaster position="top-right" />

            {/* HEADER */}
            <div className="flex justify-between items-center mb-4">
                <button
                    onClick={() => setScreen("jobs")}
                    className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500 transition"
                >
                    ← Back
                </button>

                <h1 className="text-xl font-bold">
                    {selectedJob?.title} Applications
                </h1>
            </div>

            {/* FILTER */}
            <div className="flex flex-wrap gap-2 mb-4">
                {["ALL", ...statusOptions].map((status) => (
                    <button
                        key={status}
                        onClick={() => setActiveFilter(status)}
                        className={`px-3 py-1 rounded-full text-sm transition ${activeFilter === status
                                ? "bg-indigo-600 text-white"
                                : "bg-gray-200 hover:bg-gray-300"
                            }`}
                    >
                        {status.replace("_", " ")}
                    </button>
                ))}
            </div>

            {/* LOADING */}
            {loadingApps ? (
                <div className="text-center py-10">
                    <div className="animate-spin h-10 w-10 border-b-2 border-indigo-600 mx-auto rounded-full"></div>
                </div>
            ) : filteredApps.length === 0 ? (
                <div className="text-center py-10 text-gray-500">
                    📭 No applications found
                </div>
            ) : (
                <div className="bg-white rounded-2xl shadow overflow-hidden">
                    <div className="max-h-[500px] overflow-y-auto">

                        <table className="w-full text-sm text-center">

                            <thead className="bg-gray-100 sticky top-0">
                                <tr>
                                    <th className="p-4">👤 Name</th>
                                    <th className="p-4">📧 Email</th>
                                    <th className="p-4">📌 Status</th>
                                    {/* <th className="p-4">📊 Score</th>
                  <th className="p-4">📄 Resume</th> */}
                                </tr>
                            </thead>

                            <tbody>
                                {filteredApps.map((app) => (
                                    <tr
                                        key={app.id}
                                        className="border-t hover:bg-gray-50 transition"
                                        onClick={() => setSelectedCandidate(app)}
                                    >
                                        <td className="p-4 font-medium">{app.userName}</td>
                                        <td className="p-4">{app.userEmail}</td>

                                        <td className="p-4">
                                            <span
                                                className={`px-3 py-1 rounded-full text-xs ${getStatusColor(
                                                    app.status
                                                )}`}
                                            >
                                                {app.status}
                                            </span>
                                        </td>

                                        {/* <td className="p-4">{app.matchScore ?? "-"}</td>

                    <td className="p-4">
                      {app.resumeUrl ? (
                        <span className="text-indigo-600">Available</span>
                      ) : (
                        "-"
                      )}
                    </td> */}
                                    </tr>
                                ))}
                            </tbody>

                        </table>
                    </div>
                </div>
            )}

            {/* MODAL */}
            {selectedCandidate && (
                <div className="fixed inset-0 bg-black/40 flex justify-center items-center animate-fade-in">
                    <div className="bg-white p-6 rounded-2xl w-[400px] shadow-lg transform scale-95 animate-scale-in">

                        <h2 className="text-lg font-bold mb-3">
                            {selectedCandidate.userName}
                        </h2>

                        <p>Email: {selectedCandidate.userEmail}</p>
                        <p>Status: {selectedCandidate.status}</p>

                        {selectedCandidate.resumeUrl && (
                            <a
                                href={`http://72.60.96.143:8091${selectedCandidate.resumeUrl}`}
                                target="_blank"
                                rel="noreferrer"
                                className="text-indigo-600 block mt-2"
                            >
                                View Resume
                            </a>
                        )}

                        <select
                            className="mt-4 border p-2 w-full"
                            value={selectedCandidate.status}
                            onChange={(e) =>
                                updateStatus(selectedCandidate.id, e.target.value)
                            }
                        >
                            {statusOptions.map((s) => (
                                <option key={s}>{s}</option>
                            ))}
                        </select>

                        <button
                            onClick={() => setSelectedCandidate(null)}
                            className="mt-4 w-full bg-gray-500 text-white py-2 rounded"
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* ANIMATION STYLES */}
            <style>
                {`
          .animate-fade-in {
            animation: fadeIn 0.3s ease-in-out;
          }

          .animate-scale-in {
            animation: scaleIn 0.2s ease-in-out;
          }

          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }

          @keyframes scaleIn {
            from { transform: scale(0.9); opacity: 0; }
            to { transform: scale(1); opacity: 1; }
          }
        `}
            </style>
        </div>
    );
};

export default Selection;