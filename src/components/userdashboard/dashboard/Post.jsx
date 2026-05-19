import { useEffect, useState } from "react";
import { makeRequest } from "../../../axios";
import { Image, Trash2, Edit2, Check, X } from "lucide-react";
import { motion } from "framer-motion";
import CommentsSection from "./CommentsSection";
import LikesSection from "./LikesSection";

const Post = () => {
  const [posts, setPosts] = useState([]);
  const [content, setContent] = useState("");

  const [files, setFiles] = useState([]);
  const [editingPostId, setEditingPostId] = useState(null);
  const [editContent, setEditContent] = useState("");
  const [editFiles, setEditFiles] = useState([]);

  const [loading, setLoading] = useState(false);

  // Apply Job States
  const [resumeFile, setResumeFile] = useState(null);
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [appliedJobs, setAppliedJobs] = useState([]);

  // Toast
  const [toast, setToast] = useState(null);

  const currentUser = JSON.parse(localStorage.getItem("communityHub"));

  // Toast Helper
  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Fetch Posts
  const fetchPosts = async () => {
    try {
      const res = await makeRequest.get("/posts/feed");

      if (res.data.status === "SUCCESS") {
        setPosts(res.data.data);
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to load posts", "error");
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // File Handlers
  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const handleEditFileChange = (e) => {
    setEditFiles(Array.from(e.target.files));
  };

  // Create Post
  const handleCreatePost = async () => {
    if (!content.trim() && files.length === 0) {
      showToast("Write something or add media", "error");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("content", content);

      files.forEach((file) => {
        formData.append("media", file);
      });

      const res = await makeRequest.post("/posts/multiple", formData);

      if (res.data.status === "SUCCESS") {
        setPosts((prev) => [res.data.data, ...prev]);
        setContent("");
        setFiles([]);
        showToast("Post created successfully 🚀");
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to create post", "error");
    } finally {
      setLoading(false);
    }
  };

  // Delete Post
  const handleDelete = async (id, ownerId) => {
    if (currentUser?.userId !== ownerId) return;

    try {
      await makeRequest.delete(`/posts/${id}`);
      setPosts((prev) => prev.filter((p) => p.id !== id));
      showToast("Post deleted successfully");
    } catch (err) {
      console.error(err);
      showToast("Delete failed", "error");
    }
  };

  // Edit Post
  const handleEdit = async (id, ownerId) => {
    if (currentUser?.userId !== ownerId) return;

    try {
      const formData = new FormData();
      formData.append("content", editContent);

      editFiles.forEach((file) => {
        formData.append("media", file);
      });

      const res = await makeRequest.put(`/posts/${id}`, formData);

      if (res.data.status === "SUCCESS") {
        setPosts((prev) =>
          prev.map((p) => (p.id === id ? res.data.data : p))
        );

        setEditingPostId(null);
        setEditFiles([]);
        showToast("Post updated successfully");
      }
    } catch (err) {
      console.error(err);
      showToast("Update failed", "error");
    }
  };

  // Apply Job
  const handleApply = async (jobId) => {
    if (!resumeFile) {
      showToast("Please upload resume", "error");
      return;
    }

    try {
      setApplyingJobId(jobId);

      const formData = new FormData();
      formData.append("resume", resumeFile);

      await makeRequest.post(`/jobs/${jobId}/apply-resume`, formData);

      setAppliedJobs((prev) => [...prev, jobId]);
      setResumeFile(null);

      showToast("Applied successfully ✅");
    } catch (err) {
      console.error(err);
      showToast("Already applied or error occurred", "error");
    } finally {
      setApplyingJobId(null);
    }
  };

  // Ownership Check
  const isOwner = (post) =>
    currentUser?.userId === post.user?.id;

  return (
    <div className="max-w-3xl mx-auto py-6 px-4 space-y-6">

  {/* Toast */}
  {toast && (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`fixed top-5 right-5 px-4 py-2 rounded-lg text-white shadow-lg z-50 ${
        toast.type === "error" ? "bg-red-500" : "bg-green-600"
      }`}
    >
      {toast.message}
    </motion.div>
  )}

  {/* ✨ Create Post Card */}
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white border border-gray-200 rounded-2xl shadow-sm p-4 space-y-4"
  >
    <input
      type="text"
      placeholder="What's on your mind?"
      value={content}
      onChange={(e) => setContent(e.target.value)}
      className="w-full bg-gray-100 px-4 py-3 rounded-full outline-none focus:ring-2 focus:ring-indigo-500 transition"
    />

    {files.length > 0 && (
      <div className="grid grid-cols-2 gap-2">
        {files.map((file, i) => (
          <img
            key={i}
            src={URL.createObjectURL(file)}
            className="h-36 w-full object-cover rounded-xl"
            alt=""
          />
        ))}
      </div>
    )}

    <div className="flex justify-between items-center">
      <label className="flex items-center gap-2 cursor-pointer text-gray-500 hover:text-indigo-600 transition">
        <Image size={18} />
        Photo
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
      </label>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleCreatePost}
        disabled={loading}
        className="bg-indigo-600 text-white px-5 py-2 rounded-full shadow hover:bg-indigo-700 transition"
      >
        {loading ? "Posting..." : "Post"}
      </motion.button>
    </div>
  </motion.div>

  {/* 📰 Posts Feed */}
  <div className="space-y-6">
    {posts.map((post) => {
      const isJobPost = post.jobId !== null;
      const isApplied = appliedJobs.includes(post.jobId);

      return (
        <motion.div
          key={post.id}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          whileHover={{ y: -2 }}
          className={`rounded-2xl border shadow-sm p-5 space-y-4 transition ${
            isJobPost
              ? "bg-blue-50 border-blue-200"
              : "bg-white border-gray-200"
          }`}
        >

          {/* Header */}
          <div className="flex justify-between items-start">
            <div>
              <p className="font-semibold text-gray-800">
                {post.user.fullName}
              </p>
              <p className="text-xs text-gray-400">
                {new Date(post.createdAt).toLocaleString()}
              </p>
            </div>

            <div className="flex items-center gap-3">

              {/* Apply */}
              {isJobPost && (
                <div className="flex flex-col items-end gap-1">
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={(e) =>
                      setResumeFile(e.target.files[0])
                    }
                    className="text-xs"
                  />

                  <button
                    onClick={() => handleApply(post.jobId)}
                    disabled={
                      isApplied ||
                      applyingJobId === post.jobId
                    }
                    className={`px-4 py-1.5 rounded-full text-white text-xs ${
                      isApplied
                        ? "bg-gray-400"
                        : "bg-green-600 hover:bg-green-700"
                    }`}
                  >
                    {isApplied
                      ? "Applied"
                      : applyingJobId === post.jobId
                      ? "Applying..."
                      : "Apply"}
                  </button>
                </div>
              )}

              {/* Owner Actions */}
              {isOwner(post) && (
                <div className="flex gap-2">
                  <motion.div whileHover={{ scale: 1.2 }}>
                    <Edit2
                      size={18}
                      className="cursor-pointer text-gray-500 hover:text-blue-500"
                      onClick={() => {
                        setEditingPostId(post.id);
                        setEditContent(post.content || "");
                      }}
                    />
                  </motion.div>

                  <motion.div whileHover={{ scale: 1.2 }}>
                    <Trash2
                      size={18}
                      className="cursor-pointer text-gray-500 hover:text-red-500"
                      onClick={() =>
                        handleDelete(post.id, post.user.id)
                      }
                    />
                  </motion.div>
                </div>
              )}
            </div>
          </div>

          {/* Content */}
          {editingPostId === post.id ? (
            <div className="space-y-3">
              <textarea
                value={editContent}
                onChange={(e) =>
                  setEditContent(e.target.value)
                }
                className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-indigo-500 outline-none"
              />

              <input type="file" multiple onChange={handleEditFileChange} />

              <div className="flex gap-2">
                <button
                  onClick={() =>
                    handleEdit(post.id, post.user.id)
                  }
                  className="bg-green-600 text-white px-3 py-1 rounded-lg"
                >
                  <Check size={16} />
                </button>

                <button
                  onClick={() => setEditingPostId(null)}
                  className="bg-gray-400 text-white px-3 py-1 rounded-lg"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="text-gray-800 leading-relaxed">
                {post.content}
              </p>

              {/* Media */}
              {post.media?.length > 0 && (
                <div className="grid grid-cols-2 gap-2">
                  {post.media.map((m) => (
                    <img
                      key={m.id}
                      src={m.mediaUrl}
                      className="w-full h-56 object-cover rounded-xl hover:scale-[1.02] transition"
                      alt=""
                    />
                  ))}
                </div>
              )}

              {/* Divider */}
              <div className="border-t border-gray-200 pt-3 space-y-3">

                {/* Likes */}
                <LikesSection postId={post.id} />

                {/* Comments */}
                <CommentsSection postId={post.id} />

              </div>
            </>
          )}
        </motion.div>
      );
    })}
  </div>
</div>
  );
};

export default Post;