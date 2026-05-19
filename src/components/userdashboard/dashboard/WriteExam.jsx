import React, { useEffect, useState } from "react";
import { useParams, useLocation } from "react-router-dom";
import { makeRequest } from "../../../axios";
import { Clock } from "lucide-react";

const WriteExam = () => {
    const { examId } = useParams();
    const location = useLocation();

    // =========================
    // 🔑 GET attemptId + duration
    // =========================
    const attemptId =
        location.state?.attemptId || localStorage.getItem("attemptId");

    const duration =
        location.state?.duration || localStorage.getItem("examDuration");

    // =========================
    // 📦 STATES
    // =========================
    const [questions, setQuestions] = useState([]);
    const [current, setCurrent] = useState(0);
    const [answers, setAnswers] = useState({});
    const [loading, setLoading] = useState(false);

    const [timeLeft, setTimeLeft] = useState(
        duration ? Number(duration) * 60 : 0
    );

    // =========================
    // 🔥 FETCH QUESTIONS
    // =========================
    const fetchQuestions = async () => {
        try {
            setLoading(true);

            const res = await makeRequest.get(
                `/api/exam/questions/${attemptId}`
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
        if (attemptId) fetchQuestions();
    }, [attemptId]);

    // =========================
    // ⏱ TIMER
    // =========================
    useEffect(() => {
        if (!timeLeft) return;

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer);
                    handleSubmitExam();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft]);

    const formatTime = () => {
        const mins = Math.floor(timeLeft / 60);
        const secs = timeLeft % 60;
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    // =========================
    // 🧠 SAVE ANSWER
    // =========================
    const handleAnswer = async (questionId, option) => {
        try {
            setAnswers((prev) => ({
                ...prev,
                [questionId]: option,
            }));

            await makeRequest.post("/api/exam/answer", {
                attemptId,
                questionId,
                answer: option,
            });
        } catch (err) {
            console.error(err);
        }
    };

    // =========================
    // 🔐 TAB SWITCH DETECTION
    // =========================
    useEffect(() => {
        const handleVisibility = async () => {
            if (document.hidden) {
                try {
                    await makeRequest.post("/api/exam/tab-switch", {
                        attemptId,
                    });
                } catch (err) {
                    console.error(err);
                }
            }
        };

        document.addEventListener("visibilitychange", handleVisibility);

        return () =>
            document.removeEventListener("visibilitychange", handleVisibility);
    }, [attemptId]);

    // =========================
    // 📤 SUBMIT EXAM
    // =========================
    const handleSubmitExam = async () => {
        try {
            const res = await makeRequest.post(
                `/api/exam/submit/${attemptId}`
            );

            if (res.data.status === "SUCCESS") {
                alert(
                    `Score: ${res.data.score}\nPassed: ${res.data.passed}\nSuspicious: ${res.data.suspicious}`
                );

                // optional cleanup
                localStorage.removeItem("attemptId");
                localStorage.removeItem("examDuration");
            }
        } catch (err) {
            console.error(err);
            alert("Submission failed ❌");
        }
    };

    // =========================
    // ⛔ LOADING / EMPTY
    // =========================
    if (loading) return <p className="p-6">Loading exam...</p>;

    if (!attemptId)
        return <p className="p-6">Invalid attempt. Please restart exam.</p>;

    if (questions.length === 0)
        return <p className="p-6">No questions found</p>;

    const q = questions[current];

    // =========================
    // 🎨 UI
    // =========================
    return (
        <div className="min-h-screen bg-gray-100 p-6">

            {/* HEADER */}
            <div className="flex justify-between items-center mb-6 bg-white p-4 rounded-xl shadow">
                <h1 className="font-semibold text-lg">Exam</h1>

                <div
                    className={`flex items-center gap-2 font-semibold ${timeLeft < 300 ? "text-red-600" : "text-gray-700"
                        }`}
                >
                    <Clock size={18} />
                    {formatTime()}
                </div>
            </div>

            {/* QUESTION CARD */}
            <div className="bg-white rounded-2xl shadow-lg p-6 max-w-3xl mx-auto">

                <h2 className="font-semibold text-lg mb-4">
                    Q{current + 1}. {q.questionText}
                </h2>

                <div className="space-y-3">
                    {["A", "B", "C", "D"].map((opt) => {
                        const value = q[`option${opt}`];
                        const selected = answers[q.id] === opt;

                        return (
                            <div
                                key={opt}
                                onClick={() => handleAnswer(q.id, opt)}
                                className={`p-3 border rounded-lg cursor-pointer transition ${selected
                                        ? "bg-indigo-600 text-white"
                                        : "hover:bg-gray-100"
                                    }`}
                            >
                                <strong>{opt}.</strong> {value}
                            </div>
                        );
                    })}
                </div>

                {/* NAVIGATION */}
                <div className="flex justify-between mt-6">
                    <button
                        disabled={current === 0}
                        onClick={() => setCurrent((prev) => prev - 1)}
                        className="px-4 py-2 bg-gray-300 rounded disabled:opacity-50"
                    >
                        Previous
                    </button>

                    {current === questions.length - 1 ? (
                        <button
                            onClick={handleSubmitExam}
                            className="px-4 py-2 bg-green-600 text-white rounded"
                        >
                            Submit Exam
                        </button>
                    ) : (
                        <button
                            onClick={() => setCurrent((prev) => prev + 1)}
                            className="px-4 py-2 bg-indigo-600 text-white rounded"
                        >
                            Next
                        </button>
                    )}
                </div>
            </div>

            {/* QUESTION NAV GRID */}
            <div className="mt-6 flex flex-wrap gap-2 justify-center">
                {questions.map((qItem, i) => (
                    <button
                        key={i}
                        onClick={() => setCurrent(i)}
                        className={`w-10 h-10 rounded ${i === current
                                ? "bg-indigo-600 text-white"
                                : answers[qItem.id]
                                    ? "bg-green-500 text-white"
                                    : "bg-gray-300"
                            }`}
                    >
                        {i + 1}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default WriteExam;