import React, { useEffect, useState } from "react";
import { makeRequest } from "../../../axios";
import { Trash2, Plus, Pencil, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

const FALLBACK_IMG = "https://picsum.photos/400/200";

const Courses = () => {
    const currentUser = JSON.parse(localStorage.getItem("communityHub"));
    const navigate = useNavigate();

    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(false);

    const [page, setPage] = useState(0);
    const [search, setSearch] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    // 🔥 MODAL STATE
    const [showModal, setShowModal] = useState(false);
    const [activeTab, setActiveTab] = useState("video");
    const [selectedCourseId, setSelectedCourseId] = useState(null);

    // 🔥 FORM STATES
    const [videoForm, setVideoForm] = useState({
        title: "",
        youtubeUrl: "",
        duration: "",
    });

    const [notesForm, setNotesForm] = useState({
        title: "",
        content: "",
    });

    const [docForm, setDocForm] = useState({
        title: "",
        file: null,
    });

    const [form, setForm] = useState({
        title: "",
        description: "",
        category: "",
        price: "",
        level: "",
        isPaid: true,
    });

    const [thumbnailFile, setThumbnailFile] = useState(null);

    const getValidImage = (url) => {
        if (!url) return FALLBACK_IMG;
        if (!url.match(/\.(jpeg|jpg|png|webp)$/)) return FALLBACK_IMG;
        return url;
    };

    const fetchCourses = async () => {
        try {
            setLoading(true);
            const res = await makeRequest.get(
                `/courses?page=${page}&size=10&search=${search}`
            );

            if (res.data.status === "SUCCESS") {
                setCourses(res.data.data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCourses();
    }, [page, search]);

    const handleSubmit = async () => {
        try {
            const payload = {
                title: form.title,
                description: form.description,
                category: form.category,
                price: Number(form.price),
                level: form.level,
                instructorId: currentUser.userId,
                isPaid: Number(form.price) > 0,
            };

            const formData = new FormData();

            formData.append("data", JSON.stringify(payload)); // 🔥 IMPORTANT
            formData.append("thumbnail", thumbnailFile);      // 🔥 FILE

            if (editingId) {
                await makeRequest.put(`/courses/${editingId}`, formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
            } else {
                await makeRequest.post("/courses", formData, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
            }

            alert("Course Saved ✅");

            resetForm();
            fetchCourses();

        } catch (err) {
            console.error(err);
        }
    };

    const handleEdit = (course) => {
        setEditingId(course.id);
        setForm({
            title: course.title,
            description: course.description,
            category: course.category,
            price: course.price,
            level: course.level,
            thumbnailUrl: course.thumbnailUrl,
            isPaid: course.price > 0,
        });
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        try {
            await makeRequest.delete(`/courses/${id}`);
            setCourses((prev) => prev.filter((c) => c.id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const resetForm = () => {
        setShowForm(false);
        setEditingId(null);

        setForm({
            title: "",
            description: "",
            category: "",
            price: "",
            level: "",
            isPaid: true,
        });

        setThumbnailFile(null); // 🔥 ADD THIS
    };

    // 🔥 OPEN MODAL
    const openModal = (courseId) => {
        setSelectedCourseId(courseId);
        setShowModal(true);
        setActiveTab("video");
    };

    const resetContentForms = () => {
        setVideoForm({
            title: "",
            youtubeUrl: "",
            duration: "",
        });

        setNotesForm({
            title: "",
            content: "",
        });

        setDocForm({
            title: "",
            file: null,
        });
    };

    // ===========================
    // 🚀 API CALLS
    // ===========================

    const addVideo = async () => {
        try {
            await makeRequest.post(
                `/courses/${selectedCourseId}/videos`,
                null,
                {
                    params: {
                        title: videoForm.title,
                        youtubeUrl: videoForm.youtubeUrl,
                        duration: videoForm.duration,
                    },
                }
            );
            alert("Video Added ✅");
            setShowModal(false);   // ✅ CLOSE MODAL
            resetContentForms();
        } catch (err) {
            console.error(err);
        }
    };

    const addNotes = async () => {
        try {
            await makeRequest.post(
                `/courses/${selectedCourseId}/notes`,
                null,
                {
                    params: {
                        title: notesForm.title,
                        content: notesForm.content,
                    },
                }
            );
            alert("Notes Added ✅");
            setShowModal(false);   // ✅ CLOSE MODAL
            resetContentForms();
        } catch (err) {
            console.error(err);
        }
    };

    const addDocument = async () => {
        try {
            const formData = new FormData();
            formData.append("file", docForm.file);

            await makeRequest.post(
                `/courses/${selectedCourseId}/documents?title=${docForm.title}`,
                formData
            );

            alert("Document Uploaded ✅");
            setShowModal(false);   // ✅ CLOSE MODAL
            resetContentForms();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">

            {/* HEADER */}
            <div className="flex justify-between items-center">
                <input
                    type="text"
                    placeholder="Search courses..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="border px-4 py-2 rounded-lg w-1/3"
                />

                <button
                    onClick={() => {
                        resetForm();
                        setShowForm(true);
                    }}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                >
                    <Plus size={16} />
                    Create Course
                </button>
            </div>

            {/* GRID */}
            <div className="grid grid-cols-3 gap-6">
                {courses.map((course) => (
                    <div key={course.id} className="bg-white rounded-xl shadow p-4">
                        <img
                            src={getValidImage(course.thumbnailUrl)}
                            className="h-40 w-full object-cover rounded"
                        />

                        <h3 className="mt-2 font-semibold">{course.title}</h3>

                        <p className="text-sm text-gray-500 line-clamp-2">
                            {course.description}
                        </p>

                        <div className="flex justify-between text-sm">
                            <span>{course.level}</span>
                            <span className="font-semibold">₹{course.price}</span>
                        </div>

                        <p className="text-xs text-gray-400">
                            Instructor: {course.instructorName}
                        </p>

                        <div className="flex flex-wrap justify-between mt-2">
                            <button
                                onClick={() => openModal(course.id)}
                                className="bg-green-600 text-white px-3 py-1 rounded"
                            >
                                Add
                            </button>

                            <button
                                onClick={() => navigate(`/company/materials/${course.id}`)}
                                className="bg-green-600 text-white px-3 py-1 rounded"
                            >
                                Get Materials
                            </button>

                            <div className="flex gap-2">
                                <Pencil
                                    size={16}
                                    onClick={() => handleEdit(course)}
                                    className="cursor-pointer text-blue-500"
                                />
                                <Trash2
                                    size={16}
                                    onClick={() => handleDelete(course.id)}
                                    className="cursor-pointer text-red-500"
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* ========================= */}
            {/* 🔥 MODAL */}
            {/* ========================= */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
                    <div className="bg-white w-[500px] rounded-xl p-5">

                        {/* HEADER */}
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="font-semibold text-lg">Add Content</h2>
                            <X onClick={() => setShowModal(false)} className="cursor-pointer" />
                        </div>

                        {/* TABS */}
                        <div className="flex gap-4 mb-4">
                            {["video", "notes", "docs"].map((tab) => (
                                <button
                                    key={tab}
                                    onClick={() => setActiveTab(tab)}
                                    className={`px-3 py-1 rounded ${activeTab === tab
                                        ? "bg-indigo-600 text-white"
                                        : "bg-gray-200"
                                        }`}
                                >
                                    {tab.toUpperCase()}
                                </button>
                            ))}
                        </div>

                        {/* VIDEO */}
                        {activeTab === "video" && (
                            <div className="space-y-3">
                                <input
                                    placeholder="Title"
                                    className="border p-2 w-full"
                                    onChange={(e) =>
                                        setVideoForm({ ...videoForm, title: e.target.value })
                                    }
                                />
                                <input
                                    placeholder="YouTube URL"
                                    className="border p-2 w-full"
                                    onChange={(e) =>
                                        setVideoForm({
                                            ...videoForm,
                                            youtubeUrl: e.target.value,
                                        })
                                    }
                                />
                                <input
                                    placeholder="Duration"
                                    className="border p-2 w-full"
                                    onChange={(e) =>
                                        setVideoForm({
                                            ...videoForm,
                                            duration: e.target.value,
                                        })
                                    }
                                />

                                <button
                                    onClick={addVideo}
                                    className="bg-green-600 text-white px-4 py-2 rounded"
                                >
                                    Submit Video
                                </button>
                            </div>
                        )}

                        {/* NOTES */}
                        {activeTab === "notes" && (
                            <div className="space-y-3">
                                <input
                                    placeholder="Title"
                                    className="border p-2 w-full"
                                    onChange={(e) =>
                                        setNotesForm({ ...notesForm, title: e.target.value })
                                    }
                                />
                                <textarea
                                    placeholder="Content"
                                    className="border p-2 w-full"
                                    onChange={(e) =>
                                        setNotesForm({
                                            ...notesForm,
                                            content: e.target.value,
                                        })
                                    }
                                />

                                <button
                                    onClick={addNotes}
                                    className="bg-green-600 text-white px-4 py-2 rounded"
                                >
                                    Submit Notes
                                </button>
                            </div>
                        )}

                        {/* DOCUMENT */}
                        {activeTab === "docs" && (
                            <div className="space-y-3">
                                <input
                                    placeholder="Title"
                                    className="border p-2 w-full"
                                    onChange={(e) =>
                                        setDocForm({ ...docForm, title: e.target.value })
                                    }
                                />

                                <input
                                    type="file"
                                    onChange={(e) =>
                                        setDocForm({
                                            ...docForm,
                                            file: e.target.files[0],
                                        })
                                    }
                                />

                                <button
                                    onClick={addDocument}
                                    className="bg-green-600 text-white px-4 py-2 rounded"
                                >
                                    Upload Document
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}


            {/* ========================= */}
            {/* 🔥 CREATE / EDIT COURSE MODAL */}
            {/* ========================= */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
                    <div className="bg-white w-[500px] rounded-xl p-5 space-y-3">

                        <div className="flex justify-between items-center">
                            <h2 className="font-semibold text-lg">
                                {editingId ? "Edit Course" : "Create Course"}
                            </h2>
                            <X onClick={resetForm} className="cursor-pointer" />
                        </div>

                        <input
                            placeholder="Title"
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            className="border p-2 w-full rounded"
                        />

                        <textarea
                            placeholder="Description"
                            value={form.description}
                            onChange={(e) =>
                                setForm({ ...form, description: e.target.value })
                            }
                            className="border p-2 w-full rounded"
                        />

                        <div className="grid grid-cols-2 gap-3">
                            <input
                                placeholder="Category"
                                value={form.category}
                                onChange={(e) =>
                                    setForm({ ...form, category: e.target.value })
                                }
                                className="border p-2 rounded"
                            />

                            <input
                                placeholder="Level"
                                value={form.level}
                                onChange={(e) =>
                                    setForm({ ...form, level: e.target.value })
                                }
                                className="border p-2 rounded"
                            />

                            <input
                                type="number"
                                placeholder="Price"
                                value={form.price}
                                onChange={(e) =>
                                    setForm({ ...form, price: e.target.value })
                                }
                                className="border p-2 rounded"
                            />

                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => setThumbnailFile(e.target.files[0])}
                                className="border p-2 rounded col-span-2"
                            />
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={handleSubmit}
                                className="bg-green-600 text-white px-4 py-2 rounded"
                            >
                                {editingId ? "Update" : "Create"}
                            </button>

                            <button
                                onClick={resetForm}
                                className="bg-gray-400 text-white px-4 py-2 rounded"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default Courses;