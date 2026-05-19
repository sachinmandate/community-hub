import { useEffect, useState } from "react";
import { makeRequest } from "../../../axios";

const Profile = () => {
  const storedUser = JSON.parse(localStorage.getItem("communityHub"));
  const userId = storedUser?.userId;

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [editingProfile, setEditingProfile] = useState(false);
  const [editingUser, setEditingUser] = useState(false);

  const [profileData, setProfileData] = useState({
    headline: "",
    bio: "",
    location: "",
    website: "",
    visibility: "PRIVATE",
  });

  const [userData, setUserData] = useState({
    fullName: "",
    email: "",
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await makeRequest.get(`/profile/${userId}`);

        if (res.data.status === "SUCCESS") {
          const data = res.data.data;

          setProfile(data);

          setProfileData({
            headline: data?.headline || "",
            bio: data?.bio || "",
            location: data?.location || "",
            website: data?.website || "",
            visibility: data?.visibility || "PRIVATE",
          });

          setUserData({
            fullName: data?.fullName || "",
            email: data?.email || "",
          });
        } else {
          setError("Failed to fetch profile.");
        }
      } catch (err) {
        console.error(err);
        setError("Something went wrong while fetching profile.");
      } finally {
        setLoading(false);
      }
    };

    if (userId) fetchProfile();
  }, [userId]);

  const handleProfileChange = (e) => {
    setProfileData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleUserChange = (e) => {
    setUserData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSaveProfile = async () => {
    setSaving(true);

    try {
      const res = await makeRequest.put("/profile", profileData);

      if (res.data.status === "SUCCESS") {
        setProfile((prev) => ({
          ...prev,
          ...profileData,
        }));

        setEditingProfile(false);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveUser = async () => {
    setSaving(true);

    try {
      const res = await makeRequest.put("/users", userData);

      if (res.data.status === "SUCCESS") {
        setProfile((prev) => ({
          ...prev,
          ...userData,
        }));

        setEditingUser(false);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to update user.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-10 text-slate-600">Loading profile...</div>;
  }

  if (error) {
    return <div className="p-10 text-red-500">{error}</div>;
  }

  return (
    <div className="space-y-8">

      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4">

        <div>
          <h2 className="text-3xl font-bold text-slate-800">
            My Profile
          </h2>

          <p className="text-slate-500 mt-1">
            Manage your personal information.
          </p>
        </div>

        <div className="flex gap-3">

          {!editingUser ? (
            <button
              onClick={() => setEditingUser(true)}
              className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg"
            >
              Edit User
            </button>
          ) : (
            <>
              <button
                onClick={() => setEditingUser(false)}
                className="px-5 py-2 bg-gray-200 rounded-lg"
              >
                Cancel
              </button>

              <button
                onClick={handleSaveUser}
                disabled={saving}
                className="px-5 py-2 bg-green-600 text-white rounded-lg"
              >
                Save User
              </button>
            </>
          )}

          {!editingProfile ? (
            <button
              onClick={() => setEditingProfile(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg"
            >
              Edit Profile
            </button>
          ) : (
            <>
              <button
                onClick={() => setEditingProfile(false)}
                className="px-5 py-2 bg-gray-200 rounded-lg"
              >
                Cancel
              </button>

              <button
                onClick={handleSaveProfile}
                disabled={saving}
                className="px-5 py-2 bg-indigo-600 text-white rounded-lg"
              >
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </>
          )}

        </div>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 space-y-8">

        <div className="grid md:grid-cols-2 gap-6">

          {/* Full Name */}
          <div>
            <label className="text-sm text-slate-500">Full Name</label>

            {editingUser ? (
              <input
                name="fullName"
                value={userData.fullName}
                onChange={handleUserChange}
                className="mt-1 p-3 border rounded-lg w-full"
              />
            ) : (
              <div className="mt-1 p-3 bg-slate-100 rounded-lg">
                {profile?.fullName || "-"}
              </div>
            )}
          </div>

          {/* Email */}
          <div>
            <label className="text-sm text-slate-500">Email</label>

            {editingUser ? (
              <input
                name="email"
                value={userData.email}
                onChange={handleUserChange}
                className="mt-1 p-3 border rounded-lg w-full"
              />
            ) : (
              <div className="mt-1 p-3 bg-slate-100 rounded-lg">
                {profile?.email || "-"}
              </div>
            )}
          </div>

          {/* Headline */}
          <div>
            <label className="text-sm text-slate-500">Headline</label>

            {editingProfile ? (
              <input
                name="headline"
                value={profileData.headline}
                onChange={handleProfileChange}
                className="mt-1 p-3 border rounded-lg w-full"
              />
            ) : (
              <div className="mt-1 p-3 bg-slate-100 rounded-lg">
                {profile?.headline || "-"}
              </div>
            )}
          </div>

          {/* Location */}
          <div>
            <label className="text-sm text-slate-500">Location</label>

            {editingProfile ? (
              <input
                name="location"
                value={profileData.location}
                onChange={handleProfileChange}
                className="mt-1 p-3 border rounded-lg w-full"
              />
            ) : (
              <div className="mt-1 p-3 bg-slate-100 rounded-lg">
                {profile?.location || "-"}
              </div>
            )}
          </div>

          {/* Website */}
          <div>
            <label className="text-sm text-slate-500">Website</label>

            {editingProfile ? (
              <input
                name="website"
                value={profileData.website}
                onChange={handleProfileChange}
                className="mt-1 p-3 border rounded-lg w-full"
              />
            ) : (
              <div className="mt-1 p-3 bg-slate-100 rounded-lg">
                {profile?.website || "-"}
              </div>
            )}
          </div>

          {/* Visibility */}
          {editingProfile && (
            <div>
              <label className="text-sm text-slate-500">Visibility</label>

              <select
                name="visibility"
                value={profileData.visibility}
                onChange={handleProfileChange}
                className="mt-1 p-3 border rounded-lg w-full"
              >
                <option value="PUBLIC">PUBLIC</option>
                <option value="PRIVATE">PRIVATE</option>
                <option value="CONNECTIONS">CONNECTIONS</option>
              </select>
            </div>
          )}

          {/* Connections */}
          <div>
            <label className="text-sm text-slate-500">Connections</label>

            <div className="mt-1 p-3 bg-slate-100 rounded-lg">
              {profile?.connectionCount ?? 0}
            </div>
          </div>

          {/* Aadhaar */}
          <div>
            <label className="text-sm text-slate-500">Aadhaar Linked</label>

            <div
              className={`mt-1 p-3 rounded-lg font-medium ${
                profile?.aadhaarLinked === "YES"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {profile?.aadhaarLinked || "NO"}
            </div>
          </div>

          {/* Bio */}
          <div className="md:col-span-2">
            <label className="text-sm text-slate-500">Bio</label>

            {editingProfile ? (
              <textarea
                name="bio"
                value={profileData.bio}
                onChange={handleProfileChange}
                rows={4}
                className="mt-1 p-3 border rounded-lg w-full"
              />
            ) : (
              <div className="mt-1 p-3 bg-slate-100 rounded-lg whitespace-pre-wrap">
                {profile?.bio || "No bio added yet."}
              </div>
            )}
          </div>

        </div>

        {/* Skills */}
        <div>
          <label className="text-sm text-slate-500">Skills</label>

          <div className="mt-3 flex flex-wrap gap-2">
            {profile?.skills && profile.skills.length > 0 ? (
              profile.skills.map((skill, index) => (
                <span
                  key={index}
                  className="px-3 py-1 text-sm bg-indigo-100 text-indigo-700 rounded-full"
                >
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-slate-400 text-sm">
                No skills added yet.
              </span>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Profile;