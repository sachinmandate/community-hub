import React, { useEffect, useState } from "react";
import { makeRequest } from "../../../axios";
import { Plus, Trash2, Pencil, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Exam = () => {
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(false);

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState({
        title: "",
        durationMinutes: "",
        passingScore: "",
        isActive: true,
        isPaid: true,
        price: "",
    });

    const navigate = useNavigate();


    const handleAddQuestions = (examId) => {
        navigate(`/company/add-questions/${examId}`);
    };

    const handleGetQuestions = (examId) => {
        navigate(`/company/get-questions/${examId}`);
    };

    // =========================
    // 🔥 FETCH EXAMS
    // =========================
    const fetchExams = async () => {
        try {
            setLoading(true);
            const res = await makeRequest.get("/api/admin/exams");

            if (res.data.status === "SUCCESS") {
                setExams(res.data.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExams();
    }, []);

    // =========================
    // 🔥 CREATE / UPDATE
    // =========================
    const handleSubmit = async () => {
        try {
            const payload = {
                title: form.title,
                durationMinutes: Number(form.durationMinutes),
                passingScore: Number(form.passingScore),
                isActive: form.isActive,
                isPaid: form.isPaid,
                price: Number(form.price),
            };

            if (editingId) {
                await makeRequest.put(`/api/admin/exams/${editingId}`, payload);
            } else {
                await makeRequest.post("/api/admin/exams", payload);
            }

            alert("Saved ✅");
            resetForm();
            fetchExams();
        } catch (err) {
            console.error(err);
        }
    };

    // =========================
    // ✏️ EDIT
    // =========================
    const handleEdit = (exam) => {
        setEditingId(exam.id);
        setForm({
            title: exam.title,
            durationMinutes: exam.durationMinutes,
            passingScore: exam.passingScore,
            isActive: exam.isActive,
            isPaid: exam.isPaid,
            price: exam.price,
        });
        setShowModal(true);
    };

    // =========================
    // 🗑 DELETE
    // =========================
    const handleDelete = async (id) => {
        try {
            await makeRequest.delete(`/api/admin/exams/${id}`);
            setExams((prev) => prev.filter((e) => e.id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const resetForm = () => {
        setShowModal(false);
        setEditingId(null);
        setForm({
            title: "",
            durationMinutes: "",
            passingScore: "",
            isActive: true,
            isPaid: true,
            price: "",
        });
    };

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">

            {/* HEADER */}
            <div className="flex justify-between items-center">
                <h1 className="text-xl font-bold">Exam Management</h1>

                <button
                    onClick={() => setShowModal(true)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded flex items-center gap-2"
                >
                    <Plus size={16} /> Create Exam
                </button>
            </div>

            {/* LIST */}
            {loading ? (
                <p>Loading...</p>
            ) : (
                <div className="grid grid-cols-3 gap-6">
                    {exams.map((exam) => (
                        <div
                            key={exam.id}
                            className="bg-white rounded-xl shadow p-4 hover:shadow-lg transition"
                        >
                            <h2 className="font-semibold text-lg">{exam.title}</h2>

                            <p className="text-sm text-gray-500">
                                Duration: {exam.durationMinutes} mins
                            </p>

                            <p className="text-sm">
                                Passing Score: {exam.passingScore}
                            </p>

                            <p className="text-sm">
                                Price: ₹{exam.price}
                            </p>

                            <p className={`text-xs mt-1 ${exam.isActive ? "text-green-600" : "text-red-500"
                                }`}>
                                {exam.isActive ? "Active" : "Inactive"}
                            </p>

                            <div className="flex justify-between items-center mt-3">

                                <div className="flex gap-2">
                                    {/* 👉 Add Questions */}
                                    <button
                                        onClick={() => handleAddQuestions(exam.id)}
                                        className="bg-indigo-600 text-white px-3 py-1 rounded text-xs"
                                    >
                                        Add Questions
                                    </button>

                                    {/* 👉 NEW Get Questions */}
                                    <button
                                        onClick={() => handleGetQuestions(exam.id)}
                                        className="bg-green-600 text-white px-3 py-1 rounded text-xs"
                                    >
                                        Get Questions
                                    </button>
                                </div>

                                <div className="flex gap-3">
                                    <Pencil
                                        size={16}
                                        className="cursor-pointer text-blue-500"
                                        onClick={() => handleEdit(exam)}
                                    />

                                    <Trash2
                                        size={16}
                                        className="cursor-pointer text-red-500"
                                        onClick={() => handleDelete(exam.id)}
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* ========================= */}
            {/* 🔥 MODAL */}
            {/* ========================= */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
                    <div className="bg-white w-[500px] rounded-xl p-5 space-y-3">

                        <div className="flex justify-between items-center">
                            <h2 className="font-semibold text-lg">
                                {editingId ? "Edit Exam" : "Create Exam"}
                            </h2>
                            <X onClick={resetForm} className="cursor-pointer" />
                        </div>

                        <input
                            placeholder="Title"
                            value={form.title}
                            onChange={(e) =>
                                setForm({ ...form, title: e.target.value })
                            }
                            className="border p-2 w-full rounded"
                        />

                        <input
                            placeholder="Duration (minutes)"
                            type="number"
                            value={form.durationMinutes}
                            onChange={(e) =>
                                setForm({ ...form, durationMinutes: e.target.value })
                            }
                            className="border p-2 w-full rounded"
                        />

                        <input
                            placeholder="Passing Score (0-1)"
                            type="number"
                            step="0.1"
                            value={form.passingScore}
                            onChange={(e) =>
                                setForm({ ...form, passingScore: e.target.value })
                            }
                            className="border p-2 w-full rounded"
                        />

                        <input
                            placeholder="Price"
                            type="number"
                            value={form.price}
                            onChange={(e) =>
                                setForm({ ...form, price: e.target.value })
                            }
                            className="border p-2 w-full rounded"
                        />

                        <div className="flex gap-4">
                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={form.isActive}
                                    onChange={(e) =>
                                        setForm({ ...form, isActive: e.target.checked })
                                    }
                                />
                                Active
                            </label>

                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={form.isPaid}
                                    onChange={(e) =>
                                        setForm({ ...form, isPaid: e.target.checked })
                                    }
                                />
                                Paid
                            </label>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={handleSubmit}
                                className="bg-green-600 text-white px-4 py-2 rounded"
                            >
                                {editingId ? "Update" : "Create"}
                            </button>

                            <button
                                onClick={resetForm}
                                className="bg-gray-400 text-white px-4 py-2 rounded"
                            >
                                Cancel
                            </button>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default Exam;