import React, { useEffect, useRef, useState } from "react";
import { makeRequest } from "../../../axios";
import {
  Send,
  Users,
  Smile,
  Check,
  Paperclip,
  Trash2,
} from "lucide-react";
import { motion } from "framer-motion";
import SockJS from "sockjs-client/dist/sockjs";
import { Client } from "@stomp/stompjs";
import CreateGroup from "./CreateGroup";

const Message = () => {
  const [chats, setChats] = useState([]);
  const [onlineUsers, setOnlineUsers] =
    useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedRoom, setSelectedRoom] =
    useState(null);
  const [selectedRoomData, setSelectedRoomData] =
    useState(null);
  const [newMessage, setNewMessage] =
    useState("");
  const [openGroupModal, setOpenGroupModal] =
    useState(false);

  const currentUser = JSON.parse(
    localStorage.getItem("communityHub")
  );

  const stompClient = useRef(null);
  const roomSubscription = useRef(null);
  const bottomRef = useRef(null);

  const SOCKET_URL =
    "http://72.60.96.143:8091/ws";

  // ================= FETCH =================

  const fetchChats = async () => {
    try {
      const res = await makeRequest.get(
        "/chat"
      );
      setChats(res.data.data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchOnline = async () => {
    try {
      const res = await makeRequest.get(
        "/chat/online"
      );

      // API returns ids only [3]
      setOnlineUsers(res.data.users || []);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchMessages =
    async (roomId) => {
      try {
        const res =
          await makeRequest.get(
            `/chat/${roomId}`
          );

        const formatted =
          res.data.data?.map(
            (msg) => {
              const isEncrypted =
                msg.content &&
                /^[A-Za-z0-9+/=]+$/.test(
                  msg.content
                ) &&
                msg.content.length >
                15;

              return {
                ...msg,
                message:
                  isEncrypted
                    ? ""
                    : msg.content,
                senderId:
                  msg.sender
                    ?.id,
              };
            }
          ) || [];

        // remove encrypted messages
        setMessages(
          formatted.filter(
            (m) =>
              m.message !==
              ""
          )
        );
      } catch (
      err
      ) {
        console.error(
          "Messages error",
          err
        );
      }
    };

  // ================= SOCKET =================

  const connectSocket = () => {
    const socket = new SockJS(
      SOCKET_URL
    );

    const client = new Client({
      webSocketFactory: () => socket,

      connectHeaders: {
        userId: String(
          currentUser?.userId
        ),
      },

      reconnectDelay: 5000,

      onConnect: () => {
        console.log(
          "WebSocket Connected"
        );

        if (selectedRoom) {
          subscribeRoom(
            selectedRoom
          );
        }
      },

      onDisconnect: () => {
        console.log(
          "WebSocket disconnected"
        );
      },

      onStompError: (frame) => {
        console.error(frame);
      },
    });

    client.activate();
    stompClient.current = client;
  };

  const subscribeRoom = (
    roomId
  ) => {
    if (
      !stompClient.current
        ?.connected
    )
      return;

    if (
      roomSubscription.current
    ) {
      roomSubscription.current.unsubscribe();
    }

    roomSubscription.current =
      stompClient.current.subscribe(
        `/topic/chat/${roomId}`,
        (message) => {
          try {
            const raw =
              message.body;

            // Ignore encrypted /
            // invalid socket body
            if (
              !raw.startsWith(
                "{"
              )
            ) {
              console.log(
                "Ignoring socket message:",
                raw
              );

              // refresh actual messages
              fetchMessages(
                roomId
              );
              return;
            }

            const data =
              JSON.parse(
                raw
              );

            const realtime =
            {
              ...data,
              senderId:
                data.sender
                  ?.id,
              message:
                data.content,
            };

            setMessages(
              (
                prev
              ) => {
                const exists =
                  prev.some(
                    (
                      m
                    ) =>
                      m.id ===
                      realtime.id
                  );

                if (
                  exists
                )
                  return prev;

                return [
                  ...prev.filter(
                    (
                      m
                    ) =>
                      !m.isTemp
                  ),
                  realtime,
                ];
              }
            );
          } catch (err) {
            console.log(
              "Socket parse error"
            );

            // fallback
            fetchMessages(
              roomId
            );
          }
        }
      );
  };

  // ================= SEND =================

  const handleSend = async () => {
    if (!newMessage.trim()) return;
    if (!selectedRoom) return;
    if (!stompClient.current?.connected)
      return;

    const tempMessage = {
      id: Date.now(),
      senderId: currentUser?.userId,
      sender: {
        fullName:
          currentUser?.fullName ||
          "You",
      },
      message: newMessage,
      content: newMessage,
      messageType: "TEXT",
      sentAt: new Date(),
      isTemp: true,
    };

    // instantly show message in UI
    setMessages((prev) => [
      ...prev,
      tempMessage,
    ]);

    const messageToSend =
      newMessage;

    setNewMessage("");

    try {
      stompClient.current.publish({
        destination: `/app/chat.send/${selectedRoom}`,
        body: messageToSend,
      });

      // wait for backend save
      setTimeout(() => {
        fetchMessages(
          selectedRoom
        );
      },);
    } catch (err) {
      console.error(
        "Send message failed",
        err
      );
    }
  };

  // ================= REACTION =================

  const reactToMessage =
    async (id) => {
      try {
        await makeRequest.put(
          `/chat/react/${id}?reaction=❤️`
        );

        // instant UI update
        setMessages(
          (prev) =>
            prev.map((msg) =>
              msg.id === id
                ? {
                  ...msg,
                  reaction:
                    "❤️",
                }
                : msg
            )
        );
      } catch (err) {
        console.error(err);
      }
    };

  // ================= INIT =================

  useEffect(() => {
    fetchChats();
    fetchOnline();
    connectSocket();

    return () => {
      roomSubscription.current?.unsubscribe();

      stompClient.current?.deactivate();
    };
  }, []);

  // ================= ROOM CHANGE =================

  useEffect(() => {
    if (!selectedRoom)
      return;

    const room =
      chats.find(
        (c) =>
          c.id ===
          selectedRoom
      );

    setSelectedRoomData(
      room
    );

    fetchMessages(
      selectedRoom
    );

    if (
      stompClient.current
        ?.connected
    ) {
      subscribeRoom(
        selectedRoom
      );
    }
  }, [
    selectedRoom,
    chats,
  ]);

  // ================= AUTO SCROLL =================

  useEffect(() => {
    bottomRef.current?.scrollIntoView(
      {
        behavior: "smooth",
      }
    );
  }, [messages]);

  const formatTime = (
    date
  ) => {
    return new Date(
      date
    ).toLocaleTimeString(
      [],
      {
        hour: "2-digit",
        minute:
          "2-digit",
      }
    );
  };

  // ================= DELETE MESSAGE =================

  const deleteMessage = async (
    messageId
  ) => {
    try {
      await makeRequest.put(
        `/chat/delete/${messageId}`
      );

      // instantly remove from UI
      setMessages((prev) =>
        prev.filter(
          (msg) =>
            msg.id !== messageId
        )
      );

      // optional refresh
      fetchMessages(selectedRoom);
    } catch (err) {
      console.error(
        "Delete message failed",
        err
      );
    }
  };

  return (
    <div className="h-[90vh] flex bg-white rounded-3xl overflow-hidden shadow-xl border border-gray-200">

      {/* SIDEBAR */}
      <div className="w-[30%] border-r bg-[#f8f9fa] flex flex-col">

        <button
          onClick={() =>
            setOpenGroupModal(true)
          }
          className="bg-green-500 text-white px-4 py-2 rounded-xl"
        >
          Create Group
        </button>

        <div className="p-4 bg-white border-b">
          <h2 className="font-bold text-lg">
            Chats
          </h2>
        </div>

        {/* ONLINE USERS */}
        <div className="px-4 py-3 bg-white border-b">
          <p className="text-xs text-gray-500 mb-3">
            Online Users
          </p>

          <div className="flex gap-3 overflow-x-auto">
            {onlineUsers.map(
              (id) => {
                const user =
                  chats.find(
                    (c) =>
                      c
                        ?.createdBy
                        ?.id ===
                      id
                  )?.createdBy;

                return (
                  <div
                    key={id}
                    className="text-center"
                  >
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center font-semibold">
                        {user?.fullName?.charAt(
                          0
                        ) ||
                          "U"}
                      </div>

                      <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-green-500 border-2 border-white"></span>
                    </div>

                    <p className="text-xs mt-1">
                      {user?.fullName ||
                        "User"}
                    </p>
                  </div>
                );
              }
            )}
          </div>
        </div>

        {/* CHAT LIST */}
        <div className="flex-1 overflow-y-auto">
          {chats.map(
            (chat) => (
              <div
                key={
                  chat.id
                }
                onClick={() =>
                  setSelectedRoom(
                    chat.id
                  )
                }
                className={`flex items-center gap-3 px-4 py-4 cursor-pointer transition border-b
                ${selectedRoom ===
                    chat.id
                    ? "bg-green-50"
                    : "hover:bg-gray-100"
                  }`}
              >
                <div className="w-12 h-12 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">
                  {chat?.name?.charAt(
                    0
                  ) ||
                    chat
                      ?.createdBy
                      ?.fullName?.charAt(
                        0
                      ) ||
                    "R"}
                </div>

                <div>
                  <h4 className="font-medium text-sm">
                    {chat.name ||
                      chat
                        ?.createdBy
                        ?.fullName}
                  </h4>

                  <p className="text-xs text-gray-500">
                    {chat.type}
                  </p>
                </div>
              </div>
            )
          )}
        </div>
      </div>

      {/* CHAT AREA */}
      <div className="flex-1 flex flex-col bg-[#efeae2]">

        {/* HEADER */}
        <div className="bg-white px-5 py-4 border-b flex items-center gap-3 shadow-sm">
          <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-semibold">
            {selectedRoomData?.name?.charAt(
              0
            ) || "R"}
          </div>

          <div>
            <h3 className="font-semibold">
              {selectedRoomData?.name ||
                "Select Chat"}
            </h3>

            <p className="text-xs text-green-600">
              Active chat
            </p>
          </div>
        </div>

        {/* MESSAGES */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {messages.map(
            (m) => {
              const isMe =
                m.senderId ===
                currentUser?.userId;

              return (
                <motion.div
                  key={m.id}
                  initial={{
                    opacity: 0,
                    y: 10,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  className={`flex ${isMe
                    ? "justify-end"
                    : "justify-start"
                    }`}
                >
                  <div
                    className={`relative max-w-[380px] min-w-[120px]
  px-4 py-3 rounded-2xl shadow
  ${isMe
                        ? "bg-[#dcf8c6] rounded-br-sm"
                        : "bg-white rounded-bl-sm"
                      }`}
                  >

                    {/* Sender Name */}
                    {!isMe && (
                      <p className="text-xs font-bold text-indigo-600 mb-1">
                        {m?.sender?.fullName}
                      </p>
                    )}

                    {/* MESSAGE CONTENT */}
                    <div className="pr-16 break-words">
                      {m.messageType ===
                        "TEXT" ? (
                        <p className="text-sm text-gray-800 leading-relaxed">
                          {m.message}
                        </p>
                      ) : m.messageType ===
                        "DELETED" ? (
                        <p className="text-sm italic text-gray-500">
                          🚫 This message was deleted
                        </p>
                      ) : (
                        <img
                          src={`https://chintan.live${m.mediaUrl}`}
                          alt="file"
                          className="rounded-lg w-52 cursor-pointer"
                        />
                      )}
                    </div>

                    {/* TOP RIGHT ICONS */}
                    {m.messageType !==
                      "DELETED" && (
                        <div className="absolute top-3 right-3 flex items-center gap-2 bg-transparent">

                          <button
                            onClick={() =>
                              reactToMessage(m.id)
                            }
                            className="text-gray-500 hover:text-gray-700 transition"
                          >
                            <Smile size={16} />
                          </button>

                          {isMe && (
                            <button
                              onClick={() =>
                                deleteMessage(m.id)
                              }
                              className="text-red-400 hover:text-red-600 transition"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      )}

                    {/* FOOTER */}
                    <div className="flex items-center justify-end gap-1 mt-2">

                      <span className="text-[10px] text-gray-500">
                        {formatTime(m.sentAt)}
                      </span>

                      {isMe && (
                        <Check
                          size={14}
                          className="text-blue-500"
                        />
                      )}
                    </div>

                    {/* REACTION */}
                    {m.reaction &&
                      m.messageType !==
                      "DELETED" && (
                        <div className="absolute -bottom-3 right-3 bg-white rounded-full px-2 py-[2px] text-sm shadow border">
                          {m.reaction}
                        </div>
                      )}
                  </div>
                </motion.div>
              );
            }
          )}

          <div ref={bottomRef} />
        </div>

        {/* INPUT */}
        {selectedRoom && (
          <div className="bg-white p-4 border-t flex items-center gap-3">
            <input
              value={
                newMessage
              }
              onChange={(
                e
              ) =>
                setNewMessage(
                  e.target
                    .value
                )
              }
              onKeyDown={(
                e
              ) => {
                if (
                  e.key ===
                  "Enter"
                ) {
                  handleSend();
                }
              }}
              placeholder="Type a message"
              className="flex-1 bg-gray-100 rounded-full px-5 py-3 outline-none text-sm"
            />

            <button
              onClick={
                handleSend
              }
              className="bg-green-500 hover:bg-green-600 text-white p-3 rounded-full transition"
            >
              <Send
                size={18}
              />
            </button>
          </div>
        )}
      </div>

      <CreateGroup
        open={openGroupModal}
        onClose={() =>
          setOpenGroupModal(false)
        }
        onSuccess={() => {
          fetchChats();
        }}
      />

    </div>
  );
};

export default Message;