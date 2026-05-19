import React, {useEffect,useState,} from "react";
import { Users, Search, X, Check, Loader2,} from "lucide-react";
import { makeRequest } from "../../../axios";

const CreateGroup = ({open,onClose,onSuccess,}) => {
    const [groupName, setGroupName] = useState("");
    const [users, setUsers] = useState([]);
    const [selectedUsers, setSelectedUsers] =  useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const currentUser = JSON.parse(localStorage.getItem("communityHub")
    );

    // ======================
    // FETCH USERS
    // ======================

    const fetchUsers =
        async () => {
            try {
                const res =
                    await makeRequest.get(
                        "/users"
                    );

                const allUsers =
                    res.data.data || [];

                // remove logged in user
                const filtered =
                    allUsers.filter(
                        (u) =>
                            u.id !==
                            currentUser?.userId
                    );

                setUsers(filtered);
            } catch (err) {
                console.error(
                    "Users fetch failed",
                    err
                );
            }
        };

    useEffect(() => {
        if (open) {
            fetchUsers();
        }
    }, [open]);

    // ======================
    // TOGGLE USER
    // ======================

    const toggleUser = (
        userId
    ) => {
        setSelectedUsers(
            (prev) =>
                prev.includes(userId)
                    ? prev.filter(
                        (id) =>
                            id !== userId
                    )
                    : [
                        ...prev,
                        userId,
                    ]
        );
    };

    // ======================
    // CREATE GROUP
    // ======================

    const handleCreateGroup =
        async () => {
            if (
                !groupName.trim()
            ) {
                alert(
                    "Please enter group name"
                );
                return;
            }

            if (
                selectedUsers.length ===
                0
            ) {
                alert(
                    "Please select at least one member"
                );
                return;
            }

            try {
                setLoading(true);

                const payload = {
                    name: groupName,
                    members:
                        selectedUsers,
                };

                const res =
                    await makeRequest.post(
                        "/chat/group",
                        payload
                    );

                alert(
                    "Group created successfully"
                );

                const roomId =
                    res.data.roomId;

                // reset
                setGroupName("");
                setSelectedUsers([]);
                setSearch("");

                onClose?.();

                // parent refresh
                onSuccess?.(
                    roomId
                );
            } catch (err) {
                console.error(
                    err
                );

                alert(
                    "Failed to create group"
                );
            } finally {
                setLoading(false);
            }
        };

    // ======================
    // FILTER USERS
    // ======================

    const filteredUsers =
        users.filter(
            (user) =>
                user.fullName
                    ?.toLowerCase()
                    .includes(
                        search.toLowerCase()
                    ) ||
                user.email
                    ?.toLowerCase()
                    .includes(
                        search.toLowerCase()
                    )
        );

    if (!open)
        return null;

    return (
        <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm flex justify-center items-center p-4">

            <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden">

                {/* HEADER */}
                <div className="flex items-center justify-between px-6 py-5 border-b bg-gradient-to-r from-green-500 to-emerald-500 text-white">

                    <div className="flex items-center gap-3">
                        <Users size={24} />

                        <h2 className="text-xl font-semibold">
                            Create Group
                        </h2>
                    </div>

                    <button
                        onClick={
                            onClose
                        }
                    >
                        <X
                            size={24}
                        />
                    </button>
                </div>

                {/* BODY */}
                <div className="p-6">

                    {/* GROUP NAME */}
                    <div className="mb-5">
                        <label className="font-medium text-sm text-gray-700 block mb-2">
                            Group Name
                        </label>

                        <input
                            type="text"
                            value={
                                groupName
                            }
                            onChange={(
                                e
                            ) =>
                                setGroupName(
                                    e.target
                                        .value
                                )
                            }
                            placeholder="Enter group name"
                            className="w-full border rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
                        />
                    </div>

                    {/* SEARCH */}
                    <div className="relative mb-4">
                        <Search
                            className="absolute top-3 left-3 text-gray-400"
                            size={18}
                        />

                        <input
                            type="text"
                            value={
                                search
                            }
                            onChange={(
                                e
                            ) =>
                                setSearch(
                                    e.target
                                        .value
                                )
                            }
                            placeholder="Search users..."
                            className="w-full border rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
                        />
                    </div>

                    {/* SELECTED USERS */}
                    {selectedUsers.length >
                        0 && (
                            <div className="mb-4 flex flex-wrap gap-2">
                                {selectedUsers.map(
                                    (
                                        userId
                                    ) => {
                                        const user =
                                            users.find(
                                                (
                                                    u
                                                ) =>
                                                    u.id ===
                                                    userId
                                            );

                                        return (
                                            <div
                                                key={
                                                    userId
                                                }
                                                className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm flex items-center gap-2"
                                            >
                                                {
                                                    user?.fullName
                                                }

                                                <button
                                                    onClick={() =>
                                                        toggleUser(
                                                            userId
                                                        )
                                                    }
                                                >
                                                    <X
                                                        size={
                                                            14
                                                        }
                                                    />
                                                </button>
                                            </div>
                                        );
                                    }
                                )}
                            </div>
                        )}

                    {/* USERS LIST */}
                    <div className="border rounded-2xl h-[350px] overflow-y-auto">

                        {filteredUsers.map(
                            (
                                user
                            ) => {
                                const isSelected =
                                    selectedUsers.includes(
                                        user.id
                                    );

                                return (
                                    <div
                                        key={
                                            user.id
                                        }
                                        onClick={() =>
                                            toggleUser(
                                                user.id
                                            )
                                        }
                                        className={`flex items-center justify-between px-4 py-4 cursor-pointer border-b transition
                    ${isSelected
                                                ? "bg-green-50"
                                                : "hover:bg-gray-50"
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">

                                            <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center font-semibold text-lg">
                                                {user.fullName?.charAt(
                                                    0
                                                )}
                                            </div>

                                            <div>
                                                <h4 className="font-medium">
                                                    {
                                                        user.fullName
                                                    }
                                                </h4>

                                                <p className="text-sm text-gray-500">
                                                    {
                                                        user.email
                                                    }
                                                </p>
                                            </div>
                                        </div>

                                        {isSelected && (
                                            <div className="bg-green-500 text-white rounded-full p-1">
                                                <Check
                                                    size={
                                                        18
                                                    }
                                                />
                                            </div>
                                        )}
                                    </div>
                                );
                            }
                        )}

                        {filteredUsers.length ===
                            0 && (
                                <div className="h-full flex items-center justify-center text-gray-400">
                                    No users found
                                </div>
                            )}
                    </div>
                </div>

                {/* FOOTER */}
                <div className="border-t p-5 flex justify-end gap-3">

                    <button
                        onClick={
                            onClose
                        }
                        className="px-5 py-3 rounded-xl border hover:bg-gray-100"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={
                            handleCreateGroup
                        }
                        disabled={
                            loading
                        }
                        className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-xl flex items-center gap-2 disabled:opacity-50"
                    >
                        {loading ? (
                            <>
                                <Loader2
                                    className="animate-spin"
                                    size={
                                        18
                                    }
                                />
                                Creating...
                            </>
                        ) : (
                            "Create Group"
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateGroup;