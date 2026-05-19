import React, { useEffect, useState } from "react";
import { makeRequest } from "../../../axios";
import { useNavigate } from "react-router-dom";
import { Clock, IndianRupee, Play } from "lucide-react";

const StudentExam = () => {
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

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
    // ▶️ START EXAM
    // =========================
    const handleStartExam = async (exam) => {
        try {
            const user = JSON.parse(localStorage.getItem("communityHub"));

            if (!user?.userId) {
                alert("User not found. Please login again.");
                return;
            }

            const payload = {
                userId: user.userId,
                examId: exam.id,
            };

            const res = await makeRequest.post("/api/exam/start", payload);

            if (res.data.status === "SUCCESS") {
                const attemptId = res.data.attemptId;

                // ✅ Store for refresh safety
                localStorage.setItem("attemptId", attemptId);
                localStorage.setItem("examDuration", exam.durationMinutes);

                // ✅ Pass BOTH values
                navigate(`/user/dashboard/write-exam/${exam.id}`, {
                    state: {
                        attemptId,
                        duration: exam.durationMinutes,
                    },
                });
            }
        } catch (err) {
            console.error(err);
            alert("Failed to start exam ❌");
        }
    };

    // =========================
    // 🎨 STATUS COLOR
    // =========================
    const getStatusColor = (active) => {
        return active
            ? "bg-green-100 text-green-600"
            : "bg-red-100 text-red-600";
    };

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">

            {/* HEADER */}
            <h1 className="text-2xl font-bold">Available Exams</h1>

            {/* LIST */}
            {loading ? (
                <p>Loading exams...</p>
            ) : exams.length === 0 ? (
                <p>No exams available</p>
            ) : (
                <div className="grid md:grid-cols-3 gap-6">
                    {exams.map((exam) => (
                        <div
                            key={exam.id}
                            className="bg-white rounded-2xl shadow-md p-5 hover:shadow-xl transition flex flex-col justify-between"
                        >
                            {/* TOP */}
                            <div className="space-y-2">
                                <h2 className="text-lg font-semibold">{exam.title}</h2>

                                <span
                                    className={`text-xs px-2 py-1 rounded ${getStatusColor(
                                        exam.isActive
                                    )}`}
                                >
                                    {exam.isActive ? "Active" : "Inactive"}
                                </span>

                                {/* DETAILS */}
                                <div className="text-sm text-gray-600 space-y-1 mt-2">
                                    <p className="flex items-center gap-2">
                                        <Clock size={14} />
                                        {exam.durationMinutes} mins
                                    </p>

                                    <p>Passing Score: {exam.passingScore}</p>

                                    <p className="flex items-center gap-2">
                                        <IndianRupee size={14} />
                                        {exam.isPaid ? exam.price : "Free"}
                                    </p>
                                </div>
                            </div>

                            {/* BUTTON */}
                            <button
                                disabled={!exam.isActive}
                                onClick={() => handleStartExam(exam)}
                                className={`mt-4 flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-white text-sm ${exam.isActive
                                    ? "bg-indigo-600 hover:bg-indigo-700"
                                    : "bg-gray-400 cursor-not-allowed"
                                    }`}
                            >
                                <Play size={16} />
                                Start Exam
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default StudentExam;