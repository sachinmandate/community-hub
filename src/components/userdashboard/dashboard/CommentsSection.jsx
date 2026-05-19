import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { makeRequest } from "../../../axios";
import {
    Send,
    Edit2,
    Trash2,
    Check,
    X,
    MessageCircle,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const CommentsSection = ({ postId }) => {
    const navigate = useNavigate();

    const currentUser = JSON.parse(localStorage.getItem("communityHub"));

    const [comments, setComments] = useState([]);
    const [open, setOpen] = useState(false);
    const [newComment, setNewComment] = useState("");
    const [loading, setLoading] = useState(false);

    const [editingId, setEditingId] = useState(null);
    const [editText, setEditText] = useState("");

    // ==============================
    // FETCH COMMENTS
    // ==============================
    const fetchComments = async () => {
        try {
            const res = await makeRequest.get(`/posts/comments/${postId}`);

            if (res.data.status === "SUCCESS") {
                setComments(res.data.data || []);
            }
        } catch (error) {
            console.error("Fetch comments error:", error);
        }
    };

    // Load comments only when opened
    useEffect(() => {
        if (open) {
            fetchComments();
        }
    }, [open, postId]);

    // ==============================
    // NAVIGATE TO USER PROFILE
    // ==============================
    const handleUserProfileClick = (userId) => {
        navigate(`/user/dashboard/userprofile/${userId}`);
    };

    // ==============================
    // ADD COMMENT
    // ==============================
    const handleAddComment = async () => {
        if (!newComment.trim()) return;

        try {
            setLoading(true);

            const res = await makeRequest.post(`/posts/comments/${postId}`, {
                comment: newComment,
            });

            if (res.data.status === "SUCCESS") {
                await fetchComments();
                setNewComment("");
            }
        } catch (error) {
            console.error("Add comment error:", error);
        } finally {
            setLoading(false);
        }
    };

    // ==============================
    // EDIT COMMENT
    // ==============================
    const handleEditComment = async (commentId) => {
        if (!editText.trim()) return;

        try {
            const res = await makeRequest.put(`/posts/comments/${commentId}`, {
                comment: editText,
            });

            if (res.data.status === "SUCCESS") {
                await fetchComments();
                setEditingId(null);
                setEditText("");
            }
        } catch (error) {
            console.error("Edit comment error:", error);
        }
    };

    // ==============================
    // DELETE COMMENT
    // ==============================
    const handleDeleteComment = async (commentId) => {
        try {
            await makeRequest.delete(`/posts/comments/${commentId}`);
            await fetchComments();
        } catch (error) {
            console.error("Delete comment error:", error);
        }
    };

    return (
        <div className="pt-4 border-t border-gray-200">
            {/* Toggle Comments */}
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className="w-full flex items-center justify-between text-gray-600 hover:text-indigo-600 transition"
            >
                <div className="flex items-center gap-2">
                    <MessageCircle size={18} />
                    <span>Comments</span>
                </div>

                {comments.length > 0 && <span>{comments.length}</span>}
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{
                            opacity: 1,
                            height: "auto",
                        }}
                        exit={{
                            opacity: 0,
                            height: 0,
                        }}
                        className="mt-4 space-y-4 overflow-hidden"
                    >
                        {/* Add Comment */}
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newComment}
                                placeholder="Write a comment..."
                                onChange={(e) =>
                                    setNewComment(e.target.value)
                                }
                                className="flex-1 border rounded-full px-4 py-2 outline-none focus:ring-2 focus:ring-indigo-400"
                            />

                            <button
                                type="button"
                                onClick={handleAddComment}
                                disabled={loading}
                                className="bg-indigo-600 text-white px-4 rounded-full hover:bg-indigo-700 disabled:opacity-50"
                            >
                                <Send size={16} />
                            </button>
                        </div>

                        {/* Comments List */}
                        <div className="space-y-3 max-h-80 overflow-y-auto">
                            {comments.length === 0 ? (
                                <p className="text-sm text-gray-500 text-center">
                                    No comments yet
                                </p>
                            ) : (
                                comments.map((comment) => (
                                    <motion.div
                                        key={comment.id}
                                        initial={{
                                            opacity: 0,
                                            y: 10,
                                        }}
                                        animate={{
                                            opacity: 1,
                                            y: 0,
                                        }}
                                        className="bg-gray-50 p-3 rounded-xl shadow-sm"
                                    >
                                        <div className="flex justify-between items-start gap-3">
                                            {/* Left */}
                                            <div className="flex gap-3">
                                                {/* Clickable Profile Image */}
                                                <img
                                                    src={
                                                        comment.user?.profileImage ||
                                                        "https://via.placeholder.com/40"
                                                    }
                                                    alt={comment.user?.fullName}
                                                    onClick={() =>
                                                        handleUserProfileClick(
                                                            comment.user?.id
                                                        )
                                                    }
                                                    className="w-10 h-10 rounded-full object-cover cursor-pointer hover:scale-105 transition"
                                                />

                                                <div>
                                                    {/* Clickable Full Name */}
                                                    <p
                                                        onClick={() =>
                                                            handleUserProfileClick(
                                                                comment.user?.id
                                                            )
                                                        }
                                                        className="font-medium text-sm cursor-pointer hover:text-indigo-600 transition"
                                                    >
                                                        {comment.user?.fullName}
                                                    </p>

                                                    {editingId === comment.id ? (
                                                        <div className="flex gap-2 mt-2">
                                                            <input
                                                                type="text"
                                                                value={editText}
                                                                onChange={(e) =>
                                                                    setEditText(
                                                                        e.target
                                                                            .value
                                                                    )
                                                                }
                                                                className="border px-3 py-1 rounded-lg"
                                                            />

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleEditComment(
                                                                        comment.id
                                                                    )
                                                                }
                                                                className="text-green-600"
                                                            >
                                                                <Check size={16} />
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setEditingId(
                                                                        null
                                                                    );
                                                                    setEditText(
                                                                        ""
                                                                    );
                                                                }}
                                                                className="text-red-500"
                                                            >
                                                                <X size={16} />
                                                            </button>
                                                        </div>
                                                    ) : (
                                                        <>
                                                            <p className="text-gray-700 text-sm">
                                                                {comment.comment}
                                                            </p>

                                                            <span className="text-xs text-gray-400">
                                                                {new Date(
                                                                    comment.createdAt
                                                                ).toLocaleString()}
                                                            </span>
                                                        </>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Right Actions */}
                                            {comment.user?.id ===
                                                currentUser?.userId && (
                                                <div className="flex gap-2">
                                                    <Edit2
                                                        size={16}
                                                        className="cursor-pointer text-blue-500"
                                                        onClick={() => {
                                                            setEditingId(
                                                                comment.id
                                                            );
                                                            setEditText(
                                                                comment.comment
                                                            );
                                                        }}
                                                    />

                                                    <Trash2
                                                        size={16}
                                                        className="cursor-pointer text-red-500"
                                                        onClick={() =>
                                                            handleDeleteComment(
                                                                comment.id
                                                            )
                                                        }
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </motion.div>
                                ))
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CommentsSection;