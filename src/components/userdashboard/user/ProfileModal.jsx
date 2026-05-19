import { useState, useEffect } from "react";
import { makeRequest } from "../../../axios";

const ProfileModal = ({ onClose }) => {

    const storedUser = JSON.parse(localStorage.getItem("communityHub"));
    const userId = storedUser?.userId;

    const [formData, setFormData] = useState({
        headline: "",
        bio: "",
        location: "",
        website: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [fetching, setFetching] = useState(true);

    const handleChange = (e) => {
        setFormData((prev) => ({
            ...prev,
            [e.target.name]: e.target.value,
        }));
    };

    // FETCH PROFILE DATA
    useEffect(() => {
        const fetchProfile = async () => {
            try {

                const res = await makeRequest.get(`/profile/${userId}`);

                if (res.data.status === "SUCCESS") {
                    const data = res.data.data;

                    setFormData({
                        headline: data?.headline || "",
                        bio: data?.bio || "",
                        location: data?.location || "",
                        website: data?.website || "",
                    });
                }

            } catch (err) {
                console.error("Profile fetch error:", err);
            } finally {
                setFetching(false);
            }
        };

        if (userId) {
            fetchProfile();
        }

    }, [userId]);

    const handleSubmit = async () => {
        setLoading(true);
        setError("");

        try {

            await makeRequest.post("/profile", formData);

            localStorage.setItem("profile_completed", "true");

            onClose();

        } catch (err) {
            console.error(err);
            setError("Failed to save profile.");
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 text-white">
                Loading profile...
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

            <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl p-8 space-y-6">

                <div>
                    <h2 className="text-2xl font-bold text-slate-800">
                        Complete Your Profile
                    </h2>

                    <p className="text-slate-500 text-sm mt-1">
                        Help others know you better.
                    </p>
                </div>

                {error && (
                    <div className="text-red-500 text-sm">{error}</div>
                )}

                <div className="space-y-4">

                    <input
                        name="headline"
                        placeholder="Headline"
                        value={formData.headline}
                        onChange={handleChange}
                        className="w-full border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />

                    <textarea
                        name="bio"
                        placeholder="Bio"
                        value={formData.bio}
                        onChange={handleChange}
                        className="w-full border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />

                    <input
                        name="location"
                        placeholder="Location"
                        value={formData.location}
                        onChange={handleChange}
                        className="w-full border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />

                    <input
                        name="website"
                        placeholder="Website"
                        value={formData.website}
                        onChange={handleChange}
                        className="w-full border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />

                </div>

                <div className="flex justify-end gap-4 pt-4">

                    <button
                        onClick={onClose}
                        className="px-5 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 transition"
                    >
                        Skip
                    </button>

                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="px-5 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition disabled:opacity-50"
                    >
                        {loading ? "Saving..." : "Submit"}
                    </button>

                </div>

            </div>

        </div>
    );
};

export default ProfileModal;