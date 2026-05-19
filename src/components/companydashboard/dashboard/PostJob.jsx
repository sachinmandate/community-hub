import React, { useEffect, useState } from "react";
import { makeRequest } from "../../../axios";
import { Plus, Trash2, Edit } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const PostJob = () => {
  const [jobs, setJobs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    location: "",
    jobType: "",
    salary: "",
    media: [],
  });

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchJobs = async () => {
    const res = await makeRequest.get("/jobs");
    if (res.data.status === "SUCCESS") {
      setJobs(res.data.data);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setForm({ ...form, media: Array.from(e.target.files) });
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);

      const formData = new FormData();

      Object.keys(form).forEach((key) => {
        if (key === "media") {
          form.media.forEach((file) => formData.append("media", file));
        } else {
          formData.append(key, form[key]);
        }
      });

      if (editingId) {
        await makeRequest.put(`/jobs/${editingId}`, formData);
      } else {
        await makeRequest.post("/jobs", formData);
      }

      resetForm();
      fetchJobs();
      setShowForm(false);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setForm({
      title: "",
      description: "",
      location: "",
      jobType: "",
      salary: "",
      media: [],
    });
    setEditingId(null);
  };

  const handleDelete = async () => {
    await makeRequest.delete(`/jobs/${confirmDelete}`);
    setJobs((prev) => prev.filter((j) => j.id !== confirmDelete));
    setConfirmDelete(null);
  };

  const handleEdit = (job) => {
    setEditingId(job.id);
    setForm(job);
    setShowForm(true);
  };

  const salaryOptions = [];
  for (let i = 10000; i <= 200000; i += 10000) {
    salaryOptions.push(i);
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold text-gray-800">
            Job Management
          </h1>
          <p className="text-sm text-gray-500">
            Create and manage job postings
          </p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl shadow-sm transition"
        >
          <Plus size={18} />
          Post Job
        </button>
      </div>

      {/* JOB LIST */}
      {jobs.length === 0 ? (
        <div className="text-center text-gray-400 py-10">
          No jobs posted yet
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <motion.div
              key={job.id}
              whileHover={{ y: -3 }}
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

              <div className="flex justify-end gap-2 mt-5">
                <button
                  onClick={() => handleEdit(job)}
                  className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200"
                >
                  <Edit size={16} />
                </button>

                <button
                  onClick={() => setConfirmDelete(job.id)}
                  className="p-2 rounded-lg bg-red-100 hover:bg-red-200 text-red-600"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* FORM MODAL */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            className="fixed inset-0 bg-black/30 flex justify-center items-center z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="bg-white w-full max-w-2xl p-6 rounded-2xl shadow-xl"
            >
              <h2 className="text-lg font-semibold mb-4 text-gray-800">
                {editingId ? "Update Job" : "Post Job"}
              </h2>

              <div className="grid grid-cols-2 gap-4">
                <input name="title" value={form.title} onChange={handleChange} placeholder="Title" className="input" />
                <input name="location" value={form.location} onChange={handleChange} placeholder="Location" className="input" />

                <select name="jobType" value={form.jobType} onChange={handleChange} className="input">
                  <option value="">Job Type</option>
                  <option value="FULL_TIME">Full-Time</option>
                  <option value="PART_TIME">Part-Time</option>
                </select>

                <select name="salary" value={form.salary} onChange={handleChange} className="input">
                  <option value="">Salary</option>
                  {salaryOptions.map((s) => (
                    <option key={s} value={s}>₹ {s}</option>
                  ))}
                </select>
              </div>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Description"
                className="input mt-4 w-full"
              />

              <input type="file" multiple onChange={handleFileChange} className="mt-4 text-sm" />

              <div className="flex justify-end gap-3 mt-5">
                <button
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100"
                >
                  Cancel
                </button>

                <button
                  onClick={handleSubmit}
                  className="px-5 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  {loading ? "Saving..." : editingId ? "Update" : "Post"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* DELETE MODAL */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div className="fixed inset-0 bg-black/30 flex justify-center items-center z-50">
            <motion.div className="bg-white p-6 rounded-2xl shadow-xl text-center">
              <h2 className="text-lg font-semibold mb-4">
                Delete this job?
              </h2>

              <div className="flex justify-center gap-4">
                <button
                  onClick={() => setConfirmDelete(null)}
                  className="px-4 py-2 border rounded-lg"
                >
                  Cancel
                </button>

                <button
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* INPUT STYLE */}
      <style jsx>{`
        .input {
          width: 100%;
          border: 1px solid #e5e7eb;
          border-radius: 0.75rem;
          padding: 0.6rem 0.8rem;
          outline: none;
        }
        .input:focus {
          border-color: #6366f1;
          box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.2);
        }
      `}</style>
    </div>
  );
};

export default PostJob;