import React, { useEffect, useState } from "react";
import { makeRequest } from "../../../axios";
import { Trophy, Medal, Clock, ShieldAlert } from "lucide-react";

const LeaderBoard = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(false);

    // =========================
    // 🔥 FETCH LEADERBOARD
    // =========================
    const fetchLeaderboard = async () => {
        try {
            setLoading(true);

            const res = await makeRequest.get("/api/exam/leaderboard");

            if (res.data.status === "SUCCESS") {
                const sorted = res.data.data.sort((a, b) => b.score - a.score);
                setData(sorted);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    // =========================
    // ⏱ TIME FORMAT
    // =========================
    const getTimeTaken = (start, end) => {
        if (!start || !end) return "-";
        const diff = (new Date(end) - new Date(start)) / 1000;
        const mins = Math.floor(diff / 60);
        const secs = Math.floor(diff % 60);
        return `${mins}m ${secs}s`;
    };

    // =========================
    // 🎨 STATUS BADGE
    // =========================
    const getStatusBadge = (item) => {
        if (item.isSuspicious)
            return "bg-red-100 text-red-600 flex items-center gap-1";
        if (item.passed)
            return "bg-green-100 text-green-600";
        return "bg-gray-100 text-gray-600";
    };

    // =========================
    // 🥇 TOP USERS LOGIC
    // =========================
    const showTopCards = data.length >= 3;
    const top3 = showTopCards ? data.slice(0, 3) : [];
    const rest = showTopCards ? data.slice(3) : data;

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">

            {/* HEADER */}
            <h1 className="text-2xl font-bold flex items-center gap-2">
                <Trophy className="text-yellow-500" />
                Leaderboard
            </h1>

            {/* LOADING */}
            {loading ? (
                <p>Loading leaderboard...</p>
            ) : data.length === 0 ? (
                <p>No data available</p>
            ) : (
                <>
                    {/* ========================= */}
                    {/* 🥇 TOP 3 CARDS (ONLY IF >=3) */}
                    {/* ========================= */}
                    {showTopCards && (
                        <div className="grid md:grid-cols-3 gap-6">
                            {top3.map((item, index) => (
                                <div
                                    key={item.id}
                                    className={`p-5 rounded-2xl shadow-md text-center ${index === 0
                                            ? "bg-yellow-100"
                                            : index === 1
                                                ? "bg-gray-100"
                                                : "bg-orange-100"
                                        }`}
                                >
                                    <Medal
                                        className={`mx-auto mb-2 ${index === 0
                                                ? "text-yellow-500"
                                                : index === 1
                                                    ? "text-gray-500"
                                                    : "text-orange-500"
                                            }`}
                                    />

                                    <h2 className="font-semibold text-lg">
                                        {item.user.fullName}
                                    </h2>

                                    <p className="text-sm text-gray-600">
                                        {item.exam.title}
                                    </p>

                                    <p className="text-xl font-bold mt-2">
                                        {item.score} pts
                                    </p>

                                    <span
                                        className={`text-xs px-2 py-1 rounded mt-2 inline-block ${getStatusBadge(
                                            item
                                        )}`}
                                    >
                                        {item.isSuspicious ? (
                                            <>
                                                <ShieldAlert size={12} /> Suspicious
                                            </>
                                        ) : item.passed ? (
                                            "Passed"
                                        ) : (
                                            "Failed"
                                        )}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* ========================= */}
                    {/* 📊 TABLE (ALWAYS SHOW DATA) */}
                    {/* ========================= */}
                    <div className="bg-white rounded-xl shadow p-4 overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left border-b">
                                    <th className="p-2">Rank</th>
                                    <th className="p-2">User</th>
                                    <th className="p-2">Exam</th>
                                    <th className="p-2">Score</th>
                                    <th className="p-2">Time</th>
                                    <th className="p-2">Tab Switch</th>
                                    <th className="p-2">Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {rest.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan="7"
                                            className="text-center p-4 text-gray-500"
                                        >
                                            No more users
                                        </td>
                                    </tr>
                                ) : (
                                    rest.map((item, index) => (
                                        <tr
                                            key={item.id}
                                            className="border-b hover:bg-gray-50"
                                        >
                                            <td className="p-2">
                                                {showTopCards ? index + 4 : index + 1}
                                            </td>

                                            <td className="p-2">
                                                {item.user.fullName}
                                            </td>

                                            <td className="p-2">
                                                {item.exam.title}
                                            </td>

                                            <td className="p-2 font-semibold">
                                                {item.score}
                                            </td>

                                            <td className="p-2 flex items-center gap-1">
                                                <Clock size={14} />
                                                {getTimeTaken(
                                                    item.startTime,
                                                    item.endTime
                                                )}
                                            </td>

                                            <td className="p-2">
                                                {item.tabSwitchCount}
                                            </td>

                                            <td className="p-2">
                                                <span
                                                    className={`px-2 py-1 rounded text-xs ${getStatusBadge(
                                                        item
                                                    )}`}
                                                >
                                                    {item.isSuspicious
                                                        ? "Suspicious"
                                                        : item.passed
                                                            ? "Passed"
                                                            : "Failed"}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
};

export default LeaderBoard;