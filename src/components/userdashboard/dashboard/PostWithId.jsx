import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { makeRequest } from "../../../axios";
import { Heart, Send, Trash2, Edit2, Check, X } from "lucide-react";
import { motion } from "framer-motion";

const PostWithId = () => {
    const { postId } = useParams();
    const navigate = useNavigate();

    const [post, setPost] = useState(null);
    const [loading, setLoading] = useState(true);

    // ❤️ Likes
    const [likesCount, setLikesCount] = useState(0);
    const [isLiked, setIsLiked] = useState(false);
    const [likesList, setLikesList] = useState([]);
    const [showLikes, setShowLikes] = useState(false);

    // 💬 Comments
    const [comments, setComments] = useState([]);
    const [showComments, setShowComments] = useState(false);
    const [newComment, setNewComment] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [editText, setEditText] = useState("");

    const currentUser = JSON.parse(localStorage.getItem("communityHub"));

    // 🔥 Fetch Post
    const fetchPost = async () => {
        const res = await makeRequest.get(`/posts/${postId}`);
        if (res.data.status === "SUCCESS") {
            setPost(res.data.data);
        }
    };

    // ❤️ Fetch Likes
    const fetchLikes = async () => {
        const res = await makeRequest.get(
            `/posts/likes/${postId}?page=0&size=10&currentUserId=${currentUser.userId}`
        );
        if (res.data.status === "SUCCESS") {
            const data = res.data.data;
            setLikesCount(data.totalLikes);
            setIsLiked(data.likedByCurrentUser);
            setLikesList(data.likes);
        }
    };

    // 💬 Fetch Comments
    const fetchComments = async () => {
        const res = await makeRequest.get(`/posts/comments/${postId}`);
        if (res.data.status === "SUCCESS") {
            setComments(res.data.data);
        }
    };

    // ❤️ Like Toggle
    const toggleLike = async () => {
        if (isLiked) {
            await makeRequest.delete(`/posts/likes/${postId}`);
            setLikesCount((prev) => prev - 1);
        } else {
            await makeRequest.post(`/posts/likes/${postId}`);
            setLikesCount((prev) => prev + 1);
        }
        setIsLiked(!isLiked);
    };

    // 🔁 Toggle Panels
    const handleLikesToggle = () => {
        setShowLikes((prev) => {
            const next = !prev;
            if (next) setShowComments(false);
            return next;
        });
    };

    const handleCommentsToggle = () => {
        setShowComments((prev) => {
            const next = !prev;
            if (next) {
                setShowLikes(false);
                fetchComments();
            }
            return next;
        });
    };

    // 💬 Add Comment
    const handleAddComment = async () => {
        if (!newComment.trim()) return;

        await makeRequest.post(`/posts/comments/${postId}`, {
            comment: newComment,
        });

        setNewComment("");
        fetchComments();
    };

    // ✏️ Edit Comment
    const handleEditComment = async (id) => {
        await makeRequest.put(`/posts/comments/${id}`, {
            comment: editText,
        });

        setEditingId(null);
        fetchComments();
    };

    // 🗑 Delete Comment
    const handleDeleteComment = async (id) => {
        await makeRequest.delete(`/posts/comments/${id}`);
        fetchComments();
    };

    useEffect(() => {
        const load = async () => {
            await Promise.all([fetchPost(), fetchLikes()]);
            setLoading(false);
        };
        load();
    }, [postId]);

    if (loading) return <div className="text-center mt-20">Loading...</div>;
    if (!post) return <div className="text-center mt-20">Post not found</div>;

    return (
        <div className="max-w-6xl mx-auto mt-6 px-4 flex gap-6">

            {/* ❤️ Likes Panel */}
            {showLikes && (
                <motion.div
                    initial={{ x: -40, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="w-72 bg-white border border-gray-200 rounded-2xl shadow-sm p-4 h-[80vh] overflow-y-auto"
                >
                    <h3 className="font-semibold text-gray-800 mb-4">Likes</h3>

                    {likesList.length === 0 ? (
                        <p className="text-sm text-gray-400">No likes yet</p>
                    ) : (
                        <div className="space-y-3">
                            {likesList.map((user) => (
                                <div
                                    key={user.likeId}
                                    onClick={() =>
                                        navigate(`/user/dashboard/userprofile/${user.userId}`)
                                    }
                                    className="flex items-center gap-3 p-2 rounded-xl cursor-pointer hover:bg-gray-100 transition"
                                >
                                    <img
                                        src={`https://ui-avatars.com/api/?name=${user.fullName}`}
                                        className="w-9 h-9 rounded-full"
                                        alt=""
                                    />
                                    <span className="text-sm text-gray-700 font-medium">
                                        {user.fullName}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </motion.div>
            )}

            {/* 🧾 Post */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex-1 bg-white border border-gray-200 rounded-3xl shadow-sm p-6 transition`}
            >

                {/* Header */}
                <div className="flex items-center gap-3 mb-4">
                    <img
                        src={`https://ui-avatars.com/api/?name=${post.user.fullName}`}
                        className="w-12 h-12 rounded-full"
                        alt=""
                    />
                    <div>
                        <p className="font-semibold text-gray-800">
                            {post.user.fullName}
                        </p>
                        <p className="text-xs text-gray-400">
                            {new Date(post.createdAt).toLocaleString()}
                        </p>
                    </div>
                </div>

                {/* Content */}
                <p className="text-gray-800 leading-relaxed mb-4 whitespace-pre-line">
                    {post.content}
                </p>

                {/* Media */}
                {post.media?.length > 0 && (
                    <div className="grid grid-cols-2 gap-3 mb-5">
                        {post.media.map((m) => (
                            <img
                                key={m.id}
                                src={m.mediaUrl}
                                className="rounded-2xl h-64 object-cover hover:scale-[1.02] transition"
                                alt=""
                            />
                        ))}
                    </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-6 border-t pt-4">

                    {/* Like */}
                    <button
                        onClick={toggleLike}
                        className={`flex items-center gap-2 text-sm font-medium transition ${isLiked
                                ? "text-red-500"
                                : "text-gray-500 hover:text-red-500"
                            }`}
                    >
                        <Heart size={18} fill={isLiked ? "red" : "none"} />
                        {likesCount}
                    </button>

                    {/* Toggle Likes */}
                    <button
                        onClick={handleLikesToggle}
                        className="text-sm text-gray-500 hover:text-indigo-600 transition"
                    >
                        View Likes
                    </button>

                    {/* Toggle Comments */}
                    <button
                        onClick={handleCommentsToggle}
                        className="text-sm text-gray-500 hover:text-indigo-600 transition"
                    >
                        Comments
                    </button>
                </div>
            </motion.div>

            {/* 💬 Comments Panel */}
            {showComments && (
                <motion.div
                    initial={{ x: 40, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    className="w-80 bg-white border border-gray-200 rounded-2xl shadow-sm p-4 h-[80vh] flex flex-col"
                >
                    <h3 className="font-semibold text-gray-800 mb-3">Comments</h3>

                    {/* Input */}
                    <div className="flex gap-2 mb-3 sticky top-0 bg-white pb-2 z-10">
                        <input
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            className="flex-1 bg-gray-100 px-3 py-2 rounded-full outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="Write a comment..."
                        />
                        <button
                            onClick={handleAddComment}
                            className="bg-indigo-600 text-white px-3 rounded-full hover:bg-indigo-700 transition"
                        >
                            <Send size={14} />
                        </button>
                    </div>

                    {/* List */}
                    <div className="overflow-y-auto flex-1 space-y-3 pr-1">
                        {comments.map((c) => (
                            <div key={c.id} className="p-2 rounded-xl hover:bg-gray-50 transition">

                                {/* User */}
                                <div
                                    onClick={() =>
                                        navigate(`/user/dashboard/userprofile/${c.user.id}`)
                                    }
                                    className="flex items-center gap-2 cursor-pointer"
                                >
                                    <img
                                        src={`https://ui-avatars.com/api/?name=${c.user.fullName}`}
                                        className="w-7 h-7 rounded-full"
                                        alt=""
                                    />
                                    <p className="text-sm font-medium text-gray-700">
                                        {c.user.fullName}
                                    </p>
                                </div>

                                {/* Text / Edit */}
                                {editingId === c.id ? (
                                    <div className="flex items-center gap-2 mt-2">
                                        <input
                                            value={editText}
                                            onChange={(e) => setEditText(e.target.value)}
                                            className="flex-1 bg-gray-100 px-2 py-1 rounded"
                                        />
                                        <Check
                                            size={16}
                                            className="cursor-pointer text-green-600"
                                            onClick={() => handleEditComment(c.id)}
                                        />
                                        <X
                                            size={16}
                                            className="cursor-pointer text-gray-500"
                                            onClick={() => setEditingId(null)}
                                        />
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-600 mt-1 ml-9">
                                        {c.comment}
                                    </p>
                                )}

                                {/* Actions */}
                                {c.user.id === currentUser.userId && editingId !== c.id && (
                                    <div className="flex gap-3 mt-1 ml-9 text-xs text-gray-400">
                                        <span
                                            onClick={() => {
                                                setEditingId(c.id);
                                                setEditText(c.comment);
                                            }}
                                            className="cursor-pointer hover:text-blue-500"
                                        >
                                            Edit
                                        </span>
                                        <span
                                            onClick={() => handleDeleteComment(c.id)}
                                            className="cursor-pointer hover:text-red-500"
                                        >
                                            Delete
                                        </span>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default PostWithId;