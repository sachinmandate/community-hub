import { useEffect, useState } from "react";
import { makeRequest } from "../../../axios";
import { Check, X, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const AcceptFriendRequest = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  // Avatar Helpers
  const getInitial = (name = "") => name.charAt(0).toUpperCase();

  const getColor = (name = "") => {
    const colors = [
      "bg-indigo-500",
      "bg-purple-500",
      "bg-pink-500",
      "bg-blue-500",
      "bg-green-500",
      "bg-yellow-500",
    ];
    return colors[name.charCodeAt(0) % colors.length];
  };

  // Base Button
  const baseBtn =
    "px-4 py-2 rounded-xl text-sm font-medium shadow-sm transition flex items-center gap-2";

  const fetchRequests = async () => {
    try {
      setLoading(true);

      const res = await makeRequest.get("/connections/pending");

      if (res.data.status === "SUCCESS") {
        setRequests(res.data.data);
      }
    } catch (err) {
      alert("Failed to load requests");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAccept = async (connectionId) => {
    await makeRequest.put(`/connections/accept/${connectionId}`);

    setRequests((prev) =>
      prev.filter((req) => req.connectionId !== connectionId)
    );
  };

  const handleReject = async (connectionId) => {
    await makeRequest.put(`/connections/reject/${connectionId}`);

    setRequests((prev) =>
      prev.filter((req) => req.connectionId !== connectionId)
    );
  };

  return (
    <div className="max-w-5xl mx-auto py-6 px-4 space-y-6">

      {/* 🔝 Header + Navigation */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">
            Friend Requests
          </h2>
          <p className="text-sm text-gray-500">
            Manage your incoming connection requests
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() =>
              navigate("/user/dashboard/findfriends")
            }
            className="px-4 py-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 transition"
          >
            Search Friend
          </button>

          <button
            onClick={() =>
              navigate("/user/dashboard/myfriends")
            }
            className="px-4 py-2 rounded-xl bg-gray-200 text-gray-700 hover:bg-gray-300 transition"
          >
            My Friends
          </button>
        </div>
      </div>

      {/* 📦 Content */}
      <div className="space-y-4">

        {loading ? (
          <div className="text-center text-gray-500 py-10">
            Loading requests...
          </div>
        ) : requests.length === 0 ? (
          <div className="text-center text-gray-400 py-10">
            No pending friend requests
          </div>
        ) : (
          requests.map((req) => (
            <motion.div
              key={req.connectionId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -2 }}
              className="flex items-center justify-between bg-white border border-gray-200 rounded-2xl p-4 shadow-sm"
            >
              {/* Left */}
              <div className="flex items-center gap-4">

                {/* Avatar */}
                {req.profileImage ? (
                  <img
                    src={req.profileImage}
                    className="w-12 h-12 rounded-full object-cover"
                    alt=""
                  />
                ) : (
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${getColor(
                      req.senderName
                    )}`}
                  >
                    {getInitial(req.senderName)}
                  </div>
                )}

                {/* Info */}
                <div>
                  <p className="font-medium text-gray-800">
                    {req.senderName}
                  </p>
                  <p className="text-sm text-gray-500">
                    Sent you a connection request
                  </p>
                </div>
              </div>

              {/* Right Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => handleAccept(req.connectionId)}
                  className={`${baseBtn} bg-green-600 hover:bg-green-700 text-white`}
                >
                  <Check size={16} /> Accept
                </button>

                <button
                  onClick={() => handleReject(req.connectionId)}
                  className={`${baseBtn} bg-red-500 hover:bg-red-600 text-white`}
                >
                  <X size={16} /> Reject
                </button>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};

export default AcceptFriendRequest;