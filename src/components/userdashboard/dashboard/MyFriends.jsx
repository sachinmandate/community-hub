import { useEffect, useState } from "react";
import { makeRequest } from "../../../axios";
import { UserMinus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

const MyFriends = () => {
  const [friends, setFriends] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedConnection, setSelectedConnection] = useState(null);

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

  const baseBtn =
    "px-4 py-2 rounded-xl text-sm font-medium shadow-sm transition flex items-center gap-2";

  const fetchFriends = async () => {
    try {
      setLoading(true);

      const res = await makeRequest.get("/connections");

      if (res.data.status === "SUCCESS") {
        setFriends(res.data.data);
      }
    } catch (err) {
      alert("Failed to load friends");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFriends();
  }, []);

  const handleUnfriend = async () => {
    if (!selectedConnection) return;

    try {
      await makeRequest.delete(
        `/connections/${selectedConnection.connectionId}`
      );

      setFriends((prev) =>
        prev.filter(
          (f) => f.connectionId !== selectedConnection.connectionId
        )
      );

      setSelectedConnection(null);
    } catch (err) {
      alert(
        err?.response?.data?.message || "Failed to remove friend"
      );
    }
  };

  return (
    <div className="max-w-5xl mx-auto py-6 px-4 space-y-6">

      {/* 🔝 Header + Navigation */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">
            My Friends
          </h2>
          <p className="text-sm text-gray-500">
            Manage your connections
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
              navigate("/user/dashboard/acceptfriends")
            }
            className="px-4 py-2 rounded-xl bg-gray-200 text-gray-700 hover:bg-gray-300 transition"
          >
            Friend Requests
          </button>
        </div>
      </div>

      {/* 👥 Friends List */}
      <div className="space-y-4">

        {loading ? (
          <div className="text-center text-gray-500 py-10">
            Loading friends...
          </div>
        ) : friends.length === 0 ? (
          <div className="text-center text-gray-400 py-10">
            You don't have any friends yet
          </div>
        ) : (
          friends.map((friend) => {
            const name =
              friend.senderName || friend.receiverName;

            const image =
              friend.senderProfileImage ||
              friend.receiverProfileImage;

            return (
              <motion.div
                key={friend.connectionId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -2 }}
                className="flex items-center justify-between bg-white border border-gray-200 rounded-2xl p-4 shadow-sm"
              >

                {/* Left */}
                <div className="flex items-center gap-4">

                  {image ? (
                    <img
                      src={image}
                      alt={name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold ${getColor(
                        name
                      )}`}
                    >
                      {getInitial(name)}
                    </div>
                  )}

                  <div>
                    <p className="font-medium text-gray-800">
                      {name}
                    </p>
                    <p className="text-sm text-gray-500">
                      Friend
                    </p>
                  </div>
                </div>

                {/* Right */}
                <button
                  onClick={() =>
                    setSelectedConnection(friend)
                  }
                  className={`${baseBtn} bg-red-500 hover:bg-red-600 text-white`}
                >
                  <UserMinus size={16} />
                  Unfriend
                </button>

              </motion.div>
            );
          })
        )}
      </div>

      {/* 🧊 Confirmation Modal */}
      {selectedConnection && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-xl p-6 w-96"
          >
            <h3 className="text-lg font-semibold text-gray-800">
              Remove Friend
            </h3>

            <p className="text-gray-500 mt-2">
              Are you sure you want to remove this friend?
            </p>

            <div className="flex justify-end gap-3 mt-6">

              <button
                onClick={() => setSelectedConnection(null)}
                className="px-4 py-2 rounded-xl border border-gray-300 hover:bg-gray-100 transition"
              >
                Cancel
              </button>

              <button
                onClick={handleUnfriend}
                className="px-4 py-2 rounded-xl bg-red-600 text-white hover:bg-red-700 transition"
              >
                Remove
              </button>

            </div>
          </motion.div>

        </div>
      )}
    </div>
  );
};

export default MyFriends;