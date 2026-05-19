import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { makeRequest } from "../../../axios";
import { Pencil, Trash2, X } from "lucide-react";

const GetQuestions = () => {
    const { examId } = useParams();

    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(false);

    const [editModal, setEditModal] = useState(false);
    const [selectedQuestion, setSelectedQuestion] = useState(null);

    const [form, setForm] = useState({
        question: "",
        optionA: "",
        optionB: "",
        optionC: "",
        optionD: "",
        correctAnswer: "A",
        difficulty: "EASY",
    });

    // =========================
    // 🔥 FETCH QUESTIONS
    // =========================
    const fetchQuestions = async () => {
        try {
            setLoading(true);

            console.log("📌 Exam ID:", examId);

            const res = await makeRequest.get(
                `/api/admin/exams/${examId}/questions`
            );

            if (res.data.status === "SUCCESS") {
                setQuestions(res.data.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (examId) fetchQuestions();
    }, [examId]);

    // =========================
    // ✏️ OPEN EDIT
    // =========================
    const handleEdit = (q) => {
        setSelectedQuestion(q);

        setForm({
            question: q.questionText,
            optionA: q.optionA,
            optionB: q.optionB,
            optionC: q.optionC,
            optionD: q.optionD,
            correctAnswer: "A", // default (backend hides it)
            difficulty: q.difficulty,
        });

        setEditModal(true);
    };

    // =========================
    // 🔄 UPDATE
    // =========================
    const handleUpdate = async () => {
        try {
            await makeRequest.put(
                `/api/admin/exams/${examId}/questions/${selectedQuestion.id}`,
                form
            );

            alert("Updated ✅");
            setEditModal(false);
            fetchQuestions();
        } catch (err) {
            console.error(err);
            alert("Update failed ❌");
        }
    };

    // =========================
    // 🗑 DELETE
    // =========================
    const handleDelete = async (id) => {
        if (!window.confirm("Delete this question?")) return;

        try {
            await makeRequest.delete(
                `/api/admin/exams/${examId}/questions/${id}`
            );

            setQuestions((prev) => prev.filter((q) => q.id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    // =========================
    // 🎨 Difficulty Color
    // =========================
    const getDifficultyColor = (level) => {
        switch (level) {
            case "EASY":
                return "bg-green-100 text-green-600";
            case "MEDIUM":
                return "bg-yellow-100 text-yellow-600";
            case "HARD":
                return "bg-red-100 text-red-600";
            default:
                return "bg-gray-100 text-gray-600";
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-6 space-y-6">

            {/* HEADER */}
            <h1 className="text-2xl font-bold">
                Questions 
            </h1>

            {/* LIST */}
            {loading ? (
                <p>Loading...</p>
            ) : questions.length === 0 ? (
                <p>No questions found</p>
            ) : (
                <div className="grid md:grid-cols-2 gap-6">
                    {questions.map((q, index) => (
                        <div
                            key={q.id}
                            className="bg-white rounded-xl shadow-md p-5 hover:shadow-lg transition"
                        >
                            {/* QUESTION */}
                            <div className="flex justify-between items-start">
                                <h2 className="font-semibold">
                                    Q{index + 1}. {q.questionText}
                                </h2>

                                <span
                                    className={`text-xs px-2 py-1 rounded ${getDifficultyColor(
                                        q.difficulty
                                    )}`}
                                >
                                    {q.difficulty}
                                </span>
                            </div>

                            {/* OPTIONS */}
                            <div className="mt-3 space-y-1 text-sm">
                                <p>A. {q.optionA}</p>
                                <p>B. {q.optionB}</p>
                                <p>C. {q.optionC}</p>
                                <p>D. {q.optionD}</p>
                            </div>

                            {/* ACTIONS */}
                            <div className="flex justify-end gap-3 mt-4">
                                <Pencil
                                    size={18}
                                    className="cursor-pointer text-blue-500"
                                    onClick={() => handleEdit(q)}
                                />

                                <Trash2
                                    size={18}
                                    className="cursor-pointer text-red-500"
                                    onClick={() => handleDelete(q.id)}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* ========================= */}
            {/* ✏️ EDIT MODAL */}
            {/* ========================= */}
            {editModal && (
                <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
                    <div className="bg-white w-[500px] rounded-xl p-5 space-y-3">

                        <div className="flex justify-between">
                            <h2 className="font-semibold text-lg">Edit Question</h2>
                            <X className="cursor-pointer" onClick={() => setEditModal(false)} />
                        </div>

                        <input
                            className="border p-2 w-full rounded"
                            value={form.question}
                            onChange={(e) =>
                                setForm({ ...form, question: e.target.value })
                            }
                            placeholder="Question"
                        />

                        {["optionA", "optionB", "optionC", "optionD"].map((opt) => (
                            <input
                                key={opt}
                                className="border p-2 w-full rounded"
                                value={form[opt]}
                                onChange={(e) =>
                                    setForm({ ...form, [opt]: e.target.value })
                                }
                                placeholder={opt}
                            />
                        ))}

                        <select
                            className="border p-2 w-full rounded"
                            value={form.correctAnswer}
                            onChange={(e) =>
                                setForm({ ...form, correctAnswer: e.target.value })
                            }
                        >
                            <option value="A">Correct: A</option>
                            <option value="B">Correct: B</option>
                            <option value="C">Correct: C</option>
                            <option value="D">Correct: D</option>
                        </select>

                        <select
                            className="border p-2 w-full rounded"
                            value={form.difficulty}
                            onChange={(e) =>
                                setForm({ ...form, difficulty: e.target.value })
                            }
                        >
                            <option value="EASY">EASY</option>
                            <option value="MEDIUM">MEDIUM</option>
                            <option value="HARD">HARD</option>
                        </select>

                        <div className="flex gap-3">
                            <button
                                onClick={handleUpdate}
                                className="bg-green-600 text-white px-4 py-2 rounded"
                            >
                                Update
                            </button>

                            <button
                                onClick={() => setEditModal(false)}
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

export default GetQuestions;