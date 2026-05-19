import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { makeRequest } from "../../../axios";
import { Plus, Trash2, ArrowLeft } from "lucide-react";

const AddQuestions = () => {
    const { examId } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);

    const [questionCount, setQuestionCount] = useState("");

    const [questions, setQuestions] = useState([
        {
            question: "",
            optionA: "",
            optionB: "",
            optionC: "",
            optionD: "",
            correctAnswer: "",
            difficulty: "EASY",
        },
    ]);

    // =========================
    // ➕ ADD SINGLE QUESTION
    // =========================
    const addQuestion = () => {
        setQuestions((prev) => [
            ...prev,
            {
                question: "",
                optionA: "",
                optionB: "",
                optionC: "",
                optionD: "",
                correctAnswer: "",
                difficulty: "EASY",
            },
        ]);
    };

    // =========================
    // 🔢 GENERATE BULK QUESTIONS
    // =========================
    const generateQuestions = () => {
        const count = Number(questionCount);

        if (!count || count <= 0) {
            alert("Enter valid number");
            return;
        }

        const newQuestions = Array.from({ length: count }, () => ({
            question: "",
            optionA: "",
            optionB: "",
            optionC: "",
            optionD: "",
            correctAnswer: "",
            difficulty: "EASY",
        }));

        setQuestions(newQuestions);
    };

    // =========================
    // ❌ REMOVE QUESTION
    // =========================
    const removeQuestion = (index) => {
        const updated = [...questions];
        updated.splice(index, 1);
        setQuestions(updated);
    };

    // =========================
    // ✏️ HANDLE CHANGE
    // =========================
    const handleChange = (index, field, value) => {
        const updated = [...questions];
        updated[index][field] = value;
        setQuestions(updated);
    };

    // =========================
    // 🚀 SUBMIT BULK API
    // =========================
    const handleSubmit = async () => {
        const isValid = questions.every(q =>
            q.question &&
            q.optionA &&
            q.optionB &&
            q.optionC &&
            q.optionD &&
            q.correctAnswer
        );

        if (!isValid) {
            alert("Please fill all fields ❌");
            setLoading(false);
            return;
        }
        try {
            setLoading(true);

            const payload = {
                questions: questions,
            };

            const res = await makeRequest.post(
                `/api/admin/exams/${examId}/questions/bulk`,
                payload
            );

            if (res.data.status === "SUCCESS") {
                alert("Questions added successfully ✅");
                navigate(-1);
            }
        } catch (err) {
            console.error(err);
            alert("Something went wrong ❌");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6 space-y-6">

            {/* HEADER */}
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <ArrowLeft
                        className="cursor-pointer"
                        onClick={() => navigate(-1)}
                    />
                    <h1 className="text-2xl font-bold">
                        Add Questions (Exam ID: {examId})
                    </h1>
                </div>

                <button
                    onClick={addQuestion}
                    className="bg-indigo-600 text-white px-4 py-2 rounded flex items-center gap-2"
                >
                    <Plus size={16} /> Add Question
                </button>
            </div>

            {/* 🔥 BULK GENERATOR */}
            <div className="bg-white p-4 rounded-xl shadow flex items-center gap-4">
                <input
                    type="number"
                    placeholder="Enter number of questions (e.g. 20)"
                    value={questionCount}
                    onChange={(e) => setQuestionCount(e.target.value)}
                    className="border p-2 rounded w-72"
                />

                <button
                    onClick={generateQuestions}
                    className="bg-indigo-600 text-white px-4 py-2 rounded"
                >
                    Generate
                </button>
            </div>

            {/* QUESTIONS */}
            <div className="space-y-6">
                {questions.map((q, index) => (
                    <div
                        key={index}
                        className="bg-white rounded-xl shadow p-5 space-y-4 border"
                    >
                        {/* TOP */}
                        <div className="flex justify-between items-center">
                            <h2 className="font-semibold text-lg">
                                Question {index + 1}
                            </h2>

                            {questions.length > 1 && (
                                <Trash2
                                    className="text-red-500 cursor-pointer"
                                    onClick={() => removeQuestion(index)}
                                />
                            )}
                        </div>

                        {/* QUESTION */}
                        <textarea
                            placeholder="Enter question..."
                            value={q.question}
                            onChange={(e) =>
                                handleChange(index, "question", e.target.value)
                            }
                            className="w-full border p-3 rounded"
                        />

                        {/* OPTIONS */}
                        <div className="grid grid-cols-2 gap-4">
                            {["A", "B", "C", "D"].map((opt) => (
                                <input
                                    key={opt}
                                    placeholder={`Option ${opt}`}
                                    value={q[`option${opt}`]}
                                    onChange={(e) =>
                                        handleChange(
                                            index,
                                            `option${opt}`,
                                            e.target.value
                                        )
                                    }
                                    className="border p-2 rounded"
                                />
                            ))}
                        </div>

                        {/* CORRECT ANSWER */}
                        <div className="flex gap-4 items-center">
                            <label className="text-sm font-medium">
                                Correct Answer:
                            </label>

                            <select
                                value={q.correctAnswer}
                                onChange={(e) =>
                                    handleChange(index, "correctAnswer", e.target.value)
                                }
                                className="border p-2 rounded"
                            >
                                <option value="">Select</option>
                                <option value="A">Option A</option>
                                <option value="B">Option B</option>
                                <option value="C">Option C</option>
                                <option value="D">Option D</option>
                            </select>
                        </div>

                        {/* DIFFICULTY */}
                        <div>
                            <label className="text-sm font-medium">
                                Difficulty:
                            </label>

                            <select
                                value={q.difficulty}
                                onChange={(e) =>
                                    handleChange(
                                        index,
                                        "difficulty",
                                        e.target.value
                                    )
                                }
                                className="border p-2 rounded ml-2"
                            >
                                <option value="EASY">Easy</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HARD">Hard</option>
                            </select>
                        </div>
                    </div>
                ))}
            </div>

            {/* SUBMIT */}
            <div className="flex justify-end">
                <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="bg-green-600 text-white px-6 py-3 rounded text-lg hover:bg-green-700"
                >
                    {loading ? "Saving..." : "Save All Questions"}
                </button>
            </div>
        </div>
    );
};

export default AddQuestions;