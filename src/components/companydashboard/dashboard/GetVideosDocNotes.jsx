import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { makeRequest } from "../../../axios";
import { Trash2 } from "lucide-react";

const GetVideosDocNotes = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();

    const [videos, setVideos] = useState([]);
    const [materials, setMaterials] = useState([]);
    const [loading, setLoading] = useState(false);

    // ===========================
    // 🔥 FETCH DATA (REAL API)
    // ===========================
    const fetchData = async () => {
        try {
            setLoading(true);

            const [videoRes, materialRes] = await Promise.all([
                makeRequest.get(`/courses/${courseId}/videos`),
                makeRequest.get(`/courses/${courseId}/materials`)
            ]);

            setVideos(videoRes.data?.data || []);
            setMaterials(materialRes.data?.data || []);

        } catch (err) {
            console.error("API Error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [courseId]);

    // ===========================
    // 🗑 DELETE VIDEO
    // ===========================
    const deleteVideo = async (videoId) => {
        try {
            await makeRequest.delete(`/courses/videos/${videoId}`);
            setVideos((prev) => prev.filter((v) => v.id !== videoId));
        } catch (err) {
            console.error(err);
        }
    };

    // ===========================
    // 🗑 DELETE DOCUMENT / NOTE
    // ===========================
    const deleteDocument = async (docId) => {
        try {
            await makeRequest.delete(`/courses/documents/${docId}`);
            setMaterials((prev) => prev.filter((m) => m.id !== docId));
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-6 space-y-6">

            {/* HEADER */}
            <div className="flex justify-between items-center">
                <h1 className="text-xl font-bold">
                    Course Materials (ID: {courseId})
                </h1>

                <button
                    onClick={() => navigate(-1)}
                    className="bg-gray-500 text-white px-3 py-1 rounded"
                >
                    Back
                </button>
            </div>

            {loading ? (
                <p className="text-center">Loading...</p>
            ) : (
                <>
                    {/* ================= VIDEO SECTION ================= */}
                    <div>
                        <h2 className="text-lg font-semibold mb-3">Videos</h2>

                        {videos.length === 0 ? (
                            <p className="text-gray-400">No videos available</p>
                        ) : (
                            <div className="grid grid-cols-2 gap-4">
                                {videos.map((video) => (
                                    <div
                                        key={video.id}
                                        className="border p-3 rounded shadow relative hover:shadow-md transition"
                                    >
                                        <Trash2
                                            size={18}
                                            className="absolute top-2 right-2 text-red-500 cursor-pointer"
                                            onClick={() => deleteVideo(video.id)}
                                        />

                                        <h3 className="font-semibold">{video.title}</h3>

                                        <a
                                            href={video.youtubeUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-blue-500 text-sm"
                                        >
                                            Watch Video
                                        </a>

                                        <p className="text-xs text-gray-500 mt-1">
                                            Duration: {video.duration}s
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* ================= MATERIALS ================= */}
                    <div>
                        <h2 className="text-lg font-semibold mb-3">Notes & Documents</h2>

                        {materials.length === 0 ? (
                            <p className="text-gray-400">No materials available</p>
                        ) : (
                            <div className="grid grid-cols-2 gap-4">
                                {materials.map((item) => (
                                    <div
                                        key={item.id}
                                        className="border p-3 rounded shadow relative hover:shadow-md transition"
                                    >
                                        <Trash2
                                            size={18}
                                            className="absolute top-2 right-2 text-red-500 cursor-pointer"
                                            onClick={() => deleteDocument(item.id)}
                                        />

                                        <h3 className="font-semibold">{item.title}</h3>

                                        <p className="text-sm text-gray-500">
                                            Type: {item.type}
                                        </p>

                                        {/* NOTE */}
                                        {item.type === "NOTE" && (
                                            <p className="text-xs mt-2 text-gray-700">
                                                {item.fileUrl}
                                            </p>
                                        )}

                                        {/* DOCUMENT */}
                                        {item.type === "DOCUMENT" && (
                                            <a
                                                href={item.fileUrl}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-blue-500 text-sm"
                                            >
                                                Download File
                                            </a>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default GetVideosDocNotes;