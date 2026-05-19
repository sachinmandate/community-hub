import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { makeRequest } from "../../../axios";
import { motion } from "framer-motion";

const UserProfile = () => {
    const { userId } = useParams();

    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    const currentUser = JSON.parse(localStorage.getItem("communityHub"));

    // 🔤 Avatar Helpers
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

    // 🔄 Fetch Profile
    const fetchProfile = async () => {
        try {
            const res = await makeRequest.get(`/users/${userId}`);
            if (res.data.status === "SUCCESS") {
                setProfile(res.data.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (userId) fetchProfile();
    }, [userId]);

    // ➕ SEND REQUEST
    const handleConnect = async () => {
        try {
            setActionLoading(true);
            await makeRequest.post(`/connections/send/${profile.id}`);
            setProfile((prev) => ({ ...prev, relationStatus: "REQUEST_SENT" }));
        } catch (err) {
            console.error(err);
        } finally {
            setActionLoading(false);
        }
    };

    // ✅ ACCEPT
    const handleAccept = async () => {
        try {
            setActionLoading(true);
            await makeRequest.put(`/connections/accept/${profile.relationId}`);
            setProfile((prev) => ({ ...prev, relationStatus: "CONNECTED" }));
        } catch (err) {
            console.error(err);
        } finally {
            setActionLoading(false);
        }
    };

    // ❌ REJECT
    const handleReject = async () => {
        try {
            setActionLoading(true);
            await makeRequest.put(`/connections/reject/${profile.relationId}`);
            setProfile((prev) => ({ ...prev, relationStatus: "REJECTED" }));
        } catch (err) {
            console.error(err);
        } finally {
            setActionLoading(false);
        }
    };

    // ❌ REMOVE FRIEND
    const handleRemove = async () => {
        try {
            setActionLoading(true);
            await makeRequest.delete(`/connections/${profile.relationId}`);
            setProfile((prev) => ({ ...prev, relationStatus: "NONE" }));
        } catch (err) {
            console.error(err);
        } finally {
            setActionLoading(false);
        }
    };

    // 🎯 Button Base
    const baseBtn =
        "px-4 py-2 rounded-xl text-sm font-medium shadow-sm transition disabled:opacity-60";

    // 🎯 Button Logic
    const renderActionButton = () => {
        switch (profile.relationStatus) {
            case "SELF":
                return (
                    <button className={`${baseBtn} bg-gray-500 text-white`}>
                        Edit Profile
                    </button>
                );

            case "NONE":
                return (
                    <button
                        onClick={handleConnect}
                        disabled={actionLoading}
                        className={`${baseBtn} bg-indigo-600 hover:bg-indigo-700 text-white`}
                    >
                        Connect
                    </button>
                );

            case "REQUEST_SENT":
                return (
                    <button
                        className={`${baseBtn} bg-yellow-500 text-white cursor-not-allowed`}
                        disabled
                    >
                        Pending ⏳
                    </button>
                );

            case "REQUEST_RECEIVED":
                return (
                    <div className="flex gap-2">
                        <button
                            onClick={handleAccept}
                            disabled={actionLoading}
                            className={`${baseBtn} bg-green-600 hover:bg-green-700 text-white`}
                        >
                            Accept
                        </button>

                        <button
                            onClick={handleReject}
                            disabled={actionLoading}
                            className={`${baseBtn} bg-red-500 hover:bg-red-600 text-white`}
                        >
                            Reject
                        </button>
                    </div>
                );

            case "CONNECTED":
                return (
                    <div className="flex gap-2">
                        <button
                            className={`${baseBtn} bg-gray-400 text-white cursor-not-allowed`}
                            disabled
                        >
                            Friends ✅
                        </button>

                        <button
                            onClick={handleRemove}
                            disabled={actionLoading}
                            className={`${baseBtn} bg-red-500 hover:bg-red-600 text-white`}
                        >
                            Remove
                        </button>
                    </div>
                );

            case "REJECTED":
                return (
                    <button
                        onClick={handleConnect}
                        disabled={actionLoading}
                        className={`${baseBtn} bg-indigo-600 hover:bg-indigo-700 text-white`}
                    >
                        Connect Again
                    </button>
                );

            default:
                return null;
        }
    };

    if (loading) return <p className="text-center mt-10">Loading...</p>;
    if (!profile) return <p className="text-center mt-10">User not found</p>;

    return (
        <div className="max-w-5xl mx-auto py-8 px-4">
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-gray-200 rounded-3xl shadow-sm overflow-hidden"
            >
                {/* Cover */}
                <div className="h-40 bg-gradient-to-r from-indigo-500 to-purple-600" />

                {/* Profile */}
                <div className="px-6 pb-6 relative">
                    {/* Avatar */}
                    {profile.profileImage ? (
                        <img
                            src={profile.profileImage}
                            className="w-28 h-28 rounded-full object-cover border-4 border-white absolute -top-14 shadow-md"
                            alt=""
                        />
                    ) : (
                        <div
                            className={`w-28 h-28 rounded-full flex items-center justify-center text-white text-3xl font-bold border-4 border-white absolute -top-14 shadow-md ${getColor(
                                profile.fullName
                            )}`}
                        >
                            {getInitial(profile.fullName)}
                        </div>
                    )}

                    {/* Button */}
                    <div className="flex justify-end mt-3">
                        {renderActionButton()}
                    </div>

                    {/* Info */}
                    <div className="mt-16">
                        <h2 className="text-2xl font-semibold text-gray-800">
                            {profile.fullName}
                        </h2>
                        <p className="text-gray-500 text-sm">{profile.email}</p>
                        <p className="text-indigo-600 text-sm font-medium mt-1">
                            {profile.role}
                        </p>
                    </div>
                </div>

                {/* Divider */}
                <div className="border-t border-gray-200" />

                {/* Content */}
                <div className="p-6 space-y-6">
                    {/* About */}
                    <div>
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">
                            About
                        </h3>
                        <p className="text-gray-600">
                            {profile.bio || "No bio available"}
                        </p>
                    </div>

                    {/* Details */}
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div className="bg-gray-50 p-4 rounded-xl">
                            <p className="text-xs text-gray-400">Location</p>
                            <p className="text-gray-700 font-medium">
                                {profile.location || "N/A"}
                            </p>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-xl">
                            <p className="text-xs text-gray-400">Headline</p>
                            <p className="text-gray-700 font-medium">
                                {profile.headline || "N/A"}
                            </p>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-xl">
                            <p className="text-xs text-gray-400">Skills</p>
                            <p className="text-gray-700 font-medium">
                                {profile.skills || "N/A"}
                            </p>
                        </div>

                        <div className="bg-gray-50 p-4 rounded-xl">
                            <p className="text-xs text-gray-400">Website</p>
                            <p className="text-indigo-600 font-medium break-all">
                                {profile.website || "N/A"}
                            </p>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="text-xs text-gray-400 border-t pt-4">
                        Joined on{" "}
                        {new Date(profile.createdAt).toLocaleDateString()}
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default UserProfile;