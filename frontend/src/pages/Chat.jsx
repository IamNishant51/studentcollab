import React, { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import io from "socket.io-client";
import axios from "axios";

const socket = io("/", { autoConnect: false });
const EMOJIS = ["👍", "😂", "❤️", "🔥", "😮", "😢", "👏", "🎉"];

const Chat = () => {
  const { user, token } = useContext(AuthContext);
  const [chatsData, setChats] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [input, setInput] = useState("");
  const [isTypingUsers, setIsTypingUsers] = useState([]);
  const typingTimeoutRef = useRef(null);
  const fileInputRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!token) return;
    socket.auth = { token };
    socket.connect();
    return () => socket.disconnect();
  }, [token]);

  useEffect(() => {
    if (!activeChat) return;
    // Fetch messages for active chat
    axios
      .get(`/api/messages/${activeChat._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setMessages(res.data || []))
      .catch((err) => console.error(err));
  }, [activeChat, token]);

  useEffect(() => {
    socket.on("receive_message", (msg) => {
      if (msg.groupId === activeChat?._id || msg.receiverId === activeChat?._id)
        setMessages((prev) => [...prev, msg]);
    });
    socket.on("typing", ({ userId }) =>
      setIsTypingUsers((prev) =>
        prev.includes(userId) ? prev : [...prev, userId]
      )
    );
    socket.on("stop_typing", ({ userId }) =>
      setIsTypingUsers((prev) => prev.filter((u) => u !== userId))
    );
    socket.on("message_read", ({ messageId, userId }) =>
      setMessages((prev) =>
        prev.map((m) =>
          m._id === messageId
            ? { ...m, readBy: [...new Set([...(m.readBy || []), userId])] }
            : m
        )
      )
    );

    return () => {
      socket.off("receive_message");
      socket.off("typing");
      socket.off("stop_typing");
      socket.off("message_read");
    };
  }, [activeChat]);

  useEffect(() => {
    // Fetch chat list (users or groups)
    axios
      .get("/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setChats(res.data || []))
      .catch((err) => console.error(err));
  }, [token]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!activeChat || !messages.length) return;
    (async () => {
      for (const m of messages) {
        const already =
          Array.isArray(m.readBy) &&
          m.readBy.find((r) => String(r) === String(user?._id));
        if (!already) {
          try {
            await axios.post(
              `/api/messages/${m._id}/read`,
              {},
              { headers: { Authorization: `Bearer ${token}` } }
            );
          } catch (err) {
            console.error("Failed marking read:", err);
          }
        }
      }
    })();
  }, [activeChat, messages, token, user]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || !activeChat) return;
    try {
      if (!activeChat.isRoom && !activeChat.isGroup) {
        const res = await axios.post(
          "/api/messages/send",
          { receiverId: activeChat._id, text: input },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        setMessages((prev) => [...prev, res.data]);
      } else {
        socket.emit("send_message", { roomId: activeChat._id, text: input });
      }
      setInput("");
      socket.emit("stop_typing", { roomId: activeChat._id });
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  const handleTyping = (value) => {
    setInput(value);
    if (!activeChat) return;
    socket.emit("typing", { roomId: activeChat._id });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(
      () => socket.emit("stop_typing", { roomId: activeChat._id }),
      1200
    );
  };

  const handleAttachClick = () => fileInputRef.current?.click();
  const handleFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const form = new FormData();
    form.append("attachment", file);
    form.append("receiverId", activeChat._id);
    try {
      const res = await axios.post("/api/messages/upload", form, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      setMessages((prev) => [...prev, res.data]);
    } catch (err) {
      console.error("Upload failed", err);
    }
  };

  // Per-message actions
  const handleAddReaction = async (id, emoji) => {
    try {
      const res = await axios.post(
        `/api/messages/${id}/reactions`,
        { emoji },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const updated = res.data;
      setMessages((prev) => prev.map((m) => (m._id === id ? updated : m)));
    } catch (err) {
      console.error("Add reaction failed", err);
    }
  };

  const handleRemoveReaction = async (id) => {
    try {
      const res = await axios.delete(`/api/messages/${id}/reactions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const updated = res.data;
      setMessages((prev) => prev.map((m) => (m._id === id ? updated : m)));
    } catch (err) {
      console.error("Remove reaction failed", err);
    }
  };

  const handleDeleteMessage = async (id) => {
    try {
      const res = await axios.delete(`/api/messages/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 200)
        setMessages((prev) => prev.filter((m) => m._id !== id));
    } catch (err) {
      console.error("Delete message failed", err);
    }
  };

  const toggleEmojiPicker = (index) =>
    setMessages((prev) =>
      prev.map((m, idx) =>
        idx === index
          ? { ...m, showEmojiPicker: !m.showEmojiPicker }
          : { ...m, showEmojiPicker: false }
      )
    );

  const chats = Array.isArray(chatsData) ? chatsData : [];

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-stretch">
      <div className="flex-1 max-w-4xl mx-auto w-full grid grid-cols-12 gap-4 p-4">
        {/* Sidebar - Chat list (desktop) */}
        <aside className="col-span-3 hidden md:block bg-slate-800 text-slate-100 rounded-lg shadow overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-700">Chats</div>
          <div className="p-3 overflow-y-auto" style={{ maxHeight: 520 }}>
            {chats.map((chat) => (
              <div
                key={chat._id}
                onClick={() => setActiveChat(chat)}
                className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer hover:bg-slate-700 ${
                  activeChat?._id === chat._id ? "bg-slate-700" : ""
                }`}
              >
                <img
                  src={chat.profilePic || "/default-avatar.svg"}
                  alt="avatar"
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <div className="font-semibold text-slate-100">
                    {chat.username || chat.name}
                  </div>
                  <div className="text-xs text-slate-400">
                    {chat.lastMessage || ""}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Main chat area */}
        <main className="col-span-12 md:col-span-9 flex flex-col bg-slate-900 rounded-lg shadow overflow-hidden">
          {/* Chat header */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-700">
            <button
              className="md:hidden p-2"
              onClick={() => setActiveChat(null)}
              aria-label="Back"
            >
              ←
            </button>
            <img
              src={activeChat?.profilePic || "/default-avatar.svg"}
              alt="chat avatar"
              className="w-10 h-10 rounded-full"
            />
            <div className="flex-1">
              <div className="font-semibold text-white">
                {activeChat?.username || activeChat?.name || "Select chat"}
              </div>
              <div className="text-xs text-slate-400">Direct message</div>
            </div>
            <div className="text-sm text-slate-400">
              {isTypingUsers.length > 0 ? "Typing…" : ""}
            </div>
          </div>

          {/* Messages list */}
          <div
            className="flex-1 px-4 py-6 overflow-y-auto bg-slate-800"
            style={{ minHeight: 360 }}
          >
            <div className="flex flex-col gap-4 max-w-2xl mx-auto">
              {messages.map((msg, idx) => {
                const senderId = msg?.senderId?._id || msg?.senderId;
                const currentUserId = user?._id;
                const isMe =
                  senderId &&
                  currentUserId &&
                  String(senderId) === String(currentUserId);

                const reactions = Array.isArray(msg.reactions)
                  ? msg.reactions
                  : [];
                const reactionMap = {};
                reactions.forEach((r) => {
                  if (!reactionMap[r.emoji]) reactionMap[r.emoji] = [];
                  reactionMap[r.emoji].push(r.userId);
                });
                const myReaction = reactions.find(
                  (r) => String(r.userId) === String(currentUserId)
                );

                return (
                  <div
                    key={msg._id || idx}
                    className={`flex items-end gap-3 ${
                      isMe ? "justify-end" : "justify-start"
                    }`}
                    onClick={() => toggleEmojiPicker(idx)}
                  >
                    {!isMe && (
                      <img
                        src={activeChat?.profilePic || "/default-avatar.svg"}
                        alt="avatar"
                        className="w-8 h-8 rounded-full"
                      />
                    )}

                    <div
                      className={`${
                        isMe
                          ? "bg-gradient-to-br from-blue-600 to-blue-500 text-white"
                          : "bg-slate-700 text-slate-100"
                      } px-4 py-2 rounded-2xl max-w-[70%] shadow relative group`}
                    >
                      {msg.attachment && (
                        <img
                          src={msg.attachment}
                          alt="attachment"
                          className="mb-2 rounded max-w-full"
                        />
                      )}
                      <div className="whitespace-pre-wrap">{msg.text}</div>
                      <div
                        className={`text-xs mt-1 ${
                          isMe ? "text-gray-100" : "text-slate-400"
                        } text-right`}
                      >
                        {msg.createdAt
                          ? new Date(msg.createdAt).toLocaleTimeString()
                          : ""}
                      </div>

                      <div className="flex gap-2 items-center mt-2 flex-wrap">
                        {Object.entries(reactionMap).map(([emoji, users]) => (
                          <button
                            key={emoji}
                            className={`flex items-center px-2 py-1 rounded-full text-sm border ${
                              myReaction && myReaction.emoji === emoji
                                ? "ring-2 ring-blue-400"
                                : "bg-slate-800 border-slate-700 text-slate-200"
                            }`}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (myReaction && myReaction.emoji === emoji)
                                handleRemoveReaction(msg._id);
                              else handleAddReaction(msg._id, emoji);
                            }}
                            title={
                              users.length === 1
                                ? "1 reaction"
                                : `${users.length} reactions`
                            }
                          >
                            <span className="mr-1">{emoji}</span>
                            <span className="text-xs text-slate-300">
                              {users.length}
                            </span>
                          </button>
                        ))}

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleEmojiPicker(idx);
                          }}
                          className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-800 text-slate-200 border border-slate-700"
                        >
                          ＋
                        </button>

                        {messages[idx]?.showEmojiPicker && (
                          <div className="absolute z-40 mt-2 left-0 bg-slate-800 border border-slate-700 rounded-xl shadow-lg p-2 flex gap-1">
                            {EMOJIS.map((emoji) => (
                              <button
                                key={emoji}
                                className="text-2xl p-1"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAddReaction(msg._id, emoji);
                                  toggleEmojiPicker(idx);
                                }}
                              >
                                {emoji}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {isMe && (
                        <button
                          aria-label="Delete message"
                          title="Delete message"
                          className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 bg-red-600 hover:bg-red-700 text-white p-1.5 rounded-full text-xs shadow-sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteMessage(msg._id);
                          }}
                        >
                          🗑
                        </button>
                      )}
                    </div>

                    {isMe && (
                      <div className="flex items-center">
                        {Array.isArray(msg.readBy) &&
                          msg.readBy
                            .map(String)
                            .includes(String(activeChat?._id)) && (
                            <img
                              src={
                                activeChat?.profilePic || "/default-avatar.svg"
                              }
                              alt="seen"
                              className="w-6 h-6 rounded-full -mb-3"
                              title="Seen"
                            />
                          )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div ref={messagesEndRef} />
          </div>

          {/* Input toolbar */}
          <div className="px-4 py-3 border-t border-slate-700 bg-slate-900">
            <form
              onSubmit={sendMessage}
              className="flex items-center gap-3 max-w-2xl mx-auto"
            >
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                onChange={handleFileSelected}
                className="hidden"
              />
              <button
                type="button"
                onClick={handleAttachClick}
                className="p-2 rounded-full bg-slate-800 text-slate-200 border border-slate-700"
                title="Attach"
              >
                📎
              </button>
              <button
                type="button"
                className="p-2 rounded-full bg-slate-800 text-slate-200 border border-slate-700"
                title="Emoji"
              >
                😊
              </button>
              <input
                value={input}
                onChange={(e) => handleTyping(e.target.value)}
                className="flex-1 px-4 py-2 rounded-full bg-slate-800 text-slate-200 placeholder-slate-400"
                placeholder="Message..."
              />
              <button
                type="submit"
                className="bg-blue-600 text-white px-4 py-2 rounded-full"
              >
                Send
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Chat;
