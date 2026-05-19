import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { makeRequest } from "../../../axios";
import { Heart, Users } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const LikesSection = ({ postId }) => {
    const navigate = useNavigate();

    const currentUser = JSON.parse(localStorage.getItem("communityHub"));
    const currentUserId = currentUser?.userId;

    const [liked, setLiked] = useState(false);
    const [likesCount, setLikesCount] = useState(0);
    const [likedUsers, setLikedUsers] = useState([]);
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    // ===============================
    // FETCH LIKES DATA
    // ===============================
    const fetchLikesData = async () => {
        try {
            const res = await makeRequest.get(
                `/posts/likes/${postId}?page=0&size=10&currentUserId=${currentUserId}`
            );

            if (res.data.status === "SUCCESS") {
                const data = res.data.data;

                setLikesCount(data.totalLikes || 0);
                setLikedUsers(data.likes || []);
                setLiked(data.likedByCurrentUser || false);
            }
        } catch (error) {
            console.error("Error fetching likes data:", error);
        }
    };

    // ===============================
    // LOAD INITIAL DATA
    // ===============================
    useEffect(() => {
        fetchLikesData();
    }, [postId]);

    // ===============================
    // REFRESH WHEN OPENING LIST
    // ===============================
    useEffect(() => {
        if (open) {
            fetchLikesData();
        }
    }, [open]);

    // ===============================
    // TOGGLE LIKE / UNLIKE
    // ===============================
    const handleToggleLike = async () => {
        try {
            setLoading(true);

            if (liked) {
                const res = await makeRequest.delete(`/posts/likes/${postId}`);

                if (res.data.status === "SUCCESS") {
                    fetchLikesData();
                }
            } else {
                const res = await makeRequest.post(`/posts/likes/${postId}`);

                if (res.data.status === "SUCCESS") {
                    fetchLikesData();
                }
            }
        } catch (error) {
            console.error("Error toggling like:", error);
        } finally {
            setLoading(false);
        }
    };

    // ===============================
    // NAVIGATE TO USER PROFILE
    // ===============================
    const handleUserProfileClick = (userId) => {
        navigate(`/user/dashboard/userprofile/${userId}`);
    };

    return (
        <div className="pt-4 border-t border-gray-200 space-y-3">
            {/* Like Button + Count */}
            <div className="flex items-center justify-between">
                {/* Like / Unlike Button */}
                <button
                    type="button"
                    onClick={handleToggleLike}
                    disabled={loading}
                    className={`flex items-center gap-2 transition ${
                        liked
                            ? "text-red-500"
                            : "text-gray-600 hover:text-red-500"
                    }`}
                >
                    <Heart
                        size={20}
                        fill={liked ? "currentColor" : "none"}
                    />
                    {loading ? "Processing..." : liked ? "Liked" : "Like"}
                </button>

                {/* Likes Count Toggle */}
                <button
                    type="button"
                    onClick={() => setOpen(!open)}
                    className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition"
                >
                    <Users size={18} />
                    Likes ({likesCount})
                </button>
            </div>

            {/* Users Who Liked */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="space-y-3 max-h-72 overflow-y-auto"
                    >
                        {likedUsers.length === 0 ? (
                            <p className="text-sm text-gray-500 text-center">
                                No likes yet
                            </p>
                        ) : (
                            likedUsers.map((user) => (
                                <motion.div
                                    key={user.likeId}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-gray-50 p-3 rounded-xl shadow-sm"
                                >
                                    <div className="flex items-center gap-3">
                                        {/* Clickable Profile Image */}
                                        <img
                                            src={
                                                user.profileImage ||
                                                "https://via.placeholder.com/40"
                                            }
                                            alt={user.fullName}
                                            onClick={() =>
                                                handleUserProfileClick(user.userId)
                                            }
                                            className="w-10 h-10 rounded-full object-cover cursor-pointer hover:scale-105 transition"
                                        />

                                        {/* Clickable Full Name */}
                                        <div>
                                            <p
                                                onClick={() =>
                                                    handleUserProfileClick(user.userId)
                                                }
                                                className="font-medium text-sm cursor-pointer hover:text-indigo-600 transition"
                                            >
                                                {user.fullName}
                                            </p>
                                            {/* <span className="text-xs text-gray-400">
                                                User ID: {user.userId}
                                            </span> */}
                                        </div>
                                    </div>
                                </motion.div>
                            ))
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default LikesSection;