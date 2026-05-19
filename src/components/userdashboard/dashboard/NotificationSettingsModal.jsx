import { useEffect, useState } from "react";
import { makeRequest } from "../../../axios";
import { X } from "lucide-react";

const NotificationSettingsModal = ({ open, onClose }) => {
  const [prefs, setPrefs] = useState({
    socialEnabled: true,
    jobEnabled: true,
    lmsEnabled: true,
    govtEnabled: true,
  });

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  // 🔄 Fetch preferences
  const fetchPrefs = async () => {
    try {
      const res = await makeRequest.get("/notification-preferences");
      if (res.data.status === "SUCCESS") {
        setPrefs(res.data.data);
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to load settings", "error");
    }
  };

  useEffect(() => {
    if (open) fetchPrefs();
  }, [open]);

  // 🔁 Toggle handler
  const handleChange = (key) => {
    setPrefs((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  // 💾 Save changes
  const handleSave = async () => {
    try {
      setLoading(true);

      await makeRequest.put("/notification-preferences", prefs);

      showToast("Preferences updated ✅");
      setTimeout(() => {
        onClose();
      }, 800);
    } catch (err) {
      console.error(err);
      showToast("Failed to update ❌", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <>
      {/* 🔔 Toast */}
      {toast && (
        <div
          className={`fixed top-5 right-5 px-4 py-2 rounded-lg text-white shadow-lg z-[999] ${
            toast.type === "error" ? "bg-red-500" : "bg-green-600"
          }`}
        >
          {toast.message}
        </div>
      )}

      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <div className="bg-white w-[400px] rounded-xl p-6 shadow-xl space-y-5 animate-fadeIn">

          {/* Header */}
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold">
              🔔 Notification Settings
            </h2>

            <X
              className={`cursor-pointer ${
                loading ? "opacity-50 pointer-events-none" : ""
              }`}
              onClick={onClose}
            />
          </div>

          {/* Toggles */}
          <div className="space-y-4">

            <Toggle
              label="Social Notifications"
              value={prefs.socialEnabled}
              onChange={() => handleChange("socialEnabled")}
            />

            <Toggle
              label="Job Alerts"
              value={prefs.jobEnabled}
              onChange={() => handleChange("jobEnabled")}
            />

            <Toggle
              label="LMS Updates"
              value={prefs.lmsEnabled}
              onChange={() => handleChange("lmsEnabled")}
            />

            <Toggle
              label="Government Schemes"
              value={prefs.govtEnabled}
              onChange={() => handleChange("govtEnabled")}
            />

          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            disabled={loading}
            className={`w-full text-white py-2 rounded-lg transition ${
              loading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-700"
            }`}
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </>
  );
};

// 🔁 Toggle Component
const Toggle = ({ label, value, onChange }) => (
  <div className="flex justify-between items-center">
    <span className="text-sm font-medium">{label}</span>

    <label className="relative inline-flex items-center cursor-pointer">
      <input
        type="checkbox"
        checked={value}
        onChange={onChange}
        className="sr-only peer"
      />

      <div
        className="w-11 h-6 bg-gray-200 rounded-full peer
        peer-checked:bg-indigo-600
        transition
        after:content-[''] after:absolute after:top-[2px] after:left-[2px]
        after:bg-white after:rounded-full after:h-5 after:w-5
        after:transition-all peer-checked:after:translate-x-full"
      ></div>
    </label>
  </div>
);

export default NotificationSettingsModal;