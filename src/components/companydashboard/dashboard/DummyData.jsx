



import React, { useEffect, useState } from "react";
import { makeRequest } from "../../../axios";
import { Trash2, Plus, Pencil } from "lucide-react";

const FALLBACK_IMG = "https://picsum.photos/400/200";

const Courses = () => {
    const currentUser = JSON.parse(localStorage.getItem("communityHub"));

    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(false);

    const [page, setPage] = useState(0);
    const [search, setSearch] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [form, setForm] = useState({
        title: "",
        description: "",
        category: "",
        price: "",
        level: "",
        thumbnailUrl: "",
        isPaid: true,
    });

    // 🔥 Validate Image URL
    const getValidImage = (url) => {
        if (!url) return FALLBACK_IMG;

        // if not actual image link → fallback
        if (!url.match(/\.(jpeg|jpg|png|webp)$/)) {
            return FALLBACK_IMG;
        }

        return url;
    };

    // 🔥 Fetch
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

    // ✅ Create / Update
    const handleSubmit = async () => {
        try {
            const payload = {
                ...form,
                instructorId: currentUser.userId,
                price: Number(form.price),
            };

            if (editingId) {
                await makeRequest.put(`/courses/${editingId}`, payload);
            } else {
                await makeRequest.post("/courses", payload);
            }

            resetForm();
            fetchCourses();
        } catch (err) {
            console.error(err);
        }
    };

    // ✏️ Edit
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

    // 🗑 Delete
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
            thumbnailUrl: "",
            isPaid: true,
        });
    };

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">
            {/* Header */}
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

            {/* Form */}
            {showForm && (
                <div className="bg-white p-5 rounded-xl shadow space-y-3">
                    <h3 className="font-semibold text-lg">
                        {editingId ? "Edit Course" : "Create Course"}
                    </h3>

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
                            onChange={(e) => setForm({ ...form, level: e.target.value })}
                            className="border p-2 rounded"
                        />

                        <input
                            placeholder="Price"
                            type="number"
                            value={form.price}
                            onChange={(e) => setForm({ ...form, price: e.target.value })}
                            className="border p-2 rounded"
                        />

                        <input
                            placeholder="Thumbnail URL (use direct image link)"
                            value={form.thumbnailUrl}
                            onChange={(e) =>
                                setForm({ ...form, thumbnailUrl: e.target.value })
                            }
                            className="border p-2 rounded"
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
            )}

            {/* Grid */}
            {loading ? (
                <p className="text-center">Loading...</p>
            ) : (
                <div className="grid grid-cols-3 gap-6">
                    {courses.map((course) => (
                        <div
                            key={course.id}
                            className="bg-white rounded-xl shadow hover:shadow-lg transition overflow-hidden"
                        >
                            <img
                                src={getValidImage(course.thumbnailUrl)}
                                alt="course"
                                className="h-40 w-full object-cover"
                                onError={(e) => {
                                    e.target.onerror = null; // stop infinite loop
                                    e.target.src = FALLBACK_IMG;
                                }}
                            />

                            <div className="p-4 space-y-2">
                                <h3 className="font-semibold">{course.title}</h3>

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

                                <div className="flex justify-between items-center">
                                    {course.verified && (
                                        <span className="text-green-600 text-xs">
                                            Verified
                                        </span>
                                    )}

                                    <div className="flex gap-3">
                                        <Pencil
                                            size={16}
                                            className="text-blue-500 cursor-pointer"
                                            onClick={() => handleEdit(course)}
                                        />

                                        <Trash2
                                            size={16}
                                            className="text-red-500 cursor-pointer"
                                            onClick={() => handleDelete(course.id)}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Pagination */}
            <div className="flex justify-center gap-4 mt-6">
                <button
                    onClick={() => setPage((p) => Math.max(p - 1, 0))}
                    className="px-4 py-2 bg-gray-200 rounded"
                >
                    Prev
                </button>

                <button
                    onClick={() => setPage((p) => p + 1)}
                    className="px-4 py-2 bg-gray-200 rounded"
                >
                    Next
                </button>
            </div>
        </div>
    );
};

export default Courses;