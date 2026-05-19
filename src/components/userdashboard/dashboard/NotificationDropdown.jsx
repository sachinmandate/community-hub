import { Bell, Trash2, Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { makeRequest } from "../../../axios";
import { useNavigate } from "react-router-dom";

const NotificationDropdown = () => {
  const [notifications, setNotifications] = useState([]);
  const [unread, setUnread] = useState([]);
  const [prefs, setPrefs] = useState(null);
  const [open, setOpen] = useState(false);

  const dropdownRef = useRef();
  const navigate = useNavigate();

  // 🔔 Fetch preferences
  const fetchPreferences = async () => {
    try {
      const res = await makeRequest.get("/notification-preferences");
      if (res.data.status === "SUCCESS") {
        setPrefs(res.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 🔔 Fetch all notifications
  const fetchNotifications = async () => {
    try {
      const res = await makeRequest.get("/notifications");
      if (res.data.status === "SUCCESS") {
        setNotifications(res.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // 🔴 Fetch unread
  const fetchUnread = async () => {
    try {
      const res = await makeRequest.get("/notifications/unread");
      if (res.data.status === "SUCCESS") {
        setUnread(res.data.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // ✅ Mark as read
  const markAsRead = async (id) => {
    try {
      await makeRequest.put(`/notifications/${id}/read`);

      setNotifications((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, read: true } : n
        )
      );

      setUnread((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  // 🗑 Delete notification
  const deleteNotification = async (id) => {
    try {
      await makeRequest.delete(`/notifications/${id}`);

      setNotifications((prev) =>
        prev.filter((n) => n.id !== id)
      );

      setUnread((prev) =>
        prev.filter((n) => n.id !== id)
      );
    } catch (err) {
      console.error(err);
    }
  };

  // 🧠 Filter based on preferences (FIXED)
  const filterNotifications = (list) => {
    if (!prefs) return [];

    return list.filter((n) => {
      switch (n.type) {
        // 📌 SOCIAL (POST + CONNECTION)
        case "POST_LIKE":
        case "POST_COMMENT":
        case "CONNECTION_REQUEST":
        case "CONNECTION_ACCEPTED":
          return prefs.socialEnabled;

        // 📌 JOB + INTERVIEW
        case "JOB_APPLICATION":
        case "SHORTLISTED":
        case "INTERVIEW_SCHEDULED":
        case "OFFER_SENT":
          return prefs.jobEnabled;

        // 📌 LMS
        case "COURSE_COMPLETED":
          return prefs.lmsEnabled;

        // 📌 GOVT
        case "SCHEME_RECOMMENDED":
          return prefs.govtEnabled;

        default:
          return true;
      }
    });
  };

  const filteredNotifications = filterNotifications([...notifications].reverse());
  const filteredUnread = filterNotifications(unread);

  // 🚀 REDIRECT LOGIC (FINAL)
  const handleRedirect = async (notification) => {
    const { id, type, referenceId, senderId, postId } = notification;

    try {
      if (!notification.read) {
        await makeRequest.put(`/notifications/${id}/read`);
      }
    } catch (err) {
      console.error(err);
    }

    // Update UI immediately
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, read: true } : n
      )
    );

    setUnread((prev) => prev.filter((n) => n.id !== id));

    // 🎯 Navigation logic
    switch (type) {

      // 📌 POST
      case "LIKE":
      case "COMMENT":
        navigate(`/user/dashboard/post/${12}`);
        break;

      // 📌 CONNECTION
      case "CONNECTION":
      case "CONNECTION_REQUEST":
      case "CONNECTION_ACCEPTED":
        navigate(`/user/dashboard/userprofile/${senderId}`);
        break;

      // 📌 JOB + INTERVIEW
      case "JOB_APPLICATION":
      case "SHORTLISTED":
      case "INTERVIEW_SCHEDULED":
      case "OFFER_SENT":
        navigate(referenceId ? `/job/${referenceId}` : "/job");
        break;

      // 📌 ORDER
      case "ORDER_PLACED":
        navigate("/orders");
        break;

      default:
        navigate("/home");
    }

    setOpen(false);
  };

  // 🔄 Toggle dropdown
  const handleToggle = () => {
    setOpen((prev) => !prev);
  };

  // ❌ Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 🚀 Initial load
  useEffect(() => {
    fetchUnread();
    fetchPreferences();
  }, []);

  // 🔁 Fetch when open
  useEffect(() => {
    if (open) {
      fetchNotifications();
    }
  }, [open]);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* 🔔 Bell */}
      <button
        onClick={handleToggle}
        className="relative text-slate-400 hover:text-indigo-400 transition duration-300"
      >
        <Bell size={20} />

        {filteredUnread.length > 0 && (
          <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">
            {filteredUnread.length}
          </span>
        )}
      </button>

      {/* 🔽 Dropdown */}
      {open && (
        <div className="absolute top-12 right-0 w-80 bg-white shadow-xl rounded-xl p-3 z-50 max-h-96 overflow-y-auto">
          <h3 className="font-semibold mb-2">Notifications</h3>

          {filteredNotifications.length === 0 ? (
            <p className="text-sm text-gray-500 text-center">
              No notifications
            </p>
          ) : (
            filteredNotifications.map((n) => (
              <div
                key={n.id}
                onClick={() => handleRedirect(n)}
                className={`p-2 rounded-lg mb-2 border flex flex-col gap-1 cursor-pointer hover:bg-indigo-100 transition ${n.read ? "bg-gray-100" : "bg-indigo-50"
                  }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <p className="text-sm">{n.message}</p>

                  <div className="flex gap-2">
                    {!n.read && (
                      <Check
                        size={16}
                        className="cursor-pointer text-green-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          markAsRead(n.id);
                        }}
                      />
                    )}

                    <Trash2
                      size={16}
                      className="cursor-pointer text-red-500"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotification(n.id);
                      }}
                    />
                  </div>
                </div>

                <span className="text-xs text-gray-400">
                  {new Date(n.createdAt).toLocaleString()}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;