import { useState } from "react";
import { makeRequest } from "../../../axios";
import { UserPlus, X, Check, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const SendFriendRequest = () => {
    const [keyword, setKeyword] = useState("");
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    // Avatar Helpers
    const getInitial = (name = "") => name.charAt(0).toUpperCase();

    const getColor = (name = "") => {
        const colors = [
            "bg-indigo-500",
            "bg-purple-500",
            "bg-pink-500",
            "bg-blue-500",
            "bg-green-500",
            "bg-yellow-500",
        ];
        return colors[name.charCodeAt(0) % colors.length];
    };

    // Base Button
    const baseBtn =
        "px-4 py-2 rounded-xl text-sm font-medium shadow-sm transition disabled:opacity-60 flex items-center gap-2";

    const handleSearch = async () => {
        try {
            setLoading(true);

            const res = await makeRequest.post("/users/search", {
                keyword,
                skills: "",
                location: "",
                role: "",
                page: 0,
                size: 10,
                sortBy: "createdAt",
                sortDir: "desc",
            });

            if (res.data.status === "SUCCESS") {
                setUsers(res.data.data.content);
            }
        } catch (err) {
            alert(err?.response?.data?.message || "Failed to search users");
        } finally {
            setLoading(false);
        }
    };

    const updateUser = (id, updates) => {
        setUsers((prev) =>
            prev.map((u) => (u.id === id ? { ...u, ...updates } : u))
        );
    };

    const handleConnect = async (user) => {
        await makeRequest.post(`/connections/send/${user.id}`);
        handleSearch();
    };

    const handleCancel = async (user) => {
        await makeRequest.delete(`/connections/${user.connectionId}`);
        handleSearch();
    };

    const handleAccept = async (user) => {
        await makeRequest.put(`/connections/accept/${user.connectionId}`);
        updateUser(user.id, { connectionStatus: "CONNECTED" });
    };

    const handleReject = async (user) => {
        await makeRequest.put(`/connections/reject/${user.connectionId}`);
        updateUser(user.id, {
            connectionStatus: "NONE",
            connectionId: null,
        });
    };

    const renderButton = (user) => {
        switch (user.connectionStatus) {
            case "NONE":
                return (
                    <button
                        onClick={() => handleConnect(user)}
                        className={`${baseBtn} bg-indigo-600 hover:bg-indigo-700 text-white`}
                    >
                        <UserPlus size={16} /> Connect
                    </button>
                );

            case "PENDING_SENT":
                return (
                    <button
                        onClick={() => handleCancel(user)}
                        className={`${baseBtn} bg-red-500 hover:bg-red-600 text-white`}
                    >
                        <X size={16} /> Cancel
                    </button>
                );

            case "PENDING_RECEIVED":
                return (
                    <div className="flex gap-2">
                        <button
                            onClick={() => handleAccept(user)}
                            className={`${baseBtn} bg-green-600 hover:bg-green-700 text-white`}
                        >
                            <Check size={16} /> Accept
                        </button>
                        <button
                            onClick={() => handleReject(user)}
                            className={`${baseBtn} bg-gray-500 hover:bg-gray-600 text-white`}
                        >
                            <X size={16} /> Reject
                        </button>
                    </div>
                );

            case "CONNECTED":
                return (
                    <button
                        disabled
                        className={`${baseBtn} bg-gray-200 text-gray-600 cursor-not-allowed`}
                    >
                        Connected
                    </button>
                );

            default:
                return null;
        }
    };

    return (
        <div className="max-w-5xl mx-auto py-6 px-4 space-y-6">

            {/* 🔝 Top Tabs */}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-semibold text-gray-800">
                    Find People
                </h2>

                <div className="flex gap-3">
                    <button
                        onClick={() =>
                            navigate("/user/dashboard/acceptfriends")
                        }
                        className="px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition"
                    >
                        Friend Requests
                    </button>

                    <button
                        onClick={() =>
                            navigate("/user/dashboard/myfriends")
                        }
                        className="px-4 py-2 rounded-xl bg-gray-200 text-gray-700 hover:bg-gray-300 transition"
                    >
                        My Friends
                    </button>
                </div>
            </div>

            {/* 🔍 Search */}
            <div className="flex gap-3">
                <input
                    type="text"
                    placeholder="Search by name, skill, location..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    className="flex-1 bg-white px-4 py-3 rounded-xl border border-gray-300 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition" />

                <button
                    onClick={handleSearch}
                    className="bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 transition"
                >
                    {loading ? "Searching..." : "Search"}
                </button>
            </div>

            {/* 👥 Users List */}
            <div className="space-y-4">
                {users.map((user) => (
                    <motion.div
                        key={user.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ y: -2 }}
                        className="flex items-center justify-between bg-white border border-gray-200 rounded-2xl p-4 shadow-sm"
                    >
                        {/* Left */}
                        <div className="flex items-center gap-4">

                            {/* Avatar */}
                            {user.profileImage ? (
                                <img
                                    src={user.profileImage}
                                    className="w-12 h-12 rounded-full object-cover"
                                    alt=""
                                />
                            ) : (
                                <div
                                    className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${getColor(
                                        user.fullName
                                    )}`}
                                >
                                    {getInitial(user.fullName)}
                                </div>
                            )}

                            {/* Info */}
                            <div>
                                <p className="font-medium text-gray-800">
                                    {user.fullName}
                                </p>
                                <p className="text-sm text-gray-500">
                                    {user.headline || "No headline"}
                                </p>
                                <p className="text-xs text-gray-400">
                                    {user.location || "Unknown location"}
                                </p>
                            </div>
                        </div>

                        {/* Right */}
                        <div>{renderButton(user)}</div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default SendFriendRequest;